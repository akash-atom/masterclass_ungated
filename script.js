// =============================================
// Ungated Video Lightbox for Atomicwork Masterclass
// =============================================
// Usage: Add data-vimeo-url="https://vimeo.com/..." to any clickable element.
// Every click opens the video directly in a lightbox — no form gate.

(function () {
  "use strict";

  // ----- HELPERS -----
  function vimeoEmbedUrl(url) {
    var match = url.match(
      /(?:vimeo\.com\/(?:video\/)?|player\.vimeo\.com\/video\/)(\d+)(?:\/([a-f0-9]+))?/
    );
    if (!match) return url;
    var embedUrl =
      "https://player.vimeo.com/video/" +
      match[1] +
      "?autoplay=1&title=0&byline=0&portrait=0";
    if (match[2]) {
      embedUrl += "&h=" + match[2];
    }
    return embedUrl;
  }

  // ----- STYLES (injected once) -----
  function injectStyles() {
    if (document.getElementById("gvl-styles")) return;
    var style = document.createElement("style");
    style.id = "gvl-styles";
    style.textContent =
      // Overlay
      ".gvl-overlay{" +
      "position:fixed;top:0;left:0;width:100%;height:100%;z-index:99999;" +
      "background:rgba(9,17,53,.75);display:none;align-items:center;justify-content:center;" +
      "opacity:0;transition:opacity .25s ease;pointer-events:none;}" +
      ".gvl-overlay.is-visible{display:flex;opacity:1;pointer-events:auto;}" +
      // Modal
      ".gvl-modal{" +
      "position:relative;border-radius:12px;max-width:900px;width:92%;max-height:90vh;" +
      "overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.35);" +
      "background:#000;" +
      "transform:translateY(16px);transition:transform .25s ease;}" +
      ".gvl-overlay.is-visible .gvl-modal{transform:translateY(0);}" +
      // Close button
      ".gvl-close{" +
      "position:absolute;top:12px;right:12px;z-index:2;" +
      "width:32px;height:32px;border:none;background:rgba(255,255,255,.15);" +
      "border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;" +
      "transition:background .15s ease;}" +
      ".gvl-close:hover{background:rgba(255,255,255,.3);}" +
      ".gvl-close svg{width:14px;height:14px;}" +
      // Video view
      ".gvl-video-view{position:relative;padding-top:56.25%;background:#000;}" +
      ".gvl-video-view iframe{" +
      "position:absolute;top:0;left:0;width:100%;height:100%;border:none;}";
    document.head.appendChild(style);
  }

  // ----- LIGHTBOX -----
  var overlay = null;
  var modal = null;

  function createOverlay() {
    if (overlay) return;

    overlay = document.createElement("div");
    overlay.className = "gvl-overlay";

    modal = document.createElement("div");
    modal.className = "gvl-modal";

    // Close button
    var closeBtn = document.createElement("button");
    closeBtn.className = "gvl-close";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.innerHTML =
      '<svg viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M1 1l12 12M13 1L1 13" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>';
    closeBtn.addEventListener("click", closeLightbox);

    modal.appendChild(closeBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Click backdrop to close
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closeLightbox();
    });

    // Escape key to close
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("is-visible")) {
        closeLightbox();
      }
    });
  }

  function openVideo(vimeoUrl) {
    createOverlay();
    // Clear previous content (keep close button)
    var children = modal.children;
    for (var i = children.length - 1; i >= 0; i--) {
      if (!children[i].classList.contains("gvl-close")) {
        modal.removeChild(children[i]);
      }
    }
    document.body.style.overflow = "hidden";
    overlay.style.display = "flex";
    void overlay.offsetWidth;
    overlay.classList.add("is-visible");

    var wrap = document.createElement("div");
    wrap.className = "gvl-video-view";

    var iframe = document.createElement("iframe");
    iframe.src = vimeoEmbedUrl(vimeoUrl);
    iframe.setAttribute("allow", "autoplay; fullscreen; picture-in-picture");
    iframe.setAttribute("allowfullscreen", "");

    wrap.appendChild(iframe);
    modal.appendChild(wrap);
  }

  function closeLightbox() {
    if (!overlay) return;
    overlay.classList.remove("is-visible");
    document.body.style.overflow = "";
    setTimeout(function () {
      overlay.style.display = "none";
      var iframe = modal.querySelector("iframe");
      if (iframe) iframe.parentNode.removeChild(iframe);
    }, 300);
  }

  // ----- INIT -----
  function init() {
    injectStyles();

    var triggers = document.querySelectorAll("[data-vimeo-url]");
    if (!triggers.length) return;

    triggers.forEach(function (el) {
      el.style.cursor = "pointer";
      el.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var vimeoUrl = el.getAttribute("data-vimeo-url");
        if (!vimeoUrl) return;
        openVideo(vimeoUrl);
      });
    });

    // ----- CTA → VIDEO MIRROR CLICKS -----
    var ctaMirrors = [
      ["#cta-1", "#vid-1"],
      ["#cta-2", "#vid-2"],
      ["#cta-3", "#vid-3"],
      ["#cta-4", "#vid-4"],
    ];
    ctaMirrors.forEach(function (pair) {
      var cta = document.querySelector(pair[0]);
      var vid = document.querySelector(pair[1]);
      if (cta && vid) {
        cta.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          vid.click();
        });
      }
    });
  }

  // Run on DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
