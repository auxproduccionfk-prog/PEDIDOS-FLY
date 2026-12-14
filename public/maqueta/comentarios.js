/* Comentarios sobre la maqueta: botón "Comentar", se toca un elemento y se escribe la nota.
   Se guardan en este navegador (localStorage); "Copiar todo" arma un texto para pegar en el chat. */
(function () {
  var KEY = "maqueta-comentarios-v1";
  var load = function () {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch (e) {
      return [];
    }
  };
  var save = function (l) {
    localStorage.setItem(KEY, JSON.stringify(l));
  };
  var on = false,
    hover = null;

  var css = document.createElement("style");
  css.textContent =
    "#cm-root,#cm-root *{box-sizing:border-box;font-family:Roboto,system-ui,sans-serif}" +
    "#cm-fab{position:fixed;left:12px;bottom:12px;z-index:2147483000;background:#1d1b1a;color:#fff;border:0;border-radius:24px;padding:12px 18px;font-size:14px;font-weight:500;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.35)}" +
    "#cm-fab.on{background:#ce6e26}" +
    ".cm-hover{outline:3px solid #ce6e26!important;outline-offset:2px!important;cursor:crosshair!important}" +
    ".cm-done{outline:2px dashed #2a8a4a!important;outline-offset:2px!important}" +
    "#cm-box,#cm-list{position:fixed;z-index:2147483001;background:#fff;color:#1d1b1a;border-radius:16px;box-shadow:0 6px 28px rgba(0,0,0,.35);padding:16px;width:min(360px,calc(100vw - 24px))}" +
    "#cm-box{left:50%;top:50%;transform:translate(-50%,-50%)}" +
    "#cm-list{left:12px;bottom:68px;max-height:70vh;overflow:auto}" +
    "#cm-root textarea{width:100%;min-height:90px;border:1px solid #888;border-radius:8px;padding:8px;font-size:15px;margin:8px 0}" +
    "#cm-root button.cm-b{border:0;border-radius:20px;padding:8px 16px;font-size:14px;cursor:pointer;background:#ce6e26;color:#fff;margin-right:6px}" +
    "#cm-root button.cm-g{background:#e7e0dc;color:#1d1b1a}" +
    "#cm-root .cm-it{border-top:1px solid #ddd;padding:8px 0;font-size:13px}" +
    "#cm-root .cm-it small{color:#666;display:block}";
  document.head.appendChild(css);

  var root = document.createElement("div");
  root.id = "cm-root";
  document.body.appendChild(root);
  var fab = document.createElement("button");
  fab.id = "cm-fab";
  root.appendChild(fab);

  function label() {
    var n = load().length;
    fab.textContent =
      (on ? "Tocá algo para comentar · salir" : "💬 Comentar") + (n ? " (" + n + ")" : "");
    fab.className = on ? "on" : "";
  }
  function pantalla() {
    var t = document.querySelector(".ttl");
    if (t && t.textContent.trim()) return t.textContent.trim();
    var h = document.querySelector("h1,h2");
    return h ? h.textContent.trim().slice(0, 60) : document.title;
  }
  function path(el) {
    var p = [];
    while (el && el.nodeType === 1 && el !== document.body && p.length < 5) {
      var s = el.tagName.toLowerCase();
      if (el.id) {
        p.unshift("#" + el.id);
        break;
      }
      var c =
        el.className && typeof el.className === "string"
          ? el.className.trim().split(/\s+/).slice(0, 2).join(".")
          : "";
      if (c) s += "." + c;
      p.unshift(s);
      el = el.parentElement;
    }
    return p.join(" > ");
  }
  function snippet(el) {
    return (el.getAttribute("aria-label") || el.textContent || el.tagName)
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 70);
  }
  function mark() {
    document.querySelectorAll(".cm-done").forEach(function (e) {
      e.classList.remove("cm-done");
    });
    var scr = pantalla();
    load().forEach(function (c) {
      if (c.pantalla !== scr) return;
      try {
        var e = document.querySelector(c.path);
        if (e && !root.contains(e)) e.classList.add("cm-done");
      } catch {}
    });
  }
  function closeBox() {
    var b = document.getElementById("cm-box");
    if (b) b.remove();
  }
  function ask(el) {
    closeBox();
    var info = { pantalla: pantalla(), elemento: snippet(el), path: path(el) };
    var b = document.createElement("div");
    b.id = "cm-box";
    b.innerHTML =
      '<b>Comentario</b><small style="display:block;color:#666">' +
      info.pantalla.replace(/</g, "&lt;") +
      " · " +
      info.elemento.replace(/</g, "&lt;") +
      '</small><textarea placeholder="Qué cambiarías o qué no te cierra" aria-label="Comentario"></textarea><button class="cm-b" id="cm-ok">Guardar</button><button class="cm-b cm-g" id="cm-no">Cancelar</button>';
    root.appendChild(b);
    var ta = b.querySelector("textarea");
    ta.focus();
    b.querySelector("#cm-no").onclick = closeBox;
    b.querySelector("#cm-ok").onclick = function () {
      if (!ta.value.trim()) return;
      var l = load();
      l.push({
        pantalla: info.pantalla,
        elemento: info.elemento,
        path: info.path,
        texto: ta.value.trim(),
        vista: innerWidth < 700 ? "celular" : "compu",
        fecha: new Date().toLocaleString("es-AR"),
      });
      save(l);
      closeBox();
      label();
      mark();
    };
  }
  function lista() {
    var o = document.getElementById("cm-list");
    if (o) return o.remove();
    var l = load(),
      b = document.createElement("div");
    b.id = "cm-list";
    var h = "<b>Comentarios (" + l.length + ")</b><div>";
    l.forEach(function (c, i) {
      h +=
        '<div class="cm-it"><small>' +
        (c.pantalla + " · " + c.elemento).replace(/</g, "&lt;") +
        "</small>" +
        c.texto.replace(/</g, "&lt;") +
        ' <button class="cm-b cm-g" data-del="' +
        i +
        '">Borrar</button></div>';
    });
    h +=
      '</div><p style="margin:10px 0 0"><button class="cm-b" id="cm-copy">Copiar todo</button><button class="cm-b cm-g" id="cm-clear">Borrar todo</button></p>';
    b.innerHTML = h;
    root.appendChild(b);
    b.onclick = function (e) {
      var t = e.target;
      if (t.dataset && t.dataset.del) {
        var x = load();
        x.splice(+t.dataset.del, 1);
        save(x);
        b.remove();
        label();
        mark();
        lista();
      }
      if (t.id === "cm-clear" && confirm("¿Borrar todos los comentarios?")) {
        save([]);
        b.remove();
        label();
        mark();
      }
      if (t.id === "cm-copy") {
        var txt = load()
          .map(function (c, i) {
            return (
              i + 1 + ". [" + c.pantalla + " · " + c.vista + "] " + c.elemento + "\n   " + c.texto
            );
          })
          .join("\n");
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(
          function () {
            t.textContent = "¡Copiado!";
          },
          function () {
            prompt("Copiá este texto:", txt);
          },
        );
      }
    };
  }

  fab.addEventListener("click", function () {
    on = !on;
    if (!on) {
      if (hover) hover.classList.remove("cm-hover");
      closeBox();
    }
    label();
    mark();
  });
  // Con un toque largo en el botón se abre la lista (o con el segundo botón)
  var lb = document.createElement("button");
  lb.id = "cm-fab";
  lb.style.cssText = "left:auto;right:12px;background:#444";
  lb.textContent = "📋 Ver comentarios";
  lb.addEventListener("click", lista);
  root.appendChild(lb);
  lb.id = "cm-fab2";
  lb.style.cssText =
    "position:fixed;right:12px;bottom:12px;z-index:2147483000;background:#444;color:#fff;border:0;border-radius:24px;padding:12px 18px;font-size:14px;cursor:pointer";

  document.addEventListener(
    "mouseover",
    function (e) {
      if (!on || root.contains(e.target)) return;
      if (hover) hover.classList.remove("cm-hover");
      hover = e.target;
      hover.classList.add("cm-hover");
    },
    true,
  );
  document.addEventListener(
    "click",
    function (e) {
      if (!on || root.contains(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (hover) hover.classList.remove("cm-hover");
      ask(e.target);
    },
    true,
  );
  new MutationObserver(function () {
    mark();
  }).observe(document.body, { childList: true, subtree: true });
  label();
  mark();
})();
