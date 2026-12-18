/* NSU Bus Notify — Terms & Conditions page behaviour.
   - Header gets a solid, blurred background once the page is scrolled.
   - Mobile menu toggle.
   - Table of contents: always open on large screens, collapsible on small screens,
     and highlights the section currently being read. */
(function () {
  "use strict";

  var header = document.querySelector("[data-header]");
  var menuToggle = document.querySelector("[data-menu-toggle]");
  var mobileMenu = document.getElementById("mobile-menu");
  var tocDetails = document.querySelector("[data-toc-details]");
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll("[data-toc] a"));
  var desktop = window.matchMedia("(min-width: 64rem)");

  /* ---------- Header background on scroll ---------- */
  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.hidden = !open;
    header.classList.toggle("is-menu-open", open);
  }
  menuToggle.addEventListener("click", function () {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  mobileMenu.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !mobileMenu.hidden) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  /* ---------- TOC open/closed by breakpoint ---------- */
  var tocSummary = tocDetails.querySelector("summary");
  function syncToc() {
    tocDetails.open = desktop.matches;
    // On large screens the summary is just a label, so keep it out of the tab order.
    tocSummary.tabIndex = desktop.matches ? -1 : 0;
    if (desktop.matches) setMenu(false);
  }
  syncToc();
  if (desktop.addEventListener) desktop.addEventListener("change", syncToc);
  else desktop.addListener(syncToc);

  // Keep the sidebar TOC permanently open on large screens.
  tocDetails.addEventListener("toggle", function () {
    if (desktop.matches && !tocDetails.open) tocDetails.open = true;
  });

  // On small screens, collapse the TOC after jumping to a section.
  // Clicking a link highlights it right away; scroll-based updates pause until
  // the smooth scroll has finished so the highlight doesn't flicker.
  var lockUntil = 0;
  tocLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      if (!desktop.matches) tocDetails.open = false;
      setActive(link.hash.slice(1));
      lockUntil = Date.now() + 1000;
    });
  });

  /* ---------- Active section highlighting ---------- */
  var sections = tocLinks
    .map(function (link) { return document.getElementById(link.hash.slice(1)); })
    .filter(Boolean);

  function setActive(id) {
    tocLinks.forEach(function (link) {
      var active = link.hash === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function updateActive() {
    if (Date.now() < lockUntil) return;
    var offset = 160; // header height + breathing room
    var current = null; // nothing highlighted until the first section is reached
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top - offset <= 0) current = sections[i];
      else break;
    }
    // At the very bottom of the page, the last section is the one being read.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1];
    }
    setActive(current ? current.id : null);
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateActive();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener("resize", updateActive);
  updateActive();
})();
