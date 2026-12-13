(function () {
  "use strict";
  var STORAGE_KEY = "noon-bh-cart-v2";
  var LEGACY_STORAGE_KEY = "noon-bh-cart-v1";
  var authenticated = false;
  var authSync = null;
  var cart = readLocal();

  function readLocal() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var legacy = false;
      if (raw === null) {
        raw = localStorage.getItem(LEGACY_STORAGE_KEY);
        legacy = raw !== null;
      }
      var items = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(items)) return [];
      return items.filter(function (item) {
        return item && typeof item.id === "string" && Number.isInteger(item.quantity) && item.quantity > 0;
      }).map(function (item) {
        var product = legacy && window.NOON_PRODUCTS.find(function (entry) { return entry.legacyId === item.id; });
        return {
          id: product ? product.id : item.id,
          quantity: Math.min(item.quantity, 10),
          size: typeof item.size === "string" ? item.size : "",
          color: typeof item.color === "string" ? item.color : typeof item.colour === "string" ? item.colour : ""
        };
      });
    } catch (error) {
      console.error("Could not read the NOON_BH shopping bag.", error);
      return [];
    }
  }

  function saveLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent("noon:cart-updated"));
      return true;
    } catch (error) {
      console.error("Could not save the NOON_BH shopping bag.", error);
      return false;
    }
  }

  function fromServer(serverCart) {
    return (serverCart.items || []).map(function (item) {
      var product = item.product;
      if (!product) return null;
      return {
        id: product._id,
        quantity: item.quantity,
        size: item.size || "",
        color: item.colour || "",
        product: product
      };
    }).filter(Boolean);
  }

  function mergeItems(first, second) {
    var merged = first.slice();
    second.forEach(function (item) {
      var match = merged.find(function (entry) {
        return entry.id === item.id && entry.size === item.size && entry.color === item.color;
      });
      if (match) match.quantity = Math.min(10, match.quantity + item.quantity);
      else merged.push({ id: item.id, quantity: item.quantity, size: item.size, color: item.color });
    });
    return merged;
  }

  async function synchronizeAfterLogin() {
    if (window.NOONProductsReady) await window.NOONProductsReady;
    var serverResponse = await window.NOONAPI.request("/cart");
    var serverItems = fromServer(serverResponse.cart);
    var combined = mergeItems(serverItems, readLocal());
    var response = await window.NOONAPI.request("/cart", {
      method: "PUT",
      body: { items: combined.map(function (item) {
        return { productId: item.id, quantity: item.quantity, size: item.size, colour: item.color };
      }) }
    });
    cart = fromServer(response.cart);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("noon:cart-updated"));
  }

  async function setAuthenticated(value) {
    if (!value) {
      authenticated = false;
      authSync = null;
      cart = readLocal();
      window.dispatchEvent(new CustomEvent("noon:cart-updated"));
      return;
    }
    if (authSync) return authSync;
    authenticated = true;
    authSync = synchronizeAfterLogin().finally(function () { authSync = null; });
    return authSync;
  }

  async function add(id, quantity, options) {
    var size = options && options.size || "";
    var color = options && (options.color || options.colour) || "";
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return false;
    if (authenticated) {
      var response = await window.NOONAPI.request("/cart/items", {
        method: "POST",
        body: { productId: id, quantity: quantity, size: size, colour: color }
      });
      cart = fromServer(response.cart);
      window.dispatchEvent(new CustomEvent("noon:cart-updated"));
      return true;
    }
    var match = cart.find(function (item) { return item.id === id && item.size === size && item.color === color; });
    if (match) match.quantity = Math.min(match.quantity + quantity, 10);
    else cart.push({ id: id, quantity: quantity, size: size, color: color });
    return saveLocal();
  }

  async function update(id, quantity, size, color) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return false;
    if (authenticated) {
      var response = await window.NOONAPI.request("/cart/items/" + encodeURIComponent(id), {
        method: "PATCH",
        body: { quantity: quantity, size: size || "", colour: color || "" }
      });
      cart = fromServer(response.cart);
      window.dispatchEvent(new CustomEvent("noon:cart-updated"));
      return true;
    }
    cart = cart.map(function (item) {
      if (item.id === id && item.size === (size || "") && item.color === (color || "")) item.quantity = quantity;
      return item;
    });
    return saveLocal();
  }

  async function remove(id, size, color) {
    if (authenticated) {
      var query = "?size=" + encodeURIComponent(size || "") + "&colour=" + encodeURIComponent(color || "");
      var response = await window.NOONAPI.request("/cart/items/" + encodeURIComponent(id) + query, { method: "DELETE" });
      cart = fromServer(response.cart);
      window.dispatchEvent(new CustomEvent("noon:cart-updated"));
      return true;
    }
    cart = cart.filter(function (item) {
      return !(item.id === id && item.size === (size || "") && item.color === (color || ""));
    });
    return saveLocal();
  }

  async function refresh() {
    if (authenticated) {
      var response = await window.NOONAPI.request("/cart");
      cart = fromServer(response.cart);
      window.dispatchEvent(new CustomEvent("noon:cart-updated"));
    } else {
      cart = readLocal();
    }
    return cart;
  }

  function count() {
    return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function money(amount) {
    return "BHD " + Number(amount).toFixed(3);
  }

  window.NOONCart = {
    read: function () { return cart; },
    add: add,
    update: update,
    remove: remove,
    count: count,
    money: money,
    refresh: refresh,
    setAuthenticated: setAuthenticated
  };
}());
