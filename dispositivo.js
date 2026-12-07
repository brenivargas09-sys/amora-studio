/* ============================================================================
   AMORA STUDIO — Integración de funcionalidades del dispositivo
   ----------------------------------------------------------------------------
   Módulo independiente de la PWA que usa las capacidades del dispositivo:
     - Geolocalización (GPS)
     - Cámara (fotografía)
     - Notificaciones del sistema
     - Vibración
     - Compartir nativo / portapapeles
     - Estado del dispositivo (conexión, red, batería, pantalla)
   Todas las funciones piden permiso al usuario y degradan con un aviso claro
   cuando el dispositivo o el navegador no las soportan.
   ============================================================================ */
(function () {
  'use strict';

  var seccion = document.getElementById('dispositivo');
  if (!seccion) return;

  function $(id) { return document.getElementById(id); }

  function pintarBadge(el, texto, tipo) {
    if (!el) return;
    el.textContent = texto;
    el.classList.remove('disp-badge--ok', 'disp-badge--no', 'disp-badge--aviso');
    if (tipo) el.classList.add('disp-badge--' + tipo);
  }

  function pintarSalida(el, texto) {
    if (!el) return;
    el.textContent = texto || '';
    el.hidden = !texto;
  }

  /* ============================ UBICACIÓN GPS ============================ */
  (function ubicacion() {
    var boton = $('dispUbiBoton');
    var badge = $('dispUbiBadge');
    var salida = $('dispUbiSalida');
    var enlaceMapa = $('dispUbiMapa');
    var soportado = 'geolocation' in navigator;

    pintarBadge(badge, soportado ? 'Disponible' : 'No soportado', soportado ? 'ok' : 'no');
    if (!soportado && boton) {
      boton.disabled = true;
      boton.textContent = 'No disponible';
    }
    if (!boton) return;

    boton.addEventListener('click', function () {
      if (!soportado) return;
      pintarBadge(badge, 'Solicitando permiso…', 'aviso');
      pintarSalida(salida, '');

      navigator.geolocation.getCurrentPosition(
        function (posicion) {
          var c = posicion.coords;
          pintarBadge(badge, 'Ubicación obtenida', 'ok');
          pintarSalida(salida,
            'Latitud:   ' + c.latitude.toFixed(6) + '\n' +
            'Longitud:  ' + c.longitude.toFixed(6) + '\n' +
            'Precisión: ±' + Math.round(c.accuracy) + ' m'
          );
          if (enlaceMapa) {
            enlaceMapa.href = 'https://www.google.com/maps?q=' + c.latitude + ',' + c.longitude;
            enlaceMapa.hidden = false;
          }
        },
        function (error) {
          var mensaje =
            error.code === 1 ? 'Permiso de ubicación denegado.' :
            error.code === 2 ? 'Ubicación no disponible en este momento.' :
            error.code === 3 ? 'Se agotó el tiempo de espera.' :
            'No se pudo obtener la ubicación.';
          pintarBadge(badge, 'Sin acceso', 'no');
          pintarSalida(salida, mensaje);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
      );
    });
  })();

  /* ================================ CÁMARA ============================== */
  var camara = (function () {
    var abrir = $('dispCamAbrir');
    var foto = $('dispCamFoto');
    var descargar = $('dispCamDescargar');
    var cerrar = $('dispCamCerrar');
    var video = $('dispCamaraVideo');
    var imagen = $('dispCamaraImagen');
    var caja = $('dispCamara');
    var badge = $('dispCamBadge');
    var salida = $('dispCamSalida');
    var stream = null;
    var fotoURL = '';
    var soportado = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

    pintarBadge(badge, soportado ? 'Disponible' : 'No soportado', soportado ? 'ok' : 'no');
    if (!soportado && abrir) {
      abrir.disabled = true;
      abrir.textContent = 'No disponible';
    }

    function detener() {
      if (stream) {
        stream.getTracks().forEach(function (pista) { pista.stop(); });
        stream = null;
      }
      if (video) video.srcObject = null;
      if (caja) caja.classList.remove('activa', 'disp-camara--foto');
      if (foto) foto.hidden = true;
      if (cerrar) cerrar.hidden = true;
      if (abrir) abrir.hidden = false;
      pintarBadge(badge, soportado ? 'Disponible' : 'No soportado', soportado ? 'ok' : 'no');
    }

    if (abrir) {
      abrir.addEventListener('click', async function () {
        if (!soportado) return;
        pintarBadge(badge, 'Solicitando permiso…', 'aviso');
        pintarSalida(salida, '');
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 960 } },
            audio: false
          });
          video.srcObject = stream;
          caja.classList.add('activa');
          caja.classList.remove('disp-camara--foto');
          abrir.hidden = true;
          foto.hidden = false;
          cerrar.hidden = false;
          descargar.hidden = true;
          pintarBadge(badge, 'Cámara activa', 'ok');
        } catch (error) {
          var mensaje =
            error && error.name === 'NotAllowedError' ? 'Permiso de cámara denegado.' :
            error && error.name === 'NotFoundError' ? 'No se encontró una cámara en el dispositivo.' :
            error && error.name === 'NotReadableError' ? 'La cámara está en uso por otra aplicación.' :
            'No se pudo abrir la cámara.';
          pintarBadge(badge, 'Sin acceso', 'no');
          pintarSalida(salida, mensaje);
        }
      });
    }

    if (foto) {
      foto.addEventListener('click', function () {
        if (!stream) return;
        var ancho = video.videoWidth || 1280;
        var alto = video.videoHeight || 960;
        var lienzo = document.createElement('canvas');
        lienzo.width = ancho;
        lienzo.height = alto;
        lienzo.getContext('2d').drawImage(video, 0, 0, ancho, alto);
        fotoURL = lienzo.toDataURL('image/jpeg', 0.9);
        imagen.src = fotoURL;
        caja.classList.add('disp-camara--foto');
        foto.hidden = true;
        descargar.hidden = false;
        pintarBadge(badge, 'Foto capturada', 'ok');
      });
    }

    if (descargar) {
      descargar.addEventListener('click', function () {
        if (!fotoURL) return;
        var enlace = document.createElement('a');
        enlace.href = fotoURL;
        enlace.download = 'amora-foto-' + Date.now() + '.jpg';
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();
      });
    }

    if (cerrar) cerrar.addEventListener('click', detener);

    window.addEventListener('pagehide', detener);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && stream) detener();
    });

    return { detener: detener };
  })();

  /* ============================ NOTIFICACIONES ========================== */
  (function notificaciones() {
    var activar = $('dispNotiBoton');
    var probar = $('dispNotiProbar');
    var reintentar = $('dispNotiReintentar');
    var ayuda = $('dispNotiAyuda');
    var salida = $('dispNotiSalida');
    var badge = $('dispNotiBadge');
    var soportado = 'Notification' in window;

    function mostrarAyuda(visible) {
      if (ayuda) ayuda.hidden = !visible;
      if (reintentar) reintentar.hidden = !visible;
    }

    function estado() {
      if (!soportado) {
        pintarBadge(badge, 'No soportado', 'no');
        if (activar) { activar.disabled = true; activar.textContent = 'No disponible'; }
        if (probar) probar.hidden = true;
        mostrarAyuda(false);
        return;
      }
      if (!window.isSecureContext) {
        pintarBadge(badge, 'Requiere HTTPS', 'no');
        if (activar) { activar.disabled = true; activar.textContent = 'Requiere HTTPS o localhost'; }
        if (probar) probar.hidden = true;
        mostrarAyuda(false);
        return;
      }
      var permiso = Notification.permission;
      if (permiso === 'granted') {
        pintarBadge(badge, 'Activadas', 'ok');
        if (activar) activar.hidden = true;
        if (probar) probar.hidden = false;
        mostrarAyuda(false);
      } else if (permiso === 'denied') {
        pintarBadge(badge, 'Bloqueadas', 'no');
        if (activar) { activar.hidden = false; activar.disabled = false; activar.textContent = 'Cómo desbloquear'; }
        if (probar) probar.hidden = true;
        mostrarAyuda(true);
      } else {
        pintarBadge(badge, 'Sin permiso', 'aviso');
        if (activar) { activar.hidden = false; activar.disabled = false; activar.textContent = 'Activar notificaciones'; }
        if (probar) probar.hidden = true;
        mostrarAyuda(false);
      }
    }

    function enviar() {
      var titulo = 'AMORA STUDIO';
      var opciones = {
        body: 'Notificación de prueba enviada desde la aplicación web progresiva.',
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
        tag: 'amora-prueba'
      };

      function confirmar() {
        pintarBadge(badge, 'Prueba enviada', 'ok');
        pintarSalida(salida, 'Notificación enviada. Si no aparece, revisa el centro de notificaciones de Windows o el Asistente de concentración.');
      }

      function fallar(error) {
        pintarBadge(badge, 'No se pudo enviar', 'no');
        pintarSalida(salida, 'El navegador no pudo mostrar la notificación' + (error && error.message ? ': ' + error.message : '.'));
      }

      if ('serviceWorker' in navigator && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready
          .then(function (registro) {
            if (registro && registro.showNotification) return registro.showNotification(titulo, opciones);
            new Notification(titulo, opciones);
          })
          .then(confirmar)
          .catch(fallar);
      } else {
        try {
          new Notification(titulo, opciones);
          confirmar();
        } catch (error) {
          fallar(error);
        }
      }
    }

    if (activar) {
      activar.addEventListener('click', function () {
        if (!soportado) return;
        if (Notification.permission === 'denied') {
          mostrarAyuda(true);
          pintarSalida(salida, 'El navegador guardó un bloqueo para ' + location.origin + '. Cambia el permiso con los pasos de abajo y recarga la página.');
          return;
        }
        pintarBadge(badge, 'Solicitando permiso…', 'aviso');
        pintarSalida(salida, '');
        try {
          var solicitud = Notification.requestPermission(estado);
          if (solicitud && typeof solicitud.then === 'function') {
            solicitud.then(estado).catch(function (error) {
              pintarBadge(badge, 'Sin permiso', 'no');
              pintarSalida(salida, 'No se pudo pedir el permiso: ' + (error && error.message ? error.message : 'error desconocido'));
            });
          }
        } catch (error) {
          pintarBadge(badge, 'Sin permiso', 'no');
          pintarSalida(salida, 'No se pudo pedir el permiso: ' + (error && error.message ? error.message : 'error desconocido'));
        }
      });
    }
    if (probar) probar.addEventListener('click', enviar);
    if (reintentar) reintentar.addEventListener('click', function () { location.reload(); });

    estado();
  })();

  /* =============================== VIBRACIÓN ============================ */
  (function vibracion() {
    var boton = $('dispVibraBoton');
    var badge = $('dispVibraBadge');
    var soportado = typeof navigator.vibrate === 'function';

    pintarBadge(badge, soportado ? 'Disponible' : 'No soportado', soportado ? 'ok' : 'no');
    if (!soportado && boton) { boton.disabled = true; boton.textContent = 'No disponible'; }
    if (!boton) return;

    boton.addEventListener('click', function () {
      if (!soportado) return;
      var activo = navigator.vibrate([200, 120, 200, 120, 400]);
      pintarBadge(badge, activo ? 'Vibrando…' : 'No permitido', activo ? 'ok' : 'no');
      window.setTimeout(function () {
        pintarBadge(badge, soportado ? 'Disponible' : 'No soportado', soportado ? 'ok' : 'no');
      }, 1200);
    });
  })();

  /* =============================== COMPARTIR ============================ */
  (function compartir() {
    var boton = $('dispCompartirBoton');
    var badge = $('dispCompartirBadge');
    var salida = $('dispCompartirSalida');
    var soportado = typeof navigator.share === 'function';
    var datos = {
      title: 'AMORA STUDIO',
      text: 'Bodas, diseño y experiencias memorables. Momentos únicos, recuerdos eternos.',
      url: window.location.href.split('#')[0]
    };

    pintarBadge(badge, soportado ? 'Nativo' : 'Copia enlace', soportado ? 'ok' : 'aviso');
    if (!boton) return;

    boton.addEventListener('click', async function () {
      pintarSalida(salida, '');
      if (soportado) {
        try {
          await navigator.share(datos);
          pintarBadge(badge, 'Compartido', 'ok');
        } catch (error) {
          if (error && error.name === 'AbortError') pintarBadge(badge, 'Cancelado', 'aviso');
          else { pintarBadge(badge, 'No se pudo', 'no'); pintarSalida(salida, 'El dispositivo no completó la acción.'); }
        }
        return;
      }
      try {
        await navigator.clipboard.writeText(datos.url);
        pintarBadge(badge, 'Enlace copiado', 'ok');
        pintarSalida(salida, 'Enlace copiado al portapapeles.');
      } catch (error) {
        pintarSalida(salida, 'Copia este enlace: ' + datos.url);
      }
    });
  })();

  /* ========================= ESTADO DEL DISPOSITIVO ===================== */
  (function estadoDispositivo() {
    var conexion = $('dispConexion');
    var red = $('dispRed');
    var bateria = $('dispBateria');
    var pantalla = $('dispPantalla');
    var plataforma = $('dispPlataforma');
    var badge = $('dispEstadoBadge');

    function actualizarConexion() {
      var enLinea = navigator.onLine;
      if (conexion) conexion.textContent = enLinea ? 'En línea' : 'Sin conexión';
      pintarBadge(badge, enLinea ? 'En línea' : 'Sin conexión', enLinea ? 'ok' : 'no');
    }
    window.addEventListener('online', actualizarConexion);
    window.addEventListener('offline', actualizarConexion);
    actualizarConexion();

    var info = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    function actualizarRed() {
      if (!red) return;
      if (!info) { red.textContent = 'No disponible'; return; }
      var tipo = info.effectiveType || info.type || 'desconocida';
      red.textContent = info.downlink ? tipo + ' · ' + info.downlink + ' Mbps' : tipo;
    }
    actualizarRed();
    if (info && info.addEventListener) info.addEventListener('change', actualizarRed);

    if (pantalla) pantalla.textContent = screen.width + ' × ' + screen.height + ' px';
    if (plataforma) plataforma.textContent = navigator.platform || 'Desconocida';

    if (navigator.getBattery) {
      navigator.getBattery().then(function (b) {
        function pintar() {
          var pct = Math.round(b.level * 100);
          if (bateria) bateria.textContent = pct + '%' + (b.charging ? ' · cargando' : '');
        }
        pintar();
        b.addEventListener('levelchange', pintar);
        b.addEventListener('chargingchange', pintar);
      }).catch(function () { if (bateria) bateria.textContent = 'No disponible'; });
    } else if (bateria) {
      bateria.textContent = 'No disponible';
    }
  })();
})();
