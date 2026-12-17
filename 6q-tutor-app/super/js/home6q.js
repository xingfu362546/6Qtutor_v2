(function () {
  "use strict";

  var frame = document.querySelector(".phone-frame");

  function toast(text) {
    if (window.SixQDevice) {
      SixQDevice.toast(text);
      return;
    }
    if (!frame) return;
    var el = frame.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      frame.appendChild(el);
    }
    el.textContent = text;
    el.classList.add("is-show");
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      el.classList.remove("is-show");
    }, 1600);
  }

  document.querySelectorAll("[data-stub]").forEach(function (node) {
    node.addEventListener("click", function (event) {
      event.preventDefault();
      toast("即将开放");
    });
  });

  document.querySelectorAll(".q6-tab").forEach(function (tab) {
    if (tab.tagName === "A" && tab.getAttribute("href")) return;
    tab.addEventListener("click", function () {
      if (tab.classList.contains("is-on")) return;
      toast("即将开放");
    });
  });

  var search = document.querySelector(".q6-search");
  if (search) {
    search.addEventListener("submit", function (event) {
      event.preventDefault();
    });
  }
})();
