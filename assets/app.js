/* Font size, color theme, and back-to-top. No dependencies. */
(function () {
  "use strict";

  var root = document.documentElement;
  var FONT_KEY = "fontSize";
  var THEME_KEY = "theme";
  var FONTS = ["sm", "md", "lg", "xl"];

  function safeGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      /* Private mode and locked-down browsers can reject storage. */
    }
  }

  function currentFont() {
    var size = root.getAttribute("data-font-size");
    return FONTS.indexOf(size) === -1 ? "md" : size;
  }

  function systemIsDark() {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function explicitTheme() {
    var theme = root.getAttribute("data-theme");
    return theme === "light" || theme === "dark" ? theme : "";
  }

  function isDark() {
    var theme = explicitTheme();
    if (theme === "dark") return true;
    if (theme === "light") return false;
    return systemIsDark();
  }

  function syncFontButtons(size) {
    var buttons = document.querySelectorAll("[data-font]");
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute("data-font") === size;
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function applyFont(size) {
    if (FONTS.indexOf(size) === -1) size = "md";
    root.setAttribute("data-font-size", size);
    syncFontButtons(size);
  }

  function syncThemeButton() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var dark = isDark();
    btn.setAttribute("aria-label", dark ? "ライトモードに切り替え" : "ダークモードに切り替え");
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
  }

  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
    } else {
      root.removeAttribute("data-theme");
    }
    syncThemeButton();
  }

  var storedFont = safeGet(FONT_KEY);
  if (!root.getAttribute("data-font-size") && FONTS.indexOf(storedFont) !== -1) {
    root.setAttribute("data-font-size", storedFont);
  }
  var storedTheme = safeGet(THEME_KEY);
  if (!explicitTheme() && (storedTheme === "light" || storedTheme === "dark")) {
    root.setAttribute("data-theme", storedTheme);
  }
  applyFont(currentFont());
  syncThemeButton();

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var fontBtn = target.closest("[data-font]");
    if (fontBtn) {
      var size = fontBtn.getAttribute("data-font");
      safeSet(FONT_KEY, size);
      applyFont(size);
      return;
    }

    if (target.closest("#theme-toggle")) {
      var next = isDark() ? "light" : "dark";
      safeSet(THEME_KEY, next);
      applyTheme(next);
    }
  });

  var scheme = window.matchMedia("(prefers-color-scheme: dark)");
  var onScheme = function () {
    if (!explicitTheme()) syncThemeButton();
  };
  if (scheme.addEventListener) scheme.addEventListener("change", onScheme);
  else if (scheme.addListener) scheme.addListener(onScheme);

  var toTop = document.getElementById("to-top");
  if (toTop) {
    var ticking = false;
    var refresh = function () {
      var show = window.scrollY > 480;
      toTop.classList.toggle("is-visible", show);
      toTop.setAttribute("aria-hidden", show ? "false" : "true");
      toTop.tabIndex = show ? 0 : -1;
      ticking = false;
    };
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(refresh);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    refresh();

    toTop.addEventListener("click", function () {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      } catch (err) {
        window.scrollTo(0, 0);
      }
      var top = document.getElementById("top");
      if (top && top.focus) {
        try {
          top.focus({ preventScroll: true });
        } catch (err) {
          top.focus();
        }
      }
    });
  }
})();
