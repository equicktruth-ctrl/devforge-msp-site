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
