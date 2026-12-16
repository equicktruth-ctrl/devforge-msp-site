document.addEventListener("DOMContentLoaded", function () {
  const body = document.body;
  const root = body.dataset.root || "";
  const toggleButtons = document.querySelectorAll(".theme-toggle");
  const logos = document.querySelectorAll("[data-logo]");
  const menuBtn = document.querySelector(".menu-btn");
  const menu = document.getElementById("primary-menu");

  function logoSrc(dark) {
    return root + (dark ? "assets/logo_darkmode_onheader.png" : "assets/logo_lightmode_onheader.png");
  }

  function applyTheme() {
    const dark = body.classList.contains("dark-mode");
    logos.forEach(function (img) { img.src = logoSrc(dark); });
    toggleButtons.forEach(function (btn) {
      const icon = btn.querySelector(".icon");
      if (icon) icon.textContent = dark ? "🌙" : "☀️";
    });
  }

  if (localStorage.getItem("theme") === "dark") {
    body.classList.add("dark-mode");
  }
  applyTheme();

  toggleButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      body.classList.toggle("dark-mode");
      localStorage.setItem("theme", body.classList.contains("dark-mode") ? "dark" : "light");
      applyTheme();
    });
  });

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      const open = menu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
});
