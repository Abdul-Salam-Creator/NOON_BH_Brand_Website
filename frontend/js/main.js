(function () {
  "use strict";
  var header = document.querySelector("[data-header]");
  var footer = document.querySelector("[data-footer]");
  var cartContainer = document.querySelector("[data-cart-content]");

  if (header) {
    header.innerHTML = '<div class="announcement"><span class="announcement__item"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v9H3zm11 4h4l3 3v2h-7zm-8 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg><span>Free Delivery across Bahrain on orders over BHD 50</span></span><span class="announcement__divider"></span><span class="announcement__item"><span aria-hidden="true">✦</span><span>Timeless Elegance, Always</span></span></div>' +
      '<header class="site-header"><div class="nav-inner">' +
      '<button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" data-menu-toggle>☰</button>' +
      '<nav class="nav-links" aria-label="Main navigation" data-nav-links><a href="shop.html">Shop</a><a href="shop.html?category=jalabiyas">Jalabiyas</a><a href="appointments.html">Book a visit</a><a href="about.html">Our story</a><a href="contact.html">Contact</a><a class="mobile-account-link" href="account.html">My account</a></nav>' +
      '<a class="wordmark wordmark--logo" href="index.html" aria-label="NOON_BH home"><img src="assets/noon-bh-logo.jpg" alt=""><span>NOON_BH</span></a>' +
      '<div class="nav-actions"><a class="account-link" href="account.html">My account</a><a class="bag-link" href="cart.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6zm3 0V6a4 4 0 0 1 8 0v2"/></svg><span>Bag</span> <span data-cart-count>(0)</span></a></div>' +
      '</div></header>';
    var toggle = header.querySelector("[data-menu-toggle]");
    var nav = header.querySelector("[data-nav-links]");
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      toggle.textContent = open ? "×" : "☰";
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        toggle.textContent = "☰";
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        toggle.textContent = "☰";
      }
    });
  }

  if (footer) {
    footer.innerHTML = '<footer class="site-footer"><div class="footer-top">' +
      '<div class="footer-brand"><a class="wordmark wordmark--footer" href="index.html" aria-label="NOON_BH home"><img src="assets/noon-bh-logo.jpg" alt=""><span>NOON_BH</span></a><p>Elegance woven in tradition.</p></div>' +
      '<div class="footer-column"><h3>Explore</h3><div class="footer-links"><a href="shop.html">Shop all</a><a href="shop.html?category=jalabiyas">Omani Jalabiyas</a><a href="shop.html?category=maghrebi">Moroccan &amp; Maghrebi Dresses</a><a href="shop.html?category=occasion">Special Occasion Wear</a></div></div>' +
      '<div class="footer-column"><h3>NOON_BH</h3><div class="footer-links"><a href="about.html">Our story</a><a href="appointments.html">Book an appointment</a><a href="contact.html">Contact us</a><a href="account.html">My account</a><a href="cart.html">Your bag</a></div></div>' +
      '<div class="footer-column"><h3>Stay close</h3><div class="footer-links"><a href="https://www.youtube.com/@noon._bh" target="_blank" rel="noopener noreferrer">YouTube ↗</a><a href="https://www.facebook.com/share/1JNjx4rn3M/" target="_blank" rel="noopener noreferrer">Facebook ↗</a><a href="https://www.instagram.com/noon.bh_._?hvrq=MWZzamlhZTdoYTZweQ==" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="https://wa.me/97333768873" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a><a href="mailto:hello@noonbh.com">hello@noonbh.com</a></div></div>' +
      '<div class="footer-column footer-qr"><h3>Visit NOON_BH</h3><a data-footer-qr-link href="index.html" aria-label="Open the NOON_BH website"><img data-footer-qr alt="NOON_BH website QR code"></a><span>SCAN TO SHOP</span></div>' +
      '</div><div class="footer-bottom"><span>© ' + new Date().getFullYear() + ' NOON_BH. All rights reserved.</span><span><a href="about.html#privacy">Privacy Policy</a> · <a href="about.html#terms">Terms &amp; Conditions</a></span></div></footer>' +
      '<a class="whatsapp-float" href="https://wa.me/97333768873?text=' + encodeURIComponent("Hello NOON_BH, I would like to ask about a dress.") + '" target="_blank" rel="noopener noreferrer" aria-label="Contact NOON_BH on WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3C8.87 3 3.05 8.82 3.05 15.99c0 2.29.6 4.53 1.74 6.5L3 29l6.66-1.75a13 13 0 0 0 6.38 1.66h.01C23.22 28.91 29 23.09 29 15.99S23.21 3 16.04 3Zm7.65 18.29c-.32.9-1.87 1.72-2.61 1.83-.67.1-1.54.14-2.49-.15-.58-.18-1.31-.43-2.25-.84-3.96-1.71-6.54-5.69-6.74-5.95-.2-.26-1.61-2.14-1.61-4.08 0-1.94 1.02-2.89 1.38-3.28.36-.39.79-.49 1.05-.49h.76c.24.01.57-.09.89.68.32.78 1.1 2.69 1.2 2.88.1.2.16.43.03.69-.13.26-.2.42-.39.65-.19.23-.4.51-.57.68-.19.2-.39.41-.17.79.23.39 1 1.65 2.15 2.67 1.48 1.32 2.72 1.73 3.11 1.92.39.2.62.16.85-.1.23-.26.98-1.14 1.24-1.53.26-.39.52-.32.87-.19.36.13 2.28 1.07 2.67 1.27.39.19.65.29.75.45.1.16.1.94-.22 1.84Z"/></svg></a>';
  }

  var footerQrImage = document.querySelector("[data-footer-qr]");
  var footerQrLink = document.querySelector("[data-footer-qr-link]");
  if (footerQrImage && footerQrLink) {
    var footerSiteUrl = new URL("index.html", window.location.href).href;
    footerQrLink.href = footerSiteUrl;
    footerQrImage.src = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&format=svg&margin=4&color=30251f&bgcolor=f8f5ef&data=" + encodeURIComponent(footerSiteUrl);
  }

  var qrImage = document.querySelector("[data-site-qr]");
  var qrLink = document.querySelector("[data-site-qr-link]");
  var qrStatus = document.querySelector("[data-qr-status]");
  if (qrImage && qrLink) {
    var siteUrl = new URL("index.html", window.location.href).href;
    qrLink.href = siteUrl;
    qrImage.src = "https://api.qrserver.com/v1/create-qr-code/?size=380x380&format=svg&margin=0&color=30251f&bgcolor=f8f5ef&data=" + encodeURIComponent(siteUrl);
    qrImage.addEventListener("load", function () {
      qrImage.classList.add("is-ready");
      if (qrStatus) qrStatus.textContent = "";
    });
    qrImage.addEventListener("error", function () {
      if (qrStatus) qrStatus.textContent = "QR preview unavailable. Please try again when online.";
    });
    var qrNote = document.querySelector("[data-qr-note]");
    if (qrNote && /^(localhost|127(?:\.\d{1,3}){3})$/.test(window.location.hostname)) {
      qrNote.textContent = "Local preview only — use your live website address before printing.";
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }
  function money(value) { return window.NOONCart.money(value); }
  var cartToast = document.createElement("div");
  cartToast.className = "cart-toast";
  cartToast.setAttribute("role", "status");
  cartToast.setAttribute("aria-live", "polite");
  cartToast.setAttribute("aria-atomic", "true");
  document.body.appendChild(cartToast);
  var cartToastTimer;
  function showCartToast(message) {
    cartToast.textContent = message;
    cartToast.classList.add("is-visible");
    window.clearTimeout(cartToastTimer);
    cartToastTimer = window.setTimeout(function () { cartToast.classList.remove("is-visible"); }, 2400);
  }
  function productCard(product) {
    return '<article class="product-card"><div class="product-card__image">' +
      '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '" loading="lazy" draggable="false">' +
      (product.badge ? '<span class="product-card__tag">' + escapeHtml(product.badge) + '</span>' : '') +
      '</div><div class="product-card__body"><p class="product-card__category">' + escapeHtml(product.category) + '</p>' +
      '<a class="product-card__name" href="product.html?id=' + encodeURIComponent(product.id) + '">' + escapeHtml(product.name) + '</a>' +
      '<p class="product-card__price">' + money(product.price) + '</p><div class="product-card__details">' +
      '<a class="product-card__details-link" href="product.html?id=' + encodeURIComponent(product.id) + '">Product details</a>' +
      '<div class="product-card__description-block"><h3>Description</h3><p class="product-card__description">' + escapeHtml(product.description) + '</p></div></div><div class="product-card__actions">' +
      (product.stock > 0 ? '<button type="button" data-add-product="' + escapeHtml(product.id) + '">Add to cart</button>' : '<span>Sold out</span>') +
      '</div></div></article>';
  }

  function showProductError(error) {
    var message = '<p class="catalog-error" role="alert">' + escapeHtml(error.message) + ' <a href="account.html">Check your server setup</a>.</p>';
    ["[data-featured-products]", "[data-shop-products]", "[data-related-products]"].forEach(function (selector) {
      var container = document.querySelector(selector);
      if (container) container.innerHTML = message;
    });
    var count = document.querySelector("[data-product-count]");
    if (count) count.textContent = "0";
    var detail = document.querySelector("[data-product-detail]");
    if (detail) detail.innerHTML = message;
    if (cartContainer) cartContainer.innerHTML = message;
  }

  function renderProducts(products) {
    var featured = document.querySelector("[data-featured-products]");
    if (featured) featured.innerHTML = products.slice(0, 4).map(productCard).join("");

    var shopGrid = document.querySelector("[data-shop-products]");
    if (shopGrid) {
      var filter = document.querySelector("#category-filter");
      var countLabel = document.querySelector("[data-product-count]");
      var searchInput = document.querySelector("#product-search");
      var sortSelect = document.querySelector("#product-sort");
      var categories = Array.from(new Set(products.map(function (product) { return product.category; })));
      categories.forEach(function (category) {
        var option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        filter.appendChild(option);
      });
      var requestedCategory = new URLSearchParams(window.location.search).get("category");
      var categoryMapping = {
        jalabiyas: "Omani Jalabiyas",
        maghrebi: "Maghrebi Dresses",
        shawls: "Embroidered Shawls",
        bukhoor: "Traditional Bukhoor",
        occasion: "Special Occasion Wear"
      };
      if (categoryMapping[requestedCategory]) filter.value = categoryMapping[requestedCategory];
      function showShopProducts() {
        var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        var matching = products.filter(function (product) {
          var categoryMatch = filter.value === "all" || product.category === filter.value;
          var searchMatch = !query || (product.name + " " + product.category + " " + product.description).toLowerCase().indexOf(query) !== -1;
          return categoryMatch && searchMatch;
        });
        if (sortSelect) {
          if (sortSelect.value === "price-low") matching.sort(function (a, b) { return a.price - b.price; });
          if (sortSelect.value === "price-high") matching.sort(function (a, b) { return b.price - a.price; });
          if (sortSelect.value === "name") matching.sort(function (a, b) { return a.name.localeCompare(b.name); });
        }
        shopGrid.innerHTML = matching.length ? matching.map(productCard).join("") : '<p class="catalog-empty">No pieces in this collection just yet.</p>';
        countLabel.textContent = matching.length;
      }
      filter.addEventListener("change", showShopProducts);
      if (searchInput) searchInput.addEventListener("input", showShopProducts);
      if (sortSelect) sortSelect.addEventListener("change", showShopProducts);
      showShopProducts();
    }

    var detail = document.querySelector("[data-product-detail]");
    if (detail) {
      var params = new URLSearchParams(window.location.search);
      var product = products.find(function (item) { return item.id === params.get("id"); }) || products[0];
      if (!product) {
        detail.innerHTML = '<p class="catalog-empty">There are no pieces in the collection just yet. Please check back soon.</p>';
      } else {
        var secondImage = product.images.find(function (image) { return image !== product.image; });
        document.title = product.name + " — NOON_BH";
        document.querySelector("[data-breadcrumb]").textContent = product.name;
        var colorOptions = product.colors.map(function (color) { return '<option value="' + escapeHtml(color) + '">' + escapeHtml(color) + '</option>'; }).join("");
        var sizeOptions = product.sizes.map(function (size) { return '<option value="' + escapeHtml(size) + '">' + escapeHtml(size) + '</option>'; }).join("");
        detail.innerHTML = '<div class="detail-gallery"><img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '">' +
          (secondImage ? '<img src="' + escapeHtml(secondImage) + '" alt="' + escapeHtml(product.name) + ' detail" loading="lazy">' : '') + '</div>' +
          '<div class="detail-copy"><p class="eyebrow">' + escapeHtml(product.category) + '</p><h1>' + escapeHtml(product.name) + '</h1>' +
          '<p class="detail-price">' + money(product.price) + '</p><section class="detail-about"><p class="eyebrow">Description</p><p class="detail-description">' + escapeHtml(product.description) + '</p>' +
          '<dl class="detail-facts">' +
          (product.category ? '<div><dt>Collection</dt><dd>' + escapeHtml(product.category) + '</dd></div>' : '') +
          (product.colors.length ? '<div><dt>Colorways</dt><dd>' + escapeHtml(product.colors.join(', ')) + '</dd></div>' : '') +
          (product.sizes.length ? '<div><dt>Available sizes</dt><dd>' + escapeHtml(product.sizes.join(', ')) + '</dd></div>' : '') +
          '</dl></section>' +
          (colorOptions ? '<label class="option-label" for="product-color">Colour</label><select class="detail-select" id="product-color">' + colorOptions + '</select>' : '') +
          (sizeOptions ? '<label class="option-label" for="product-size">Size</label><select class="detail-select" id="product-size">' + sizeOptions + '</select>' : '') +
          '<label class="option-label" for="product-quantity">Quantity</label><div class="detail-controls"><input class="quantity-input" id="product-quantity" type="number" min="1" max="10" value="1">' +
          (product.stock > 0 ? '<button class="button button--dark" type="button" data-detail-add="' + escapeHtml(product.id) + '">Add to cart ↗</button>' : '<button class="button button--dark" type="button" disabled>Sold out</button>') + '</div>' +
          '<p class="detail-note">In stock: ' + product.stock + '. Thoughtfully selected for a wardrobe you’ll treasure. For fit or styling help, <a href="contact.html"><u>we’re here for you</u></a>.</p>' +
          '<div class="detail-accordions"><details><summary>Shipping &amp; delivery</summary><p>Complimentary delivery across Bahrain on orders over BHD 50. Our team will confirm your delivery details after checkout.</p></details>' +
          '<details><summary>Care details</summary><p>Care instructions vary by fabric. Follow the garment’s care label and store embroidered pieces carefully to protect their finish.</p></details></div></div>';
      }
      var related = document.querySelector("[data-related-products]");
      if (related) related.innerHTML = products.filter(function (item) { return item.id !== (product && product.id); }).slice(0, 4).map(productCard).join("");
    }
  }

  function renderCart() {
    if (!cartContainer || !window.NOONCart || !window.NOON_PRODUCTS_LOADED) return;
    var entries = window.NOONCart.read();
    if (!entries.length) {
      cartContainer.innerHTML = '<div class="cart-empty"><h2>Your bag is taking a little breather.</h2><p>Find something beautiful to bring home.</p><a class="button button--dark" href="shop.html">Continue shopping ↗</a></div>';
      return;
    }
    var subtotal = 0;
    var lines = entries.map(function (entry) {
      var product = window.NOON_PRODUCTS.find(function (item) { return item.id === entry.id; });
      if (!product) return "";
      subtotal += product.price * entry.quantity;
      return '<article class="cart-line"><a href="product.html?id=' + encodeURIComponent(product.id) + '"><img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.alt) + '"></a>' +
        '<div><a href="product.html?id=' + encodeURIComponent(product.id) + '"><h2>' + escapeHtml(product.name) + '</h2></a>' +
        '<p>' + escapeHtml([entry.color, entry.size].filter(Boolean).join(" · ")) + '</p><div class="cart-line__quantity" aria-label="Quantity controls">' +
        '<button type="button" data-cart-step="-1" aria-label="Decrease quantity" ' + (entry.quantity <= 1 ? "disabled" : "") + '>−</button>' +
        '<input type="number" min="1" max="10" value="' + entry.quantity + '" aria-label="Quantity" data-cart-quantity data-id="' + escapeHtml(product.id) + '" data-size="' + escapeHtml(entry.size) + '" data-color="' + escapeHtml(entry.color) + '">' +
        '<button type="button" data-cart-step="1" aria-label="Increase quantity" ' + (entry.quantity >= 10 ? "disabled" : "") + '>+</button></div>' +
        '<button class="cart-line__remove" type="button" data-cart-remove data-id="' + escapeHtml(product.id) + '" data-size="' + escapeHtml(entry.size) + '" data-color="' + escapeHtml(entry.color) + '">Remove</button></div>' +
        '<div class="cart-line__price">' + money(product.price * entry.quantity) + '</div></article>';
    }).join("");
    var checkout = window.NOONAPI.getUser()
      ? '<form class="checkout-form" data-checkout-form><h2>Delivery details</h2><label for="checkout-recipient">Recipient name</label><input id="checkout-recipient" name="recipient" autocomplete="name" required value="' + escapeHtml(window.NOONAPI.getUser().name) + '">' +
        '<label for="checkout-line1">Address</label><input id="checkout-line1" name="line1" autocomplete="address-line1" required>' +
        '<label for="checkout-line2">Apartment, suite (optional)</label><input id="checkout-line2" name="line2" autocomplete="address-line2">' +
        '<label for="checkout-city">City</label><input id="checkout-city" name="city" autocomplete="address-level2" required>' +
        '<label for="checkout-region">Region (optional)</label><input id="checkout-region" name="region" autocomplete="address-level1">' +
        '<label for="checkout-postal">Postal code (optional)</label><input id="checkout-postal" name="postalCode" autocomplete="postal-code">' +
        '<label for="checkout-country">Country</label><input id="checkout-country" name="country" autocomplete="country-name" value="Bahrain" required>' +
        '<label for="checkout-payment">Payment method</label><select id="checkout-payment" name="paymentMethod"><option value="cod">Cash on delivery</option></select>' +
        '<button class="button button--dark" type="submit">Place order · ' + money(subtotal) + '</button><p class="cart-status" data-checkout-status role="status" aria-live="polite"></p></form>'
      : '<div class="checkout-signin"><p>Sign in to save your bag and continue securely to checkout.</p><a class="button button--dark" href="account.html?return=cart">Sign in to checkout ↗</a></div>';
    cartContainer.innerHTML = '<div class="cart-layout"><div class="cart-lines">' + lines + '</div><aside class="cart-summary">' +
      '<h2>Order summary</h2><div class="cart-summary__row"><span>Subtotal</span><strong>' + money(subtotal) + '</strong></div>' +
      '<div class="cart-summary__row"><span>Delivery</span><span>Confirmed at checkout</span></div><div class="cart-summary__row"><strong>Estimated total</strong><strong>' + money(subtotal) + '</strong></div>' +
      '<p class="cart-summary__note">Delivery and any applicable charges will be confirmed with you before your order is finalised.</p>' + checkout + '</aside></div>';
  }

  function updateCount() {
    var countNode = document.querySelector("[data-cart-count]");
    if (countNode && window.NOONCart) countNode.textContent = "(" + window.NOONCart.count() + ")";
  }
  updateCount();
  renderCart();

  if (window.NOONProductsReady) {
    window.NOONProductsReady.then(function (products) {
      renderProducts(products);
      return window.NOONCart.refresh();
    }).then(function () {
      renderCart();
    }).catch(showProductError);
  }

  window.addEventListener("noon:cart-updated", function () {
    updateCount();
    renderCart();
  });
  window.addEventListener("noon:auth-changed", function (event) {
    if (!window.NOONCart) return;
    window.NOONCart.setAuthenticated(Boolean(event.detail.user)).catch(function (error) {
      console.error("Could not synchronize the NOON_BH shopping bag:", error);
      var status = document.querySelector("[data-account-status]");
      if (status) status.textContent = "You are signed in, but your bag could not be synchronized: " + error.message;
    });
  });

  var newsletterForm = document.querySelector("[data-newsletter-form]");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = document.querySelector("[data-newsletter-status]");
      if (status) status.textContent = "Thank you. You have been added to the NOON_BH list.";
      newsletterForm.reset();
    });
  }

  document.addEventListener("click", function (event) {
    var addButton = event.target.closest("[data-add-product]");
    var detailButton = event.target.closest("[data-detail-add]");
    var removeButton = event.target.closest("[data-cart-remove]");
    var stepButton = event.target.closest("[data-cart-step]");
    var quickViewButton = event.target.closest("[data-quick-view]");
    var wishlistButton = event.target.closest("[data-wishlist]");
    if (event.target.closest("[data-close-modal]")) {
      var modal = document.querySelector("[data-quick-modal]");
      if (modal) modal.remove();
    }
    if (wishlistButton) {
      event.preventDefault();
      event.stopPropagation();
      var liked = wishlistButton.classList.toggle("is-active");
      wishlistButton.textContent = liked ? "♥" : "♡";
      wishlistButton.setAttribute("aria-label", liked ? "Remove from wishlist" : "Add to wishlist");
    }
    if (quickViewButton) {
      var quickProduct = window.NOON_PRODUCTS.find(function (product) { return product.id === quickViewButton.dataset.quickView; });
      if (quickProduct) {
        var existingModal = document.querySelector("[data-quick-modal]");
        if (existingModal) existingModal.remove();
        var modal = document.createElement("div");
        modal.className = "quick-modal";
        modal.setAttribute("data-quick-modal", "");
        modal.innerHTML = '<div class="quick-modal__backdrop" data-close-modal></div><section class="quick-modal__panel" role="dialog" aria-modal="true" aria-label="' + escapeHtml(quickProduct.name) + '"><button class="quick-modal__close" type="button" data-close-modal aria-label="Close quick view">×</button><img src="' + escapeHtml(quickProduct.image) + '" alt="' + escapeHtml(quickProduct.alt) + '"><div><p class="eyebrow">' + escapeHtml(quickProduct.category) + '</p><h2>' + escapeHtml(quickProduct.name) + '</h2><p class="quick-modal__price">' + money(quickProduct.price) + '</p><p>' + escapeHtml(quickProduct.description) + '</p><a class="button button--dark" href="product.html?id=' + encodeURIComponent(quickProduct.id) + '">View details ↗</a></div></section>';
        document.body.appendChild(modal);
      }
    }
    if (addButton && window.NOONCart) {
      window.NOONCart.add(addButton.dataset.addProduct, 1).then(function (added) {
        addButton.textContent = added ? "Added to cart ✓" : "Could not add";
        if (added) showCartToast("Added to your bag.");
        setTimeout(function () { if (addButton.isConnected) addButton.textContent = "Add to cart"; }, 1600);
      }).catch(function (error) { window.alert(error.message); });
    }
    if (detailButton && window.NOONCart) {
      var quantity = parseInt(document.querySelector("#product-quantity").value, 10);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        document.querySelector("#product-quantity").focus();
        return;
      }
      var sizeNode = document.querySelector("#product-size");
      var colorNode = document.querySelector("#product-color");
      window.NOONCart.add(detailButton.dataset.detailAdd, quantity, {
        size: sizeNode ? sizeNode.value : "",
        color: colorNode ? colorNode.value : ""
      }).then(function (added) {
        detailButton.textContent = added ? "Added to cart ✓" : "Could not add";
        if (added) showCartToast("Added to your bag.");
      }).catch(function (error) { window.alert(error.message); });
    }
    if (removeButton && window.NOONCart) {
      window.NOONCart.remove(removeButton.dataset.id, removeButton.dataset.size, removeButton.dataset.color)
        .catch(function (error) { window.alert(error.message); });
    }
    if (stepButton) {
      var line = stepButton.closest(".cart-line");
      var quantityInput = line && line.querySelector("[data-cart-quantity]");
      if (quantityInput) {
        quantityInput.value = String(parseInt(quantityInput.value, 10) + parseInt(stepButton.dataset.cartStep, 10));
        quantityInput.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
  });

  document.addEventListener("change", function (event) {
    var quantityInput = event.target.closest("[data-cart-quantity]");
    if (!quantityInput || !window.NOONCart) return;
    var quantity = parseInt(quantityInput.value, 10);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      quantityInput.value = !Number.isInteger(quantity) || quantity < 1 ? "1" : "10";
      quantity = parseInt(quantityInput.value, 10);
    }
    window.NOONCart.update(quantityInput.dataset.id, quantity, quantityInput.dataset.size, quantityInput.dataset.color)
      .catch(function (error) {
        window.alert(error.message);
        renderCart();
      });
  });

  document.addEventListener("submit", function (event) {
    var form = event.target.closest("[data-checkout-form]");
    if (!form) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    var status = form.querySelector("[data-checkout-status]");
    var button = form.querySelector("button[type=submit]");
    button.disabled = true;
    status.textContent = "Placing your order securely…";
    var fields = new FormData(form);
    var address = {};
    ["recipient", "line1", "line2", "city", "region", "postalCode", "country"].forEach(function (key) {
      address[key] = fields.get(key);
    });
    window.NOONAPI.request("/orders", {
      method: "POST",
      body: { items: window.NOONCart.read().map(function (item) {
        return { productId: item.id, quantity: item.quantity, size: item.size, colour: item.color };
      }), shippingAddress: address, paymentMethod: fields.get("paymentMethod") }
    }).then(function (response) {
      return window.NOONCart.refresh().then(function () { return response.order; });
    }).then(function (order) {
      cartContainer.innerHTML = '<div class="order-confirmation" role="status"><p class="eyebrow">Thank you for choosing NOON_BH</p><h2>Your order is with us.</h2><p>Order reference <strong>' +
        escapeHtml(order._id) + '</strong></p><p>Total <strong>' + money(order.totalAmount) + '</strong> · Payment: Cash on delivery</p><p>We’ll be in touch to confirm your delivery.</p><a class="button button--dark" href="account.html">View your account</a></div>';
    }).catch(function (error) {
      status.textContent = error.message;
      button.disabled = false;
    });
  });

  if ("IntersectionObserver" in window) {
    var revealTargets = document.querySelectorAll("main > section:not(.hero), main > .section-wrap:not(.breadcrumbs)");
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealTargets.forEach(function (target) {
      target.classList.add("reveal-on-scroll");
      revealObserver.observe(target);
    });
  }
}());
