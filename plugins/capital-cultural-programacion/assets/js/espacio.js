/*
 * Bloque "Visitá…" de [cc_espacio_visita]: mapa de OpenFreeMap con MapLibre, cargado recién cuando se acerca a la pantalla,
 * y enlaces "Ver en mapa" y "Cómo llegar" que abren la app de mapas del celular. Copiado de las fichas de Museos y Salas.
 */
// "Ver en mapa" y "Cómo llegar" abren la app de mapas del celular: Apple Mapas en iPhone y iPad,
// la que la persona tenga elegida en Android. En la computadora quedan en Google Maps.
(function () {
  var ua = navigator.userAgent
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  var android = /Android/.test(ua)
  if (!ios && !android) return
  document.querySelectorAll('[data-ccp-ver], [data-ccp-llegar]').forEach(function (a) {
    var punto = a.dataset.lat + ',' + a.dataset.lng
    var llegar = a.hasAttribute('data-ccp-llegar')
    if (ios) {
      a.href = llegar ? 'https://maps.apple.com/?daddr=' + punto : 'https://maps.apple.com/?ll=' + punto + '&q=' + encodeURIComponent(a.dataset.nombre)
    } else if (!llegar) {
      a.href = 'geo:' + punto + '?q=' + punto + '(' + encodeURIComponent(a.dataset.nombre) + ')'
      a.removeAttribute('target') // Android abre geo: con el selector de apps; en una pestaña nueva queda en blanco.
    }
  })
})()

;(function () {
  var lienzo = document.querySelector('[data-ccp-mapa]')
  if (!lienzo || lienzo.dataset.ccpInit === '1') return
  lienzo.dataset.ccpInit = '1'

  var MAPLIBRE = {
    js: 'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.js',
    jsSri: 'sha384-5+cfbwT0iiub6VsQAdn6yz16nr6sDiQoHx6tm4O8OVYXHYOxcffFmCJBL0dgdvGp',
    css: 'https://unpkg.com/maplibre-gl@5.24.0/dist/maplibre-gl.css',
    cssSri: 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK'
  }
  var ESTILO = 'https://tiles.openfreemap.org/styles/positron'
  var P = {
    fondo: '#f4f4f3', manzana: '#ededeb', verde: '#e4ebe7', agua: '#cfe8f7',
    edificio: '#e2e2df', edificioBorde: '#d5d5d2', calle: '#ffffff', borde: '#d3d3d0',
    limite: 'rgba(0,39,81,.25)', texto: '#606060', textoAgua: '#3d7aa6', halo: '#ffffff'
  }
  var TEXTOS = {
    'AttributionControl.ToggleAttribution': 'Mostrar créditos del mapa',
    'NavigationControl.ZoomIn': 'Acercar',
    'NavigationControl.ZoomOut': 'Alejar',
    'CooperativeGesturesHandler.WindowsHelpText': 'Usá Ctrl + la rueda del mouse para acercar el mapa',
    'CooperativeGesturesHandler.MacHelpText': 'Usá ⌘ + la rueda del mouse para acercar el mapa',
    'CooperativeGesturesHandler.MobileHelpText': 'Usá dos dedos para mover el mapa'
  }

  // Comparte la carga con el mapa de Patrimonio si los dos están en la misma página.
  function cargarMapLibre () {
    if (window.maplibregl) return Promise.resolve(window.maplibregl)
    if (window.PP_MAPLIBRE) return window.PP_MAPLIBRE
    var hoja = document.createElement('link')
    hoja.rel = 'stylesheet'; hoja.href = MAPLIBRE.css; hoja.integrity = MAPLIBRE.cssSri; hoja.crossOrigin = 'anonymous'
    document.head.appendChild(hoja)
    var carga = window.PP_MAPLIBRE = new Promise(function (ok, mal) {
      var s = document.createElement('script')
      s.src = MAPLIBRE.js; s.integrity = MAPLIBRE.jsSri; s.crossOrigin = 'anonymous'; s.async = true
      s.onload = function () { window.maplibregl ? ok(window.maplibregl) : mal(new Error('MapLibre no quedó disponible')) }
      s.onerror = function () { mal(new Error('No se pudo cargar MapLibre')) }
      document.head.appendChild(s)
    })
    carga.catch(function () { window.PP_MAPLIBRE = null })
    return carga
  }

  function tematizar (estilo) {
    estilo.layers = estilo.layers.filter(function (l) { return l.type !== 'raster' && l.type !== 'hillshade' && !/shield/.test(l.id) })
    estilo.layers.forEach(function (l) {
      var id = l.id, p = l.paint = l.paint || {}
      if (l.type === 'background') p['background-color'] = P.fondo
      else if (l.type === 'fill') {
        p['fill-color'] = /water/.test(id) ? P.agua : /building/.test(id) ? P.edificio
          : /park|wood|grass|landcover/.test(id) ? P.verde : /pier|aeroway/.test(id) ? P.fondo : P.manzana
        if (/building/.test(id)) p['fill-outline-color'] = P.edificioBorde
      } else if (l.type === 'line') {
        p['line-color'] = /water/.test(id) ? P.agua : /boundary/.test(id) ? P.limite
          : /casing/.test(id) ? P.borde : /dashline|pier/.test(id) ? P.fondo : P.calle
      } else if (l.type === 'symbol') {
        var agua = /water/.test(id)
        p['text-color'] = agua ? P.textoAgua : P.texto
        p['text-halo-color'] = agua ? P.agua : P.halo
        p['text-halo-width'] = 1.2
        p['text-halo-blur'] = 0
      }
    })
    return estilo
  }

  function montar () {
    var punto = [parseFloat(lienzo.dataset.lng), parseFloat(lienzo.dataset.lat)]
    var estilo = fetch(ESTILO).then(function (r) { if (!r.ok) throw new Error('Estilo HTTP ' + r.status); return r.json() }).then(tematizar)
    Promise.all([cargarMapLibre(), estilo]).then(function (r) {
      var ml = r[0]
      var mapa = new ml.Map({
        container: lienzo, style: r[1], center: punto, zoom: 16,
        cooperativeGestures: true, dragRotate: false, pitchWithRotate: false, touchPitch: false,
        attributionControl: { compact: true }, locale: TEXTOS
      })
      mapa.touchZoomRotate.disableRotation()
      mapa.keyboard.disableRotation()
      mapa.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right')
      var marca = document.createElement('span')
      marca.className = 'ccp-punto'
      marca.setAttribute('role', 'img')
      marca.setAttribute('aria-label', lienzo.dataset.nombre)
      new ml.Marker({ element: marca, anchor: 'center' }).setLngLat(punto).addTo(mapa)
      mapa.once('idle', function () {
        var c = lienzo.querySelector('.maplibregl-ctrl-attrib.maplibregl-compact')
        if (c) c.classList.remove('maplibregl-compact-show')
      })
    }).catch(function (err) {
      lienzo.innerHTML = '<p class="ccp-mapa__aviso">No pudimos cargar el mapa. Usá el enlace "Ver en mapa" de abajo.</p>'
      if (window.console) console.error('[Programación · espacio]', err)
    })
  }

  if (!('IntersectionObserver' in window)) return montar()
  var vigia = new IntersectionObserver(function (e) {
    if (!e.some(function (x) { return x.isIntersecting })) return
    vigia.disconnect()
    montar()
  }, { rootMargin: '300px 0px' })
  vigia.observe(lienzo)
})()
