(function () {
  var root = document.documentElement;

  function sync() {
    var dark = root.classList.contains("dark-mode");
    var icon = dark ? "🌙" : "☀️";
    document.querySelectorAll(".theme-toggle").forEach(function (btn) {
      var iconEl = btn.querySelector(".icon");
      if (iconEl) iconEl.textContent = icon;
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
    });
  }

  sync();

  document.querySelectorAll(".theme-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dark = !root.classList.contains("dark-mode");
      root.classList.toggle("dark-mode", dark);
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch (err) {
        /* Theme still toggles for this visit if storage is blocked. */
      }
      sync();
    });
  });
})();

(function () {
  var form = document.querySelector(".quote-form");
  if (!form) return;

  var statusEl = document.getElementById("form-status");
  var submitBtn = form.querySelector('[type="submit"]');
  var defaultLabel = "Send quote request";
  var sending = false;
  function t(source) {
    return window.DevForgeI18n ? window.DevForgeI18n.t(source) : source;
  }

  var successMessage =
    "Thanks! Your quote request has been sent. Erik or Dammie will get back to you within one business day.";
  var errorMessage =
    'We could not send your quote request. Please email <a href="mailto:info@devforgeit.com">info@devforgeit.com</a> or call <a href="tel:+14079066779">407-906-6779</a>.';

  function setStatus(kind, html) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = "form-status form-status-" + kind;
    statusEl.innerHTML = html;
  }

  function restoreButton() {
    if (!submitBtn) return;
    submitBtn.disabled = false;
    submitBtn.textContent = t(defaultLabel);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) return;

    var payload = {};
    new FormData(form).forEach(function (value, key) {
      if (key === "botcheck" && !value) return;
      payload[key] = value;
    });

    sending = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = t("Sending...");
    }
    setStatus("pending", t("Sending..."));

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            return null;
          })
          .then(function (body) {
            return { ok: response.ok, status: response.status, body: body };
          });
      })
      .then(function (result) {
        if (!(result.ok && result.body && result.body.success === true)) {
          throw new Error("submit failed");
        }
        form.reset();
        sending = false;
        restoreButton();
        setStatus("success", t(successMessage));
      })
      .catch(function () {
        sending = false;
        restoreButton();
        setStatus("error", t("We could not send your quote request. Please email") + ' <a href="mailto:info@devforgeit.com">info@devforgeit.com</a> ' + t("or call") + ' <a href="tel:+14079066779">407-906-6779</a>.');
      });
  });
})();
