(function () {
  "use strict";
  var form = document.querySelector("[data-auth-form]");
  var signInPanel = document.querySelector("[data-sign-in-panel]");
  var dashboard = document.querySelector("[data-account-dashboard]");
  var mode = "login";

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function setMode(nextMode) {
    mode = nextMode;
    var registering = mode === "register";
    document.querySelector("[data-auth-heading]").textContent = registering ? "Create your account" : "Sign in";
    document.querySelector("[data-auth-submit]").textContent = registering ? "Create account" : "Sign in";
    document.querySelector("[data-auth-switch-copy]").textContent = registering ? "Already have an account?" : "New to NOON_BH?";
    document.querySelector("[data-auth-switch]").textContent = registering ? "Sign in" : "Create an account";
    document.querySelectorAll("[data-register-only]").forEach(function (element) {
      element.hidden = !registering;
      if (element.id === "account-name") element.required = registering;
    });
    document.querySelector("[data-password-note]").hidden = !registering;
    document.querySelector("#account-password").autocomplete = registering ? "new-password" : "current-password";
    document.querySelector("[data-account-status]").textContent = "";
  }

  function renderOrders(orders) {
    var container = document.querySelector("[data-order-history]");
    if (!orders.length) {
      container.innerHTML = '<div class="orders-empty"><p>Your order history is ready for its first chapter.</p><a class="text-link" href="shop.html">Explore the collection ↗</a></div>';
      return;
    }
    container.innerHTML = orders.map(function (order) {
      var lines = order.products.map(function (item) {
        return '<li>' + escapeHtml(item.name) + ' × ' + item.quantity +
          (item.size ? ' <span>· ' + escapeHtml(item.size) + '</span>' : '') + '</li>';
      }).join("");
      return '<article class="order-history-card"><div class="order-history-card__header"><div><span>Order</span><strong>' +
        escapeHtml(order._id) + '</strong></div><div><span>Date</span><strong>' +
        escapeHtml(new Date(order.createdAt).toLocaleDateString()) + '</strong></div><span class="order-status">' +
        escapeHtml(order.orderStatus) + '</span></div><ul>' + lines + '</ul><div class="order-history-card__total">Total <strong>' +
        window.NOONCart.money(order.totalAmount) + '</strong> · ' + escapeHtml(order.paymentMethod.toUpperCase()) + '</div></article>';
    }).join("");
  }

  function renderUser(user) {
    if (!user) {
      signInPanel.hidden = false;
      dashboard.hidden = true;
      return;
    }
    signInPanel.hidden = true;
    dashboard.hidden = false;
    document.querySelector("[data-account-name]").textContent = user.name.split(" ")[0];
    document.querySelector("[data-account-email]").textContent = user.email;
    window.NOONAPI.request("/orders/mine").then(function (response) {
      renderOrders(response.orders);
    }).catch(function (error) {
      document.querySelector("[data-order-history]").innerHTML = '<p class="account-status" role="alert">' + escapeHtml(error.message) + '</p>';
    });
  }

  document.querySelector("[data-auth-switch]").addEventListener("click", function () {
    setMode(mode === "login" ? "register" : "login");
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    var status = document.querySelector("[data-account-status]");
    var button = document.querySelector("[data-auth-submit]");
    var fields = new FormData(form);
    var body = { email: fields.get("email"), password: fields.get("password") };
    var endpoint = "/auth/login";
    if (mode === "register") {
      body.name = fields.get("name");
      endpoint = "/auth/register";
    }
    button.disabled = true;
    status.textContent = mode === "register" ? "Creating your account…" : "Signing you in…";
    window.NOONAPI.request(endpoint, { method: "POST", body: body }).then(async function (response) {
      window.NOONAPI.setUser(response.user);
      renderUser(response.user);
      status.textContent = "You’re signed in. Your bag is being synchronized.";
      await window.NOONCart.setAuthenticated(true);
      if (new URLSearchParams(window.location.search).get("return") === "cart") {
        window.location.href = "cart.html";
      }
    }).catch(function (error) {
      status.textContent = error.message;
    }).finally(function () {
      button.disabled = false;
    });
  });

  document.querySelector("[data-logout]").addEventListener("click", function () {
    window.NOONAPI.request("/auth/logout", { method: "POST" }).then(function () {
      window.NOONAPI.setUser(null);
      renderUser(null);
      document.querySelector("[data-account-status]").textContent = "You have signed out.";
    }).catch(function (error) {
      document.querySelector("[data-account-status]").textContent = error.message;
    });
  });

  window.NOONAPI.sessionReady.then(renderUser);
}());
