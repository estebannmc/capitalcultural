(function () {
	'use strict';

	var activeModal = null;
	var activeDialog = null;
	var lastTrigger = null;
	var lastInputWasKeyboard = false;
	var focusableSelector = [
		'a[href]',
		'button:not([disabled])',
		'textarea:not([disabled])',
		'input:not([disabled])',
		'select:not([disabled])',
		'[tabindex]:not([tabindex="-1"])'
	].join(',');

	function getFocusableElements(container) {
		return Array.prototype.slice.call(container.querySelectorAll(focusableSelector)).filter(function (element) {
			return element.offsetParent !== null || element === document.activeElement;
		});
	}

	function openModal(modal, trigger) {
		if (!modal) {
			return;
		}

		if (activeModal) {
			closeModal(false);
		}

		activeModal = modal;
		activeDialog = modal.querySelector('.ccp-modal__dialog');
		lastTrigger = trigger;

		modal.hidden = false;
		document.body.classList.add('ccp-modal-open');

		if (activeDialog) {
			activeDialog.focus({ preventScroll: true });
		}
	}

	function closeModal(restoreFocus) {
		if (!activeModal) {
			return;
		}

		closeShareMenu();
		activeModal.hidden = true;
		document.body.classList.remove('ccp-modal-open');

		if (restoreFocus !== false && lastInputWasKeyboard && lastTrigger && typeof lastTrigger.focus === 'function') {
			lastTrigger.focus({ preventScroll: true });
		} else if (lastTrigger && typeof lastTrigger.blur === 'function') {
			lastTrigger.blur();
		}

		activeModal = null;
		activeDialog = null;
		lastTrigger = null;
	}

	function trapFocus(event) {
		if (!activeDialog || event.key !== 'Tab') {
			return;
		}

		var focusable = getFocusableElements(activeDialog);
		if (!focusable.length) {
			event.preventDefault();
			activeDialog.focus();
			return;
		}

		var first = focusable[0];
		var last = focusable[focusable.length - 1];

		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	}

	function getSliderParts(slider) {
		if (!slider) {
			return null;
		}

		var viewport = slider.querySelector('[data-ccp-slider-viewport]');
		var track = slider.querySelector('.ccp-slider__track');
		var slide = slider.querySelector('.ccp-slider__slide');
		if (!viewport || !track || !slide) {
			return null;
		}

		return {
			viewport: viewport,
			track: track,
			slide: slide
		};
	}

	function getSliderStep(parts) {
		var styles = window.getComputedStyle(parts.track);
		var gap = parseFloat(styles.columnGap || styles.gap || '20') || 20;

		return parts.slide.getBoundingClientRect().width + gap;
	}

	function scrollSlider(slider, direction) {
		var parts = getSliderParts(slider);
		if (!parts) {
			return;
		}

		var viewport = parts.viewport;
		var maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
		var target = viewport.scrollLeft + (direction * getSliderStep(parts));

		// Da la vuelta sólo cuando ya está en la punta. Antes volvía al
		// principio en cuanto el paso siguiente alcanzaba el final, así que
		// la última tarjeta nunca llegaba a verse con las flechas.
		if (direction > 0) {
			target = viewport.scrollLeft >= maxScroll - 2 ? 0 : Math.min(target, maxScroll);
		} else {
			target = viewport.scrollLeft <= 2 ? maxScroll : Math.max(target, 0);
		}

		viewport.scrollTo({
			left: target,
			behavior: 'smooth'
		});
	}

	function sliderPaginas(parts) {
		var ancho = parts.viewport.clientWidth;
		if (ancho <= 0) {
			return 1;
		}

		return Math.max(1, Math.ceil((parts.viewport.scrollWidth - 4) / ancho));
	}

	function sliderPaginaActual(parts) {
		var viewport = parts.viewport;
		var ancho = viewport.clientWidth;
		if (ancho <= 0) {
			return 0;
		}

		var ultima = sliderPaginas(parts) - 1;
		var maxScroll = Math.max(0, viewport.scrollWidth - ancho);

		// La última pantalla casi nunca es una pantalla entera, así que al
		// tope el redondeo se queda corto: ahí marca la última sí o sí.
		if (viewport.scrollLeft >= maxScroll - 2) {
			return ultima;
		}

		return Math.min(ultima, Math.round(viewport.scrollLeft / ancho));
	}

	function pintarPaginado(slider) {
		var caja = slider.querySelector('[data-ccp-slider-paginado]');
		var parts = getSliderParts(slider);
		if (!caja || !parts) {
			return;
		}

		var paginas = sliderPaginas(parts);
		var actual = sliderPaginaActual(parts);

		// Con una sola pantalla no hay nada que paginar.
		if (paginas < 2) {
			caja.innerHTML = '';
			caja.hidden = true;
			return;
		}

		caja.hidden = false;

		if (caja.children.length !== paginas) {
			var etiqueta = caja.getAttribute('data-ccp-paginado-etiqueta') || 'Ir a la página %d';
			var marcas = '';

			for (var i = 0; i < paginas; i++) {
				marcas += '<button class="ccp-slider__raya" type="button" role="tab"'
					+ ' data-ccp-slider-pagina="' + i + '"'
					+ ' aria-label="' + etiqueta.replace('%d', i + 1) + '"></button>';
			}

			caja.innerHTML = marcas;
		}

		Array.prototype.forEach.call(caja.children, function (raya, i) {
			var activa = i === actual;
			raya.setAttribute('aria-selected', activa ? 'true' : 'false');
			raya.tabIndex = activa ? 0 : -1;
		});
	}

	function irAPagina(slider, pagina) {
		var parts = getSliderParts(slider);
		if (!parts) {
			return;
		}

		var viewport = parts.viewport;
		var maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);

		viewport.scrollTo({
			left: Math.min(pagina * viewport.clientWidth, maxScroll),
			behavior: 'smooth'
		});
	}

	function moveSlider(button, direction) {
		scrollSlider(button.closest('[data-ccp-slider]'), direction);
	}

	function initPaginado(slider) {
		var parts = getSliderParts(slider);
		if (!parts) {
			return;
		}

		pintarPaginado(slider);

		parts.viewport.addEventListener('scroll', function () {
			window.clearTimeout(slider.ccpPaginadoTimer);
			slider.ccpPaginadoTimer = window.setTimeout(function () {
				pintarPaginado(slider);
			}, 80);
		});

		window.addEventListener('resize', function () {
			window.clearTimeout(slider.ccpResizeTimer);
			slider.ccpResizeTimer = window.setTimeout(function () {
				pintarPaginado(slider);
			}, 150);
		});
	}

	function initSlider(slider) {
		var parts = getSliderParts(slider);
		var shouldAutoplay = slider.getAttribute('data-ccp-autoplay') === '1';
		var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!parts || !shouldAutoplay || reducedMotion || slider.querySelectorAll('.ccp-slider__slide').length < 2) {
			return;
		}

		var interval = parseInt(slider.getAttribute('data-ccp-interval'), 10) || 4500;
		var pauseOnHover = slider.getAttribute('data-ccp-pause-hover') === '1';
		var timer = null;

		function stop() {
			if (timer) {
				window.clearInterval(timer);
				timer = null;
			}
		}

		function start() {
			if (timer) {
				return;
			}

			timer = window.setInterval(function () {
				if (document.hidden || activeModal) {
					return;
				}

				scrollSlider(slider, 1);
			}, interval);
		}

		if (pauseOnHover) {
			slider.addEventListener('pointerenter', stop);
			slider.addEventListener('pointerleave', start);
			slider.addEventListener('focusin', stop);
			slider.addEventListener('focusout', start);
		}

		document.addEventListener('visibilitychange', function () {
			if (document.hidden) {
				stop();
			} else {
				start();
			}
		});

		start();
	}

	var STORY_W = 1080;
	var STORY_H = 1920;
	// Instagram tapa 250px arriba y abajo con su propia interfaz: ahí sólo
	// puede sangrar la foto o la trama, nunca el texto ni el logo.
	var STORY_SAFE = 250;
	var STORY_MARGEN = 90;
	var STORY_FOTO_MAX = 1180;
	var STORY_FOTO_MIN = 640;
	var STORY_FUNDIDO = 150;
	var STORY_PIE = 250;
	var AZUL = '#002751';
	var ROJO = '#E63312';
	var GRIS = '#8A9298';
	var FONDO_A = '#FAFAF9';
	var FONDO_B = '#E7E7E6';
	var FUENTE = '"Encode Sans", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

	function shareData(caja) {
		return {
			url: caja.getAttribute('data-ccp-share-url') || window.location.href,
			titulo: caja.getAttribute('data-ccp-share-titulo') || '',
			categoria: caja.getAttribute('data-ccp-share-categoria') || '',
			espacio: caja.getAttribute('data-ccp-share-espacio') || '',
			estado: caja.getAttribute('data-ccp-share-estado') || '',
			fecha: caja.getAttribute('data-ccp-share-fecha') || '',
			imagen: caja.getAttribute('data-ccp-share-imagen') || '',
			logo: caja.getAttribute('data-ccp-share-logo') || '',
			logoPropio: caja.getAttribute('data-ccp-share-logo-propio') === '1'
		};
	}

	function setLetterSpacing(ctx, value) {
		try {
			ctx.letterSpacing = value;
		} catch (error) {
			// Los navegadores sin soporte dibujan sin tracking, que es aceptable.
		}
	}

	function wrapLines(ctx, text, maxWidth, maxLines) {
		var words = String(text).split(/\s+/).filter(Boolean);
		var lines = [];
		var current = '';
		var i;

		for (i = 0; i < words.length; i++) {
			var candidate = current ? current + ' ' + words[i] : words[i];

			if (current && ctx.measureText(candidate).width > maxWidth) {
				lines.push(current);
				current = words[i];

				if (lines.length === maxLines) {
					break;
				}
			} else {
				current = candidate;
			}
		}

		if (lines.length < maxLines && current) {
			lines.push(current);
			current = '';
		}

		var sobra = current ? [current].concat(words.slice(i + 1)).join(' ') : '';

		if (sobra && lines.length) {
			var ultima = lines[lines.length - 1];
			while (ultima && ctx.measureText(ultima + '…').width > maxWidth) {
				ultima = ultima.slice(0, -1);
			}
			lines[lines.length - 1] = ultima + '…';
		}

		return lines;
	}

	function loadImage(src) {
		return new Promise(function (resolve, reject) {
			if (!src) {
				reject(new Error('sin imagen'));
				return;
			}

			var img = new Image();
			img.crossOrigin = 'anonymous';
			img.onload = function () {
				resolve(img);
			};
			img.onerror = function () {
				reject(new Error('no se pudo cargar la imagen'));
			};
			img.src = src;
		});
	}

	function drawCover(ctx, img, x, y, width, height) {
		var escala = Math.max(width / img.naturalWidth, height / img.naturalHeight);
		var w = img.naturalWidth * escala;
		var h = img.naturalHeight * escala;

		ctx.drawImage(img, x + (width - w) / 2, y + (height - h) / 2, w, h);
	}

	function drawFoto(ctx, img, alto) {
		// La foto se dibuja aparte y se le borra el borde inferior, así el
		// degradé es de la imagen sobre el fondo, igual que en el modal.
		var capa = document.createElement('canvas');
		capa.width = STORY_W;
		capa.height = alto;

		var capaCtx = capa.getContext('2d');
		drawCover(capaCtx, img, 0, 0, STORY_W, alto);

		var borrado = capaCtx.createLinearGradient(0, alto - STORY_FUNDIDO, 0, alto);
		borrado.addColorStop(0, 'rgba(0,0,0,0)');
		borrado.addColorStop(1, 'rgba(0,0,0,1)');
		capaCtx.globalCompositeOperation = 'destination-out';
		capaCtx.fillStyle = borrado;
		capaCtx.fillRect(0, alto - STORY_FUNDIDO, STORY_W, STORY_FUNDIDO);

		ctx.drawImage(capa, 0, 0);
	}

	// Alto del bloque de texto, para saber cuánta foto entra sin empujar
	// nada fuera de la zona segura.
	function medirTexto(ctx, datos, ancho) {
		var bloque = { alto: 0, titulo: [], espacio: [] };

		if (datos.categoria) {
			bloque.alto += 68;
		}

		ctx.font = '700 70px ' + FUENTE;
		bloque.titulo = wrapLines(ctx, datos.titulo, ancho, 3);
		bloque.alto += bloque.titulo.length * 84;

		if (datos.espacio) {
			ctx.font = '600 34px ' + FUENTE;
			bloque.espacio = wrapLines(ctx, datos.espacio, ancho, 2);
			bloque.alto += 14 + bloque.espacio.length * 46;
		}

		if (datos.estado || datos.fecha) {
			bloque.alto += 70;
		}

		return bloque;
	}

	// El bloque SF del lockup: paralelogramo a 15° con las dos esquinas
	// extremas opuestas redondeadas, como manda el sistema visual.
	function drawBloqueSF(ctx, derecha, base, alto) {
		ctx.font = '800 ' + Math.round(alto * 0.48) + 'px ' + FUENTE;

		var relleno = Math.round(alto * 0.32);
		var ancho = ctx.measureText('SF').width + relleno * 2;
		var inclina = alto * Math.tan(15 * Math.PI / 180);
		var radio = alto * 0.13;
		var izq = derecha - ancho - inclina;
		var arriba = base - alto;

		var supIzq = [izq + inclina, arriba];
		var supDer = [izq + inclina + ancho, arriba];
		var infDer = [izq + ancho, base];
		var infIzq = [izq, base];

		ctx.fillStyle = AZUL;
		ctx.beginPath();
		ctx.moveTo(supDer[0], supDer[1]);
		ctx.arcTo(supIzq[0], supIzq[1], infIzq[0], infIzq[1], radio);
		ctx.lineTo(infIzq[0], infIzq[1]);
		ctx.arcTo(infDer[0], infDer[1], supDer[0], supDer[1], radio);
		ctx.closePath();
		ctx.fill();

		ctx.fillStyle = '#FFFFFF';
		ctx.textAlign = 'center';
		ctx.fillText('SF', izq + inclina / 2 + ancho / 2, base - relleno * 0.62);
		ctx.textAlign = 'left';

		return izq;
	}

	function drawLogo(ctx, logo, base, conLeyenda) {
		var derecha = STORY_W - STORY_MARGEN;

		if (!logo) {
			drawBloqueSF(ctx, derecha, base, 150);
			return;
		}

		// Con el logo que trae el plugin va la leyenda debajo. Si cargaron
		// otro archivo en los ajustes se dibuja tal cual vino, sin agregarle
		// nada: ese archivo ya trae lo que la gestión quiso poner.
		var alto = conLeyenda ? 118 : 130;
		var ancho = conLeyenda ? 300 : 340;
		var escala = Math.min(ancho / logo.naturalWidth, alto / logo.naturalHeight);
		var w = logo.naturalWidth * escala;
		var h = logo.naturalHeight * escala;
		var pieLogo = conLeyenda ? base - 92 : base;

		ctx.drawImage(logo, derecha - w, pieLogo - h, w, h);

		if (!conLeyenda) {
			return;
		}

		ctx.textAlign = 'center';
		ctx.fillStyle = AZUL;
		ctx.font = '700 32px ' + FUENTE;
		ctx.fillText('Municipalidad', derecha - w / 2, base - 46);
		ctx.font = '400 32px ' + FUENTE;
		ctx.fillText('de Santa Fe', derecha - w / 2, base - 6);
		ctx.textAlign = 'left';
	}

	function drawStory(datos, img, logo) {
		var canvas = document.createElement('canvas');
		canvas.width = STORY_W;
		canvas.height = STORY_H;

		var ctx = canvas.getContext('2d');
		var fondo = ctx.createLinearGradient(0, 0, 0, STORY_H);
		fondo.addColorStop(0, FONDO_A);
		fondo.addColorStop(1, FONDO_B);
		ctx.fillStyle = fondo;
		ctx.fillRect(0, 0, STORY_W, STORY_H);

		var ancho = STORY_W - STORY_MARGEN * 2;
		var base = STORY_H - STORY_SAFE;
		var texto = medirTexto(ctx, datos, ancho);
		var fotoH = Math.max(
			STORY_FOTO_MIN,
			Math.min(STORY_FOTO_MAX, base - texto.alto - STORY_PIE - 140)
		);
		var i;

		if (img) {
			drawFoto(ctx, img, fotoH);
		}

		var y = (img ? fotoH : STORY_SAFE + 170) + 80;

		ctx.textBaseline = 'alphabetic';

		if (datos.categoria) {
			setLetterSpacing(ctx, '7px');
			ctx.font = '600 32px ' + FUENTE;
			ctx.fillStyle = GRIS;
			ctx.fillText(datos.categoria.toUpperCase(), STORY_MARGEN, y);
			setLetterSpacing(ctx, '0px');
			y += 68;
		}

		ctx.font = '700 70px ' + FUENTE;
		ctx.fillStyle = AZUL;
		for (i = 0; i < texto.titulo.length; i++) {
			ctx.fillText(texto.titulo[i], STORY_MARGEN, y);
			y += 84;
		}

		if (texto.espacio.length) {
			y += 14;
			ctx.font = '600 34px ' + FUENTE;
			ctx.fillStyle = GRIS;
			for (i = 0; i < texto.espacio.length; i++) {
				ctx.fillText(texto.espacio[i], STORY_MARGEN, y);
				y += 46;
			}
		}

		if (datos.estado || datos.fecha) {
			y += 34;
			ctx.font = '700 36px ' + FUENTE;
			ctx.fillStyle = AZUL;
			var anchoEstado = datos.estado ? ctx.measureText(datos.estado).width : 0;

			if (datos.estado) {
				ctx.fillText(datos.estado, STORY_MARGEN, y);
				ctx.fillStyle = ROJO;
				ctx.fillRect(STORY_MARGEN, y + 13, anchoEstado, 5);
			}

			if (datos.fecha) {
				ctx.font = '600 36px ' + FUENTE;
				ctx.fillStyle = AZUL;
				ctx.fillText(datos.fecha, STORY_MARGEN + (datos.estado ? anchoEstado + 26 : 0), y);
			}
		}

		drawLogo(ctx, logo, base, datos.logoPropio);

		return canvas;
	}

	function canvasToFile(canvas, nombre) {
		return new Promise(function (resolve, reject) {
			if (!canvas.toBlob || typeof File !== 'function') {
				reject(new Error('sin soporte de archivos'));
				return;
			}

			canvas.toBlob(function (blob) {
				if (!blob) {
					reject(new Error('no se pudo exportar'));
					return;
				}

				resolve(new File([blob], nombre, { type: 'image/jpeg' }));
			}, 'image/jpeg', 0.92);
		});
	}

	function slugify(text) {
		var slug = String(text)
			.toLowerCase()
			.normalize('NFD')
			.replace(/[̀-ͯ]/g, '')
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
			.slice(0, 60);

		return slug || 'propuesta';
	}

	function shareMenu(caja) {
		return caja.querySelector('[data-ccp-share-menu]');
	}

	function closeShareMenu(excepto) {
		Array.prototype.forEach.call(document.querySelectorAll('[data-ccp-share]'), function (caja) {
			if (caja === excepto) {
				return;
			}

			var menu = shareMenu(caja);
			var toggle = caja.querySelector('[data-ccp-share-toggle]');

			if (menu) {
				menu.hidden = true;
			}

			if (toggle) {
				toggle.setAttribute('aria-expanded', 'false');
			}
		});
	}

	function toggleShareMenu(toggle) {
		var caja = toggle.closest('[data-ccp-share]');
		var menu = shareMenu(caja);
		if (!menu) {
			return;
		}

		var abierto = !menu.hidden;
		closeShareMenu(caja);
		menu.hidden = abierto;
		toggle.setAttribute('aria-expanded', abierto ? 'false' : 'true');
	}

	function hayMenuAbierto() {
		return !!document.querySelector('[data-ccp-share-menu]:not([hidden])');
	}

	// El aviso va sobre la opcion usada: es donde esta mirando la persona.
	function flashShareLabel(boton, mensaje) {
		if (boton.hasAttribute('data-ccp-share-flash')) {
			return;
		}

		var original = boton.textContent;
		boton.setAttribute('data-ccp-share-flash', '1');
		boton.textContent = mensaje;

		window.setTimeout(function () {
			boton.textContent = original;
			boton.removeAttribute('data-ccp-share-flash');
		}, 2200);
	}

	function copyLink(caja, boton, datos) {
		var copiado = caja.getAttribute('data-ccp-share-copiado') || 'Enlace copiado';

		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(datos.url).then(function () {
				flashShareLabel(boton, copiado);
			}).catch(function () {
				window.prompt(copiado, datos.url);
			});
			return;
		}

		window.prompt(copiado, datos.url);
	}

	// En escritorio ningun navegador comparte archivos, asi que la imagen
	// se descarga: igual termina subiendose a la historia desde el telefono.
	function downloadFile(file, caja, boton) {
		var url = URL.createObjectURL(file);
		var enlace = document.createElement('a');

		enlace.href = url;
		enlace.download = file.name;
		document.body.appendChild(enlace);
		enlace.click();
		document.body.removeChild(enlace);
		window.setTimeout(function () {
			URL.revokeObjectURL(url);
		}, 4000);

		flashShareLabel(boton, caja.getAttribute('data-ccp-share-bajada') || 'Imagen descargada');
	}

	function shareImage(caja, boton) {
		if (caja.hasAttribute('data-ccp-share-busy')) {
			return;
		}

		var datos = shareData(caja);
		caja.setAttribute('data-ccp-share-busy', '1');

		Promise.all([
			loadImage(datos.imagen).catch(function () {
				return null;
			}),
			loadImage(datos.logo).catch(function () {
				return null;
			})
		]).then(function (imagenes) {
			return canvasToFile(
				drawStory(datos, imagenes[0], imagenes[1]),
				slugify(datos.titulo) + '.jpg'
			);
		}).then(function (file) {
			var puedeCompartir = navigator.share && navigator.canShare && navigator.canShare({ files: [file] });

			if (!puedeCompartir) {
				downloadFile(file, caja, boton);
				return null;
			}

			return navigator.share({
				files: [file],
				title: datos.titulo,
				text: datos.titulo + ' · ' + datos.url
			});
		}).catch(function (error) {
			if (!error || error.name !== 'AbortError') {
				flashShareLabel(boton, caja.getAttribute('data-ccp-share-error') || 'No se pudo compartir');
			}
		}).then(function () {
			caja.removeAttribute('data-ccp-share-busy');
		});
	}

	function shareProposal(boton) {
		var caja = boton.closest('[data-ccp-share]');
		if (!caja) {
			return;
		}

		if (boton.getAttribute('data-ccp-share-accion') === 'imagen') {
			shareImage(caja, boton);
			return;
		}

		copyLink(caja, boton, shareData(caja));
	}

	function openFromHash() {
		var match = /^#ccp-propuesta-(\d+)$/.exec(window.location.hash || '');
		if (!match) {
			return;
		}

		var modal = document.querySelector('.ccp-modal[data-ccp-post="' + match[1] + '"]');
		if (modal) {
			openModal(modal, null);
		}
	}

	document.addEventListener('pointerdown', function () {
		lastInputWasKeyboard = false;
	}, true);

	document.addEventListener('click', function (event) {
		var trigger = event.target.closest('[data-ccp-modal-target]');
		if (trigger) {
			event.preventDefault();
			openModal(document.getElementById(trigger.getAttribute('data-ccp-modal-target')), trigger);
			return;
		}

		if (!event.target.closest('[data-ccp-share]')) {
			closeShareMenu();
		}

		var shareToggle = event.target.closest('[data-ccp-share-toggle]');
		if (shareToggle) {
			event.preventDefault();
			toggleShareMenu(shareToggle);
			return;
		}

		var shareAccion = event.target.closest('[data-ccp-share-accion]');
		if (shareAccion) {
			event.preventDefault();
			shareProposal(shareAccion);
			return;
		}

		if (event.target.closest('[data-ccp-close]')) {
			event.preventDefault();
			closeModal(true);
			return;
		}

		var prevButton = event.target.closest('[data-ccp-slider-prev]');
		if (prevButton) {
			event.preventDefault();
			moveSlider(prevButton, -1);
			return;
		}

		var nextButton = event.target.closest('[data-ccp-slider-next]');
		if (nextButton) {
			event.preventDefault();
			moveSlider(nextButton, 1);
			return;
		}

		var raya = event.target.closest('[data-ccp-slider-pagina]');
		if (raya) {
			event.preventDefault();
			irAPagina(raya.closest('[data-ccp-slider]'), parseInt(raya.getAttribute('data-ccp-slider-pagina'), 10) || 0);
		}
	});

	document.addEventListener('keydown', function (event) {
		lastInputWasKeyboard = true;

		if (!activeModal) {
			return;
		}

		if (event.key === 'Escape') {
			event.preventDefault();

			if (hayMenuAbierto()) {
				closeShareMenu();
				return;
			}

			closeModal(true);
			return;
		}

		trapFocus(event);
	});

	Array.prototype.forEach.call(document.querySelectorAll('[data-ccp-slider]'), function (slider) {
		initPaginado(slider);
		initSlider(slider);
	});
	openFromHash();
	window.addEventListener('hashchange', openFromHash);
}());
