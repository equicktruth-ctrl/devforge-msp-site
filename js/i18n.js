(function () {
  var LANGS = {
    en: { html: "en", label: "English", short: "EN" },
    es: { html: "es", label: "Español", short: "ES" },
    ht: { html: "ht", label: "Kreyòl Ayisyen", short: "HT" },
    pt: { html: "pt-BR", label: "Português", short: "PT" }
  };
  var STORE = "lang";
  var dict = window.DEVFORGE_I18N || {};
  var current = "en";

  function normalize(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function savedLang() {
    try {
      var value = localStorage.getItem(STORE);
      if (value && LANGS[value]) return value;
    } catch (err) {}
    return "en";
  }

  function lookup(lang, source) {
    if (lang === "en") return source;
    var table = dict[lang] || {};
    return table[source] || source;
  }

  function translateValue(lang, raw) {
    var key = normalize(raw);
    if (!key) return raw;
    var translated = lookup(lang, key);
    if (translated === key) return raw;
    var lead = String(raw).match(/^\s*/)[0];
    var trail = String(raw).match(/\s*$/)[0];
    return lead + translated + trail;
  }

  function remember(node, prop, value) {
    var attr = "data-i18n-" + prop;
    if (!node.getAttribute(attr)) node.setAttribute(attr, value);
    return node.getAttribute(attr);
  }

  var SOCIAL_ASSET = /social-management-(portrait|landscape)(?:-(?:es|ht|pt))?(\.(?:jpe?g|webp))/gi;

  function localizeSocialUrl(value, lang) {
    if (!value || value.indexOf("social-management-") === -1) return value;
    return value.replace(SOCIAL_ASSET, function (_, kind, ext) {
      return "social-management-" + kind + (lang === "en" ? "" : "-" + lang) + ext;
    });
  }

  function applySocialGraphics(scope, lang) {
    var root = scope === document ? document : scope;
    root.querySelectorAll("img[src*='social-management-'], source[srcset*='social-management-'], meta[content*='social-management-']").forEach(function (el) {
      ["src", "srcset", "content"].forEach(function (prop) {
        if (!el.hasAttribute(prop)) return;
        var original = remember(el, prop, el.getAttribute(prop));
        el.setAttribute(prop, localizeSocialUrl(original, lang));
      });
    });
  }

  function apply(root) {
    var scope = root || document;
    var lang = current;
    applySocialGraphics(scope, lang);
    var walker = document.createTreeWalker(scope === document ? document.body : scope, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        var tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return NodeFilter.FILTER_REJECT;
        if (parent.closest("[data-lang-switch], [data-i18n-skip]")) return NodeFilter.FILTER_REJECT;
        if (!normalize(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var textNode;
    while ((textNode = walker.nextNode())) {
      if (!textNode.__i18nSrc) textNode.__i18nSrc = textNode.nodeValue;
      textNode.nodeValue = lang === "en" ? textNode.__i18nSrc : translateValue(lang, textNode.__i18nSrc);
    }

    var elements = (scope === document ? document : scope).querySelectorAll("[alt], [placeholder], [aria-label], meta[name='description'], meta[property='og:description'], meta[property='og:title'], meta[name='twitter:description'], meta[name='twitter:title'], title");
    elements.forEach(function (el) {
      ["alt", "placeholder", "aria-label", "content"].forEach(function (prop) {
        if (!el.hasAttribute(prop)) return;
        var original = remember(el, prop, el.getAttribute(prop));
        el.setAttribute(prop, lang === "en" ? original : translateValue(lang, original));
      });
      if (el.tagName === "TITLE") {
        var originalTitle = remember(el, "title", el.textContent);
        el.textContent = lang === "en" ? originalTitle : translateValue(lang, originalTitle);
      }
    });

    if (scope === document || scope === document.body) {
      var titleEl = document.querySelector("title");
      if (titleEl) {
        var originalDocTitle = remember(titleEl, "doctitle", titleEl.textContent);
        document.title = lang === "en" ? originalDocTitle : translateValue(lang, originalDocTitle);
      }
    }
  }

  function setLang(lang, persist) {
    if (!LANGS[lang]) lang = "en";
    current = lang;
    document.documentElement.lang = LANGS[lang].html;
    if (persist !== false) {
      try { localStorage.setItem(STORE, lang); } catch (err) {}
    }
    apply(document);
    document.documentElement.classList.remove("i18n-pending");
    syncSwitchers();
    var toggle = document.querySelector(".nav-toggle");
    if (toggle) {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-label", lookup(lang, open ? "Close menu" : "Open menu"));
    }
    document.dispatchEvent(new CustomEvent("devforge:langchange", { detail: { lang: lang } }));
  }

  function syncSwitchers() {
    document.querySelectorAll("[data-lang-switch]").forEach(function (wrap) {
      var btn = wrap.querySelector(".lang-switch-btn");
      var code = wrap.querySelector(".lang-switch-code");
      var name = wrap.querySelector(".lang-switch-name");
      if (code) code.textContent = LANGS[current].short;
      if (name) name.textContent = LANGS[current].label;
      if (btn) {
        btn.setAttribute("aria-label", lookup(current, "Choose language") === "Choose language" && current !== "en"
          ? ({ es: "Elegir idioma", ht: "Chwazi lang", pt: "Escolher idioma" }[current] || "Choose language")
          : "Choose language");
      }
      wrap.querySelectorAll("[data-set-lang]").forEach(function (option) {
        var selected = option.getAttribute("data-set-lang") === current;
        option.setAttribute("aria-selected", selected ? "true" : "false");
        option.classList.toggle("is-active", selected);
      });
    });
  }

  function switcherMarkup(id) {
    return (
      '<div class="lang-switch" data-lang-switch id="' + id + '">' +
        '<button type="button" class="lang-switch-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Choose language">' +
          '<span class="lang-switch-code">EN</span>' +
          '<span class="lang-switch-name">English</span>' +
        "</button>" +
        '<ul class="lang-switch-menu" role="listbox" hidden>' +
          '<li><button type="button" role="option" data-set-lang="en">English</button></li>' +
          '<li><button type="button" role="option" data-set-lang="es">Español</button></li>' +
          '<li><button type="button" role="option" data-set-lang="ht">Kreyòl Ayisyen</button></li>' +
          '<li><button type="button" role="option" data-set-lang="pt">Português</button></li>' +
        "</ul>" +
      "</div>"
    );
  }

  function closeMenus(except) {
    document.querySelectorAll("[data-lang-switch]").forEach(function (wrap) {
      if (wrap === except) return;
      var btn = wrap.querySelector(".lang-switch-btn");
      var menu = wrap.querySelector(".lang-switch-menu");
      if (btn) btn.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
      wrap.classList.remove("is-open");
    });
  }

  function bindSwitcher(wrap) {
    var btn = wrap.querySelector(".lang-switch-btn");
    var menu = wrap.querySelector(".lang-switch-menu");
    if (!btn || !menu) return;
    btn.addEventListener("click", function (event) {
      event.stopPropagation();
      var open = btn.getAttribute("aria-expanded") === "true";
      closeMenus();
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      menu.hidden = open;
      wrap.classList.toggle("is-open", !open);
    });
    wrap.querySelectorAll("[data-set-lang]").forEach(function (option) {
      option.addEventListener("click", function () {
        setLang(option.getAttribute("data-set-lang"));
        closeMenus();
      });
    });
  }

  function setupChrome() {
    var header = document.querySelector(".site-header");
    var nav = document.querySelector(".site-nav");
    var theme = document.querySelector(".theme-toggle");
    if (!header || !nav) return;

    if (!header.querySelector(".nav-toggle")) {
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "nav-toggle";
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-controls", "site-nav");
      toggle.setAttribute("aria-label", "Open menu");
      toggle.innerHTML = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
      if (!nav.id) nav.id = "site-nav";
      header.insertBefore(toggle, theme || null);
      toggle.addEventListener("click", function () {
        var open = header.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      });
    }

    if (!header.querySelector("[data-lang-switch]")) {
      header.insertAdjacentHTML("beforeend", switcherMarkup("lang-switch-header"));
    }
    if (!nav.querySelector("[data-lang-switch]")) {
      nav.insertAdjacentHTML("beforeend", switcherMarkup("lang-switch-menu"));
    }
    header.querySelectorAll("[data-lang-switch]").forEach(bindSwitcher);
  }

  document.addEventListener("click", function () { closeMenus(); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeMenus();
      var header = document.querySelector(".site-header");
      var toggle = document.querySelector(".nav-toggle");
      if (header) header.classList.remove("nav-open");
      if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      }
    }
  });

  window.DevForgeI18n = {
    apply: apply,
    setLang: setLang,
    t: function (source) { return lookup(current, normalize(source)); },
    lang: function () { return current; }
  };

  function boot() {
    setupChrome();
    setLang(savedLang(), false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
