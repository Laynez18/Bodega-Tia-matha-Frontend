// Inyectar variables de entorno ANTES de cargar el sidebar
// Esto permite que config.js lea API_BASE y CODIGO_API
(function() {
  const apiBase = "{{API_BASE}}";
  const codigoApi = "{{CODIGO_API}}";
  if (!apiBase.includes("{{")) {
    window.__ENV__ = window.__ENV__ || {
      API_BASE: apiBase,
      CODIGO_API: codigoApi.includes("{{") ? "" : codigoApi
    };
  }
  
  // Validación temprana: detectar placeholders sin reemplazar
  if (!window.__ENV__?.API_BASE && !["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    console.error("[CONFIG] ERROR en inject-sidebar: API_BASE no configurado.");
  }
})();

import { aplicarNombreUsuario, obtenerSesion } from './sesion-compartida.js';

(async function() {
  try {
    var contenedor = document.getElementById('sidebar-contenedor');
    if (!contenedor) {
      console.error('No se encontró #sidebar-contenedor');
      return;
    }

    // Ancho fijo para evitar colapso y desplazamiento a la derecha
    contenedor.style.width = '250px';
    contenedor.style.minWidth = '250px';
    contenedor.style.flexShrink = '0';

    var res = await fetch('/assets/sidebar.html');
    if (!res.ok) throw new Error('No se pudo cargar sidebar.html');
    var html = await res.text();
    contenedor.innerHTML = html;

    var STORAGE_KEY = 'mmAccordionEstado';
    var SCROLL_KEY = 'mmSidebarScroll';

    function guardarEstado(clave, abierto) {
      var estado = {};
      try { estado = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch(e) {}
      estado[clave] = abierto ? 'open' : 'closed';
      localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
    }

    function toggleIcon(btn) {
      var icon = btn.querySelector('.bi-chevron-down, .bi-chevron-up');
      if (!icon) return;
      if (btn.classList.contains('collapsed')) {
        icon.classList.remove('bi-chevron-down');
        icon.classList.add('bi-chevron-up');
      } else {
        icon.classList.remove('bi-chevron-up');
        icon.classList.add('bi-chevron-down');
      }
    }

    function initAcordeon() {
      document.querySelectorAll('#accordionProcesos .accordion-button').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var target = this.getAttribute('data-bs-target');
          if (!target) return;
          var clave = target.replace('#', '');
          var abierto = !this.classList.contains('collapsed');
          guardarEstado(clave, abierto);
          toggleIcon(this);
        });
      });
    }

    function restaurarAcordeon() {
      var estado = {};
      try { estado = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch(e) {}
      document.querySelectorAll('#accordionProcesos .accordion-button').forEach(function(btn) {
        var target = btn.getAttribute('data-bs-target');
        if (!target) return;
        var clave = target.replace('#', '');
        var colapsable = document.querySelector(target);
        if (!colapsable) return;
        var icon = btn.querySelector('.bi-chevron-down, .bi-chevron-up');

        if (estado[clave] === 'open') {
          btn.classList.remove('collapsed');
          btn.setAttribute('aria-expanded', 'true');
          colapsable.classList.remove('collapse');
          colapsable.classList.add('show');
          if (icon) {
            icon.classList.remove('bi-chevron-down');
            icon.classList.add('bi-chevron-up');
          }
        } else {
          btn.classList.add('collapsed');
          btn.setAttribute('aria-expanded', 'false');
          colapsable.classList.remove('show');
          colapsable.classList.add('collapse');
          if (icon) {
            icon.classList.remove('bi-chevron-up');
            icon.classList.add('bi-chevron-down');
          }
        }
      });
    }

    // Marcar link activo según la URL actual (solo el que coincide exactamente, incluida la pestaña)
    var rutaActual = window.location.pathname + window.location.search + window.location.hash;
    contenedor.querySelectorAll('.nav-link').forEach(function(link) {
      var href = link.getAttribute('href');
      if (!href) return;
      if (href === rutaActual) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });

    initAcordeon();
    restaurarAcordeon();

    // Filtrar menús por permisos del usuario (reutilizar sesión si ya existe)
    try {
      const datos = await obtenerSesion();
      aplicarNombreUsuario(datos);
      const permisos = new Set(datos.permisos || []);
      filtrarMenusPorPermisos(contenedor, permisos);
    } catch (e) {}

    // Restaurar scroll guardado
    var scrollGuardado = sessionStorage.getItem(SCROLL_KEY);
    if (scrollGuardado !== null) {
      var aside = document.querySelector('aside');
      if (aside) aside.scrollTop = parseInt(scrollGuardado, 10);
      sessionStorage.removeItem(SCROLL_KEY);
    }

    // Guardar scroll al cambiar de página (recarga completa)
    window.addEventListener('beforeunload', function() {
      var a = document.querySelector('aside');
      if (a) sessionStorage.setItem(SCROLL_KEY, a.scrollTop);
    });

    function filtrarMenusPorPermisos(contenedor, permisos) {
      contenedor.querySelectorAll('[data-permiso]').forEach(function(item) {
        var permiso = item.getAttribute('data-permiso');
        var tiene = permisos.has(permiso) || permisos.has('*');
        if (!tiene) {
          item.style.display = 'none';
        }
      });

      // Ocultar accordion items que no tengan hijos visibles
      contenedor.querySelectorAll('.accordion-item').forEach(function(acc) {
        var visibles = acc.querySelectorAll('.nav-item:not([style*="display: none"])');
        if (visibles.length === 0) {
          acc.style.display = 'none';
        }
      });
    }

  } catch (e) {
    console.error('Error inyectando sidebar:', e);
  }
})();
