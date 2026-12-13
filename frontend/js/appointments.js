(function () {
  "use strict";
  var form = document.querySelector("[data-appointment-form]");
  if (!form) return;
  var dateInput = form.elements.date;
  var timeInput = form.elements.time;
  var status = form.querySelector("[data-appointment-status]");
  var button = form.querySelector('button[type="submit"]');

  var dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bahrain", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  dateInput.min = dateParts.find(function (part) { return part.type === "year"; }).value + "-" +
    dateParts.find(function (part) { return part.type === "month"; }).value + "-" +
    dateParts.find(function (part) { return part.type === "day"; }).value;

  dateInput.addEventListener("change", function () {
    timeInput.disabled = true;
    timeInput.innerHTML = '<option value="">Loading available times…</option>';
    if (!dateInput.value) return;
    window.NOONAPI.request("/appointments/availability?date=" + encodeURIComponent(dateInput.value))
      .then(function (response) {
        timeInput.innerHTML = '<option value="">Choose a time</option>';
        response.times.forEach(function (time) {
          var option = document.createElement("option");
          option.value = time;
          var hour = Number(time.slice(0, 2));
          option.textContent = (hour % 12 || 12) + ":00 " + (hour < 12 ? "AM" : "PM");
          timeInput.appendChild(option);
        });
        timeInput.disabled = response.times.length === 0;
        status.textContent = response.times.length ? "Times shown in Bahrain local time." : "No times are available on this date. Please choose another day.";
      })
      .catch(function (error) {
        timeInput.innerHTML = '<option value="">Availability unavailable</option>';
        status.textContent = error.message;
      });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    var values = new FormData(form);
    button.disabled = true;
    status.textContent = "Sending your appointment request…";
    window.NOONAPI.request("/appointments", {
      method: "POST",
      body: {
        name: values.get("name"), email: values.get("email"), phone: values.get("phone"),
        service: values.get("service"), date: values.get("date"), time: values.get("time"),
        notes: values.get("notes"), website: values.get("website")
      }
    }).then(function (response) {
      status.textContent = response.message;
      form.reset();
      timeInput.disabled = true;
      timeInput.innerHTML = '<option value="">Choose a date first</option>';
    }).catch(function (error) {
      status.textContent = error.message;
      if (error.status === 409) dateInput.dispatchEvent(new Event("change"));
    }).finally(function () {
      button.disabled = false;
    });
  });
}());
