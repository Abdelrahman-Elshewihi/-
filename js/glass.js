/* ELSHEWIHI GLASS UI — v35
   Adds the decorative glass layer once. No pointer, touch,
   mousemove, or device-orientation tracking is used. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var selector = ".navbar, .nav-btn, .chat-fab, .avatar-tag, .modal-close";

  /* Chromium-only optional displacement map.
     Browsers without support keep the regular CSS glass blur. */
  var isChromium = /(?:Chrome|Chromium|Edg)\//.test(navigator.userAgent) &&
                   !/(?:OPR|Opera)\//.test(navigator.userAgent);

  function addRefractionFilter() {
    if (!isChromium || !doc.body || !doc.createElementNS) return;

    try {
      var size = 160;
      var canvas = doc.createElement("canvas");
      canvas.width = canvas.height = size;
      var ctx = canvas.getContext("2d");
      if (!ctx) return;

      var pixels = ctx.createImageData(size, size);
      for (var y = 0; y < size; y++) {
        for (var x = 0; x < size; x++) {
          var u = (x / (size - 1)) * 2 - 1;
          var v = (y / (size - 1)) * 2 - 1;
          var radius = Math.pow(
            Math.pow(Math.abs(u), 4) + Math.pow(Math.abs(v), 4), .25
          ) || 1e-6;
          var t = Math.max(0, Math.min(1, (radius - .6) / .4));
          var eased = t * t * (3 - 2 * t);
          var index = (x + y * size) * 4;

          pixels.data[index] = 128 + 127 * (-u / radius * eased);
          pixels.data[index + 1] = 128 + 127 * (-v / radius * eased);
          pixels.data[index + 2] = 128;
          pixels.data[index + 3] = 255;
        }
      }
      ctx.putImageData(pixels, 0, 0);

      var svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", "0");
      svg.setAttribute("height", "0");
      svg.setAttribute("aria-hidden", "true");
      svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";

      var filter = doc.createElementNS("http://www.w3.org/2000/svg", "filter");
      filter.setAttribute("id", "gl-rf");
      filter.setAttribute("x", "0");
      filter.setAttribute("y", "0");
      filter.setAttribute("width", "1");
      filter.setAttribute("height", "1");
      filter.setAttribute("color-interpolation-filters", "sRGB");

      var image = doc.createElementNS("http://www.w3.org/2000/svg", "feImage");
      image.setAttribute("x", "0");
      image.setAttribute("y", "0");
      image.setAttribute("width", "1");
      image.setAttribute("height", "1");
      image.setAttribute("preserveAspectRatio", "none");
      image.setAttribute("result", "map");
      image.setAttribute("href", canvas.toDataURL("image/png"));

      var displacement = doc.createElementNS("http://www.w3.org/2000/svg", "feDisplacementMap");
      displacement.setAttribute("in", "SourceGraphic");
      displacement.setAttribute("in2", "map");
      displacement.setAttribute("scale", "24");
      displacement.setAttribute("xChannelSelector", "R");
      displacement.setAttribute("yChannelSelector", "G");

      filter.appendChild(image);
      filter.appendChild(displacement);
      svg.appendChild(filter);
      doc.body.appendChild(svg);
      root.classList.add("rf");
    } catch (error) {
      /* Refraction is an enhancement, never a dependency. */
    }
  }

  function skin(element) {
    if (element.querySelector(":scope > .gl")) return;

    var computed = window.getComputedStyle(element);
    if (computed.position === "static") {
      element.style.position = "relative";
    }

    var layer = doc.createElement("span");
    layer.className = "gl";
    layer.setAttribute("aria-hidden", "true");
    element.appendChild(layer);
  }

  function applyGlass() {
    var elements = doc.querySelectorAll(selector);
    for (var i = 0; i < elements.length; i++) skin(elements[i]);
    addRefractionFilter();
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", applyGlass, { once: true });
  } else {
    applyGlass();
  }

  /* Re-apply to glass controls added later, without tracking pointer input. */
  if ("MutationObserver" in window && doc.documentElement) {
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (node.matches && node.matches(selector)) skin(node);
          if (node.querySelectorAll) {
            var nested = node.querySelectorAll(selector);
            for (var i = 0; i < nested.length; i++) skin(nested[i]);
          }
        });
      });
    });
    observer.observe(doc.documentElement, { childList: true, subtree: true });
  }
})();
