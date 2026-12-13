(function () {
  "use strict";

  var hostname = window.location.hostname;
  var staticPreview = window.location.port === "8000";
  var defaultBase = staticPreview
    ? window.location.protocol + "//" + hostname + ":5000/api"
    : "/api";
  var baseUrl = (window.NOON_API_BASE || defaultBase).replace(/\/$/, "");
  var currentUser = null;

  async function request(path, options) {
    if (staticPreview && (path.indexOf("/auth/profile") === 0 || path.indexOf("/products") === 0)) {
      if (path.indexOf("/auth/profile") === 0) return { user: null };
      return { products: [] };
    }
    var config = options || {};
    var headers = new Headers(config.headers || {});
    headers.set("Accept", "application/json");
    if (config.body !== undefined && !(config.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
      config.body = JSON.stringify(config.body);
    }

    var response;
    try {
      response = await fetch(baseUrl + path, {
        method: config.method || "GET",
        headers: headers,
        body: config.body,
        credentials: "include",
        cache: "no-store"
      });
    } catch (error) {
      throw new Error("Could not reach the NOON_BH server. Start the backend and check its address.");
    }

    var payload = null;
    if (response.status !== 204) {
      try {
        payload = await response.json();
      } catch {
        throw new Error("The NOON_BH server returned an invalid response.");
      }
    }
    if (!response.ok) {
      var message = payload && payload.error ? payload.error : "The request could not be completed.";
      var apiError = new Error(message);
      apiError.status = response.status;
      apiError.details = payload && payload.details;
      throw apiError;
    }
    return payload;
  }

  function setUser(user) {
    currentUser = user || null;
    window.NOON_USER = currentUser;
    window.dispatchEvent(new CustomEvent("noon:auth-changed", { detail: { user: currentUser } }));
  }

  var sessionReady = request("/auth/profile")
    .then(function (response) {
      setUser(response.user);
      return currentUser;
    })
    .catch(function (error) {
      if (error.status !== 401) console.warn(error.message);
      setUser(null);
      return null;
    });

  window.NOONAPI = {
    request: request,
    sessionReady: sessionReady,
    getUser: function () { return currentUser; },
    setUser: setUser,
    getBaseUrl: function () { return baseUrl; },
    assetUrl: function (asset) {
      if (!asset || /^(https?:|data:)/i.test(asset)) return asset || "";
      return new URL(asset, baseUrl.replace(/\/api$/, "/")).href;
    }
  };
}());
