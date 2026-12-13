(function () {
  "use strict";
  var form = document.querySelector("[data-contact-form]");
  if (!form) return;
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    var status = document.querySelector("[data-contact-status]");
    var button = form.querySelector('button[type="submit"]');
    var fields = new FormData(form);
    button.disabled = true;
    status.textContent = "Sending your enquiry…";

    window.NOONAPI.request("/contact", {
      method: "POST",
      body: {
        name: fields.get("name"),
        email: fields.get("email"),
        message: fields.get("message"),
        website: fields.get("website")
      }
    }).then(function (response) {
      status.textContent = response.message;
      form.reset();
    }).catch(function (error) {
      status.textContent = error.message;
    }).finally(function () {
      button.disabled = false;
    });
  });
}());
