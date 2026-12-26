/* Petra Wallner v2 – menu, přehrávač CD, Spotify/YouTube po kliknutí, galerie, formuláře přes e-mail */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  var klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  /* menu na mobilu */
  var hl = $(".hl"), menu = $(".hl__menu");
  menu.addEventListener("click", function () {
    menu.setAttribute("aria-expanded", hl.classList.toggle("otevreno"));
  });
  $$(".hl nav a").forEach(function (a) {
    a.addEventListener("click", function () {
      hl.classList.remove("otevreno");
      menu.setAttribute("aria-expanded", "false");
    });
  });

  /* CD vyjede z obalu, jakmile je obal vidět, a schová se, když zmizí z obrazovky */
  var hlidac = new IntersectionObserver(function (z) {
    z.forEach(function (o) {
      if (o.intersectionRatio >= 0.6) o.target.parentNode.classList.add("venku");
      else if (!o.isIntersecting) o.target.parentNode.classList.remove("venku");
    });
  }, { threshold: [0, 0.6] });
  $$(".cd__obal").forEach(function (o) { hlidac.observe(o); });

  /* přehrávač ukázky */
  $$(".cd").forEach(function (cd) {
    var zvuk = $("audio", cd), tl = $(".prehravac button", cd), posun = $("input", cd), cas = $("output", cd);
    if (!zvuk) return;
    var mmss = function (s) { return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(Math.floor(s % 60)).padStart(2, "0"); };
    var stav = function () {
      cd.classList.toggle("hraje", !zvuk.paused);
      tl.setAttribute("aria-label", zvuk.paused ? tl.dataset.hraj : tl.dataset.stop);
    };
    tl.addEventListener("click", function () { zvuk.paused ? zvuk.play().catch(function () {}) : zvuk.pause(); });
    ["play", "pause", "ended"].forEach(function (e) { zvuk.addEventListener(e, stav); });
    zvuk.addEventListener("timeupdate", function () {
      posun.value = zvuk.currentTime;
      cas.textContent = mmss(zvuk.currentTime) + " / 05:46";
    });
    posun.addEventListener("input", function () { zvuk.currentTime = posun.value; });
  });

  /* Spotify / YouTube se načtou až po kliknutí (GDPR, bez cookie lišty) */
  $$(".vlozit").forEach(function (box) {
    var tl = $("button", box);
    tl.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = box.dataset.src;
      f.title = tl.getAttribute("aria-label");
      f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      if (box.dataset.vyska) f.height = box.dataset.vyska;
      box.replaceChildren(f);
      f.focus();
    });
  });

  /* video na pozadí jde zastavit */
  $$(".film").forEach(function (film) {
    var v = $("video", film), tl = $("button[aria-pressed]", film);
    var stav = function () { tl.setAttribute("aria-pressed", v.paused); };
    v.addEventListener("play", stav);
    v.addEventListener("pause", stav);
    tl.addEventListener("click", function () { v.paused ? v.play().catch(stav) : v.pause(); });
    if (klid) { v.removeAttribute("autoplay"); v.pause(); }
    stav();
  });

  /* galerie */
  var okno = $("dialog"), fotky = $$("[data-foto]"), ted = 0;
  if (okno) {
    var ukaz = function (i) {
      ted = (i + fotky.length) % fotky.length;
      $("img", okno).src = fotky[ted].href;
      $("img", okno).alt = $("img", fotky[ted]).alt;
      if (!okno.open) okno.showModal();
    };
    fotky.forEach(function (a, i) { a.addEventListener("click", function (e) { e.preventDefault(); ukaz(i); }); });
    var tlac = $$("button", okno);
    tlac[0].addEventListener("click", function () { ukaz(ted - 1); });
    tlac[1].addEventListener("click", function () { okno.close(); });
    tlac[2].addEventListener("click", function () { ukaz(ted + 1); });
    okno.addEventListener("click", function (e) { if (e.target === okno) okno.close(); });
    okno.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") ukaz(ted - 1);
      if (e.key === "ArrowRight") ukaz(ted + 1);
    });
  }

  /* formuláře otevřou e-mail s vyplněnou zprávou */
  $$("form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var radky = [];
      new FormData(form).forEach(function (hodnota, jmeno) { if (hodnota) radky.push(jmeno + ": " + hodnota); });
      location.href = "mailto:petra.w.musik@gmail.com?subject=" + encodeURIComponent(form.dataset.predmet) + "&body=" + encodeURIComponent(radky.join("\n"));
      $(".hotovo", form).hidden = false;
    });
  });
})();
