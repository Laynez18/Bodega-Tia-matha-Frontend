(function () {
  if (window.mmNavegacionRegistrada) return;
  window.mmNavegacionRegistrada = true;
  var iniciada = false;
  // Se añade inject-sidebar para que no se re-ejecute en cada navegación SPA
  var GLOBAL_SRC = /bootstrap|theme\.js|navegacion-persistente|inject-sidebar/;
  var EVENTO_CAMBIO = 'navegacion-persistente-cambio';

  function extraerDeHTML(htmlTexto) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(htmlTexto, 'text/html');
    var body = doc.body;
    return {
      title: doc.title,
      main: body.querySelector('main'),
      modales: Array.from(body.querySelectorAll('.modal')),
      scripts: Array.from(body.querySelectorAll('script'))
    };
  }

  // Carga un script (module o normal) y retorna Promise que resuelve cuando está listo
  function cargarScript(original, baseUrl) {
    return new Promise(function (resolve, reject) {
      if (original.src && GLOBAL_SRC.test(original.src)) {
        resolve();
        return;
      }
      var s = document.createElement('script');
      Array.from(original.attributes).forEach(function (attr) {
        s.setAttribute(attr.name, attr.value);
      });
      if (original.src) {
        s.src = resolverUrlRelativa(original.src, baseUrl);
      } else {
        s.text = original.textContent;
      }
      s.setAttribute('data-persistente', 'true');
      document.head.appendChild(s);

      // Manejo de carga y error
      s.onload = function () {
        // Para módulos, onload dispara cuando el módulo y sus dependencias cargaron
        // Pero la ejecución puede ser asíncrona; dar un tick para que se ejecute
        setTimeout(function () { resolve(); }, 0);
      };
      s.onerror = function (e) {
        s.remove();
        reject(new Error('Error cargando script: ' + (original.src || 'inline')));
      };
    });
  }

  function ejecutarScripts(scripts, baseUrl) {
    // Limpiar scripts persistentes previos ANTES de añadir nuevos
    document.querySelectorAll('script[data-persistente="true"]').forEach(function (s) { s.remove(); });

    // Cargar en secuencia para preservar orden de dependencias
    var promesas = scripts.map(function (original) {
      return cargarScript(original, baseUrl);
    });

    return Promise.all(promesas);
  }

  // Resuelve una URL relativa (./archivo.js, ../otro.js, /absoluta.js) contra una base URL
  function resolverUrlRelativa(href, base) {
    // Si ya es absoluta (empieza con /, http:, https:), devolverla tal cual
    if (/^\//.test(href) || /^[a-z]+:/i.test(href)) return href;
    // Normalizar base: quitar hash, query y archivo final
    var basePath = base.split('#')[0].split('?')[0];
    basePath = basePath.replace(/\/[^\/]*$/, '/'); // subir al directorio
    // Resolver ./, ../
    var url = new URL(href, basePath);
    return url.pathname + url.search + url.hash;
  }

  function obtenerUrlBase(url) {
    return url.split('#')[0].split('?')[0];
  }

  function obtenerAncla(url) {
    var partes = url.split('#');
    return partes.length > 1 ? '#' + partes[1] : '';
  }

  // Normaliza URL para comparación: quita hash, trailing slash, query
  function normalizarUrl(u) {
    return (u || '').split('#')[0].split('?')[0].replace(/\/$/, '');
  }

  function actualizarActivo(url) {
    var urlNorm = normalizarUrl(url);
    document.querySelectorAll('aside .nav-link').forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href) return;
      var hrefNorm = normalizarUrl(href);
      // Coincidencia exacta normalizada O si el href es base de la URL actual (para hashes internos)
      var coincide = hrefNorm === urlNorm || (hrefNorm && urlNorm.startsWith(hrefNorm + '#'));
      link.classList.toggle('active', coincide);
      link.setAttribute('aria-current', coincide ? 'page' : null);
    });
  }

  function aplicarAncla(ancla) {
    if (!ancla) return;
    setTimeout(function () {
      var btn = document.querySelector('button[data-bs-target="' + ancla + '"], a[data-bs-target="' + ancla + '"]');
      if (btn) {
        btn.click();
      }
      var el = document.querySelector(ancla);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }

  // Indicador de carga simple
  function mostrarCargando(mostrar) {
    var loader = document.getElementById('spa-loader');
    if (mostrar) {
      if (!loader) {
        loader = document.createElement('div');
        loader.id = 'spa-loader';
        loader.style.cssText = 'position:fixed;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#B71C1C,#EF5350);z-index:9999;animation:spa-pulse 1s infinite';
        var style = document.createElement('style');
        style.textContent = '@keyframes spa-pulse{0%{opacity:0.5}50%{opacity:1}100%{opacity:0.5}}';
        document.head.appendChild(style);
        document.body.appendChild(loader);
      }
    } else if (loader) {
      loader.remove();
    }
  }

  function navegar(url) {
    if (window.frameElement?.hasAttribute('data-modulo-persistente')) {
      window.parent.navegacionPersistente.navegarA(new URL(url, location.href).href);
      return;
    }
    if (window.uiMarcoNavegacion) {
      window.dispatchEvent(new CustomEvent('navegacion-persistente-antes'));
      window.uiMarcoNavegacion.navegar(url);
      return;
    }
    if (document.getElementById('scripts-protegidos')) {
      window.dispatchEvent(new CustomEvent('navegacion-persistente-antes'));
      window.location.assign(url);
      return;
    }
    var urlBase = obtenerUrlBase(url);
    if (!/\.html$/i.test(urlBase)) return;

    // Guardar scroll del sidebar antes de navegar
    var asideActual = document.querySelector('aside');
    if (asideActual) {
      sessionStorage.setItem('mmSidebarScroll', asideActual.scrollTop);
    }

    // Mismo archivo, solo cambió el hash (ej: pestañas dentro de reportes.html)
    if (urlBase === window.location.pathname + window.location.search) {
      var ancla = obtenerAncla(url);
      var anclaActual = obtenerAncla(window.location.href);
      if (ancla && ancla !== anclaActual) {
        window.location.hash = ancla;
      }
      // Actualizar activo también para cambios de hash
      actualizarActivo(url);
      return;
    }

    mostrarCargando(true);

    fetch(urlBase, { headers: { 'X-Requested-With': 'fetch' }, cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('No se pudo cargar ' + url + ' (' + res.status + ')');
        return res.text();
      })
      .then(function (html) {
        var extraido = extraerDeHTML(html);

        window.dispatchEvent(new CustomEvent('navegacion-persistente-antes'));
        // Solo reemplazar el <main>. El sidebar (<aside>) nunca se toca.
        var mainActual = document.querySelector('main');
        if (mainActual) {
          mainActual.remove();
        }

        var contenedorPagina = document.querySelector('.d-flex') || document.body;
        if (extraido.main) {
          var aside = contenedorPagina.querySelector('aside');
          if (aside && aside.parentNode === contenedorPagina) {
            aside.parentNode.insertBefore(extraido.main, aside.nextSibling);
          } else {
            contenedorPagina.appendChild(extraido.main);
          }
        }

        // Reemplazar modales
        document.body.querySelectorAll('.modal:not([data-ui-persistente])').forEach(function (m) { m.remove(); });
        extraido.modales.forEach(function (m) { document.body.appendChild(m); });

        // Ejecutar scripts de la página destino (menos los globales) - RETORNA PROMESA
        return ejecutarScripts(extraido.scripts, urlBase).then(function () {
          // Restaurar scroll del sidebar
          var scrollGuardado = sessionStorage.getItem('mmSidebarScroll');
          if (scrollGuardado !== null) {
            var aside2 = document.querySelector('aside');
            if (aside2) {
              aside2.scrollTop = parseInt(scrollGuardado, 10);
            }
            sessionStorage.removeItem('mmSidebarScroll');
          }

          if (extraido.title) document.title = extraido.title;
          actualizarActivo(url);
          aplicarAncla(obtenerAncla(url));
          history.pushState(null, '', url);

          window.dispatchEvent(new CustomEvent(EVENTO_CAMBIO, { detail: { url: url } }));
        });
      })
      .catch(function (err) {
        console.error('[SPA] Error navegando a ' + url + ':', err);
        mostrarCargando(false);
        // Fallback a navegación completa
        window.location.href = url;
      })
      .finally(function () {
        mostrarCargando(false);
      });
  }

  function inicializar() {
    if (iniciada) return;
    iniciada = true;
    actualizarActivo(window.location.pathname + window.location.search + window.location.hash);
    if (!document.getElementById('scripts-protegidos')) aplicarAncla(window.location.hash);

    document.body.addEventListener('click', function (e) {
      var enlace = e.target.closest('aside a[href], #menuMovil a[href]');
      if (!enlace) return;
      var href = enlace.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http')) return;
      if (enlace.getAttribute('data-bs-toggle') || enlace.getAttribute('data-bs-target')) return;
      if (enlace.getAttribute('data-bs-dismiss')) return;
      e.preventDefault();
      var menu = document.getElementById('menuMovil');
      if (menu && window.bootstrap?.Offcanvas) window.bootstrap.Offcanvas.getInstance(menu)?.hide();
      navegar(href);
    });

    window.addEventListener('popstate', function () {
      if (document.getElementById('scripts-protegidos')) return;
      navegar(window.location.pathname + window.location.search + window.location.hash);
    });
  }

  if (document.getElementById('scripts-protegidos') && !document.documentElement.hasAttribute('data-ui-scripts-listos')) {
    document.addEventListener('ui-estructura-lista', inicializar, { once: true });
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializar, { once: true });
  } else {
    inicializar();
  }

  window.navegacionPersistente = { navegarA: navegar, EVENTO_CAMBIO: EVENTO_CAMBIO };
  if (window.frameElement?.hasAttribute('data-modulo-persistente')) {
    var ultimaActividad = 0;
    ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'].forEach(function (evento) {
      window.addEventListener(evento, function () {
        if (Date.now() - ultimaActividad < 1000) return;
        ultimaActividad = Date.now();
        parent.postMessage({ tipo: 'ui-modulo-actividad' }, location.origin);
      }, { capture: true, passive: true });
    });
  }
})();
