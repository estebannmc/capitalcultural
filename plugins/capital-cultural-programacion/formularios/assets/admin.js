/*
 * Panel de formularios: constructor visual de preguntas, imágenes de encabezado y copiar enlace.
 *
 * El constructor edita el mismo esquema JSON que valida el servidor (includes/class-ccf-schema.php)
 * y lo escribe en el textarea "schema" con cada cambio. Arrastrar y soltar con jQuery UI, que trae WordPress.
 */
(function ($) {
	'use strict';

	/* ------------------------------------------------ imágenes de encabezado y enlace */

	function setImage(name, att) {
		$('input[name="' + name + '"]').val(att ? att.id : 0);
		var url = att ? ((att.sizes && att.sizes.medium) || att).url : '';
		$('[data-for="' + name + '"]').html(url ? $('<img class="ccf-img-prev" alt="">').attr('src', url) : '');
		var warn = $('[data-warn="' + name + '"]');
		var ratio = Number($('[data-media="' + name + '"]').data('ratio'));
		var real = att && att.height ? att.width / att.height : ratio;
		var off = Math.abs(real - ratio) > 0.05;
		warn.prop('hidden', !off).text(off ? 'Ojo: la imagen mide ' + att.width + ' × ' + att.height + ' px y no tiene proporción ' + ratio + ':1, así que se va a ver distinta de lo esperado.' : '');
	}

	$('[data-media]').on('click', function () {
		var name = $(this).data('media');
		var frame = wp.media({ title: 'Elegí la imagen de encabezado', library: { type: 'image' }, multiple: false, button: { text: 'Usar esta imagen' } });
		frame.on('select', function () { setImage(name, frame.state().get('selection').first().toJSON()); });
		frame.open();
	});
	$('[data-clear]').on('click', function () { setImage($(this).data('clear'), null); });
	$('[data-copy]').on('click', function () {
		var btn = $(this);
		navigator.clipboard.writeText($(btn.data('copy')).text()).then(function () {
			btn.text('Copiado');
			setTimeout(function () { btn.text('Copiar enlace'); }, 2000);
		});
	});

	/* ------------------------------------------------ constructor */

	var root = document.getElementById('ccf-builder');
	var area = document.querySelector('textarea[name="schema"]');
	if (!root || !area) return;

	var TYPES = {
		text: 'Texto corto', textarea: 'Texto largo', email: 'Correo electrónico', tel: 'Teléfono',
		dni: 'DNI', number: 'Número', date: 'Fecha', time: 'Hora',
		radio: 'Opción única', select: 'Desplegable', checkbox: 'Casillas (varias)', turno: 'Turno de visita', info: 'Texto informativo'
	};
	var ESPACIOS = window.CCF_ESPACIOS || {};
	var CHOICE = ['select', 'radio', 'checkbox'];
	var OPS = { eq: 'es igual a', neq: 'es distinto de', contains: 'contiene', gt: 'es mayor que', lt: 'es menor que' };

	var schema = null;
	var open = new WeakSet();     // Preguntas con el editor abierto.
	var autoId = new WeakSet();   // Preguntas nuevas: el identificador sigue al texto hasta que alguien lo cambia.
	var optOpen = new WeakSet();  // Opciones con su condición abierta.
	var autoOpt = new WeakSet();  // Opciones nuevas: su valor interno sigue al texto.
	var scheduled = false;
	var fieldByKey = {};
	var lastStep = 0;
	var pendingFocus = null;

	/* utilidades */

	function el(tag, attrs, kids) {
		var n = document.createElement(tag);
		Object.keys(attrs || {}).forEach(function (k) {
			var v = attrs[k];
			if (v === undefined || v === null || v === false) return;
			if (k === 'text') n.textContent = v;
			else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), v);
			else if (k === 'value') n.value = v;
			else if (k === 'checked') n.checked = !!v;
			else n.setAttribute(k, v === true ? '' : v);
		});
		(kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
		return n;
	}
	function btn(text, onclick, attrs) {
		return el('button', Object.assign({ type: 'button', class: 'button-link ccfb-btn', text: text, onclick: onclick }, attrs || {}));
	}
	function slug(s) {
		s = String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
		if (!/^[a-z]/.test(s)) s = 'campo_' + s;
		return s.slice(0, 40).replace(/_+$/, '');
	}
	function fields() {
		var out = [];
		schema.steps.forEach(function (st, i) { st.fields.forEach(function (f) { out.push({ f: f, step: i }); }); });
		return out;
	}
	function uniqueId(base, self) {
		var taken = {};
		fields().forEach(function (x) { if (x.f !== self) taken[x.f.id] = true; });
		var id = base, n = 2;
		while (taken[id]) id = base.slice(0, 36) + '_' + n++;
		return id;
	}
	function uniqueValue(field, base, self) {
		var taken = {};
		(field.options || []).forEach(function (o) { if (o !== self) taken[o.value] = true; });
		var v = base || 'opcion', n = 2;
		while (taken[v]) v = base + '_' + n++;
		return v;
	}
	function before(f) { // Preguntas anteriores a f (las únicas que una condición puede mirar).
		var out = [];
		fields().some(function (x) { if (x.f === f) return true; if (x.f.type !== 'info') out.push(x.f); return false; });
		return out;
	}
	function beforeStep(i) {
		return fields().filter(function (x) { return x.step < i && x.f.type !== 'info'; }).map(function (x) { return x.f; });
	}
	function leaves(c) {
		if (!c) return [];
		if (c.all || c.any) return [].concat.apply([], (c.all || c.any).map(leaves));
		return [c];
	}
	function mapCond(c, fn) { // Devuelve la condición transformada, o null si queda vacía.
		if (!c) return null;
		var k = c.all ? 'all' : c.any ? 'any' : null;
		if (!k) return fn(c);
		var list = c[k].map(function (x) { return mapCond(x, fn); }).filter(Boolean);
		var out = {};
		out[k] = list;
		return list.length ? out : null;
	}
	function holders() { // Todo lo que puede tener show_if: etapas, preguntas y opciones.
		var out = [];
		schema.steps.forEach(function (st) {
			out.push(st);
			st.fields.forEach(function (f) { out.push(f); (f.options || []).forEach(function (o) { out.push(o); }); });
		});
		return out;
	}
	function eachCond(fn) {
		holders().forEach(function (h) {
			if (!h.show_if) return;
			var c = mapCond(h.show_if, fn);
			if (c) h.show_if = c; else delete h.show_if;
		});
	}
	function rename(oldId, newId) {
		eachCond(function (leaf) { if (leaf.field === oldId) leaf.field = newId; return leaf; });
		['summary', 'notify_fields'].forEach(function (k) {
			if (schema[k]) schema[k] = schema[k].map(function (id) { return id === oldId ? newId : id; });
		});
		['email_field', 'dni_field'].forEach(function (k) { if (schema[k] === oldId) schema[k] = newId; });
	}
	function purge(id) {
		eachCond(function (leaf) { return leaf.field === id ? null : leaf; });
		['summary', 'notify_fields'].forEach(function (k) {
			if (schema[k]) schema[k] = schema[k].filter(function (x) { return x !== id; });
		});
		['email_field', 'dni_field'].forEach(function (k) { if (schema[k] === id) delete schema[k]; });
	}
	function usedBy(id) {
		return holders().filter(function (h) { return leaves(h.show_if).some(function (l) { return l.field === id; }); }).length;
	}
	function defaultOptions() {
		var list = [{ value: 'opcion_1', label: 'Opción 1' }, { value: 'opcion_2', label: 'Opción 2' }];
		list.forEach(function (o) { autoOpt.add(o); });
		return list;
	}
	function newField(type) {
		var label = type === 'info' ? '' : TYPES[type];
		var f = { id: '', type: type, label: label };
		if (type === 'info') f.text = 'Texto para leer antes de las preguntas.';
		else f.required = true;
		if (CHOICE.indexOf(type) > -1) f.options = defaultOptions();
		if (type === 'turno') { f.label = 'Día y horario de la visita'; f.espacio = ''; }
		f.id = uniqueId(slug(label || 'texto'), f);
		autoId.add(f);
		open.add(f);
		return f;
	}

	function save() {
		area.value = JSON.stringify(schema, null, 2);
	}
	function load() {
		try {
			var s = JSON.parse(area.value);
			if (!s || !Array.isArray(s.steps)) throw new Error('falta "steps"');
			s.steps.forEach(function (st) { st.fields = st.fields || []; });
			schema = s;
			return true;
		} catch (e) {
			root.innerHTML = '';
			root.appendChild(el('div', { class: 'notice notice-error inline' }, [el('p', { text: 'El JSON tiene un error y el constructor no lo puede mostrar: ' + e.message + '. Corregilo en "Editar como JSON".' })]));
			return false;
		}
	}
	function update() { save(); render(); }

	/* condiciones */

	function condUI(holder, avail, title) {
		var box = el('div', { class: 'ccfb-cond' });
		var on = !!holder.show_if;
		if (!avail.length) {
			box.appendChild(el('p', { class: 'description', text: title + ' No hay preguntas anteriores para usar en una condición.' }));
			if (!on) return box;
		}
		box.appendChild(el('label', { class: 'ccfb-check' }, [
			el('input', { type: 'checkbox', checked: on, onchange: function () {
				if (this.checked && avail.length) holder.show_if = { all: [{ field: avail[0].id, op: 'eq', value: '' }] };
				else delete holder.show_if;
				update();
			} }),
			' ' + title
		]));
		if (!on) return box;

		var c = holder.show_if;
		if (c.field) c = holder.show_if = { all: [c] };
		var mode = c.all ? 'all' : 'any';
		var rules = c[mode];
		if (rules.some(function (r) { return r.all || r.any; })) {
			box.appendChild(el('p', { class: 'description', text: 'Esta condición combina grupos: editala en "Editar como JSON".' }));
			return box;
		}
		if (rules.length > 1) {
			box.appendChild(el('label', { class: 'ccfb-inline' }, ['Si ', el('select', { onchange: function () {
				var o = {}; o[this.value] = rules; holder.show_if = o; update();
			} }, [
				el('option', { value: 'all', text: 'se cumplen todas', selected: mode === 'all' }),
				el('option', { value: 'any', text: 'se cumple alguna', selected: mode === 'any' })
			]), ' de estas condiciones:']));
		}
		var ids = avail.map(function (f) { return f.id; });
		rules.forEach(function (r, i) {
			var src = avail[ids.indexOf(r.field)];
			var row = el('div', { class: 'ccfb-regla' + (src ? '' : ' ccfb-mal') });
			var fieldSel = el('select', { 'aria-label': 'Pregunta', onchange: function () { r.field = this.value; r.value = ''; update(); } },
				(src ? [] : [el('option', { value: r.field, text: '⚠ ' + r.field + ' (no está antes)', selected: true })]).concat(avail.map(function (f) {
					return el('option', { value: f.id, text: (f.label || f.id).slice(0, 60), selected: f.id === r.field });
				})));
			var opSel = el('select', { 'aria-label': 'Comparación', onchange: function () { r.op = this.value; update(); } },
				Object.keys(OPS).map(function (k) { return el('option', { value: k, text: OPS[k], selected: k === r.op }); }));
			var val;
			if (src && src.options && (r.op === 'eq' || r.op === 'neq' || r.op === 'contains')) {
				val = el('select', { 'aria-label': 'Respuesta', onchange: function () { r.value = this.value; save(); } },
					[el('option', { value: '', text: 'Elegí una respuesta' })].concat(src.options.map(function (o) {
						return el('option', { value: o.value, text: o.label, selected: String(o.value) === String(r.value) });
					})));
			} else {
				val = el('input', { type: r.op === 'gt' || r.op === 'lt' ? 'number' : 'text', 'aria-label': 'Valor', value: r.value, oninput: function () {
					r.value = (r.op === 'gt' || r.op === 'lt') && this.value !== '' ? Number(this.value) : this.value; save();
				} });
			}
			row.appendChild(fieldSel);
			row.appendChild(opSel);
			row.appendChild(val);
			row.appendChild(btn('Quitar', function () { rules.splice(i, 1); if (!rules.length) delete holder.show_if; update(); }, { 'aria-label': 'Quitar esta condición' }));
			box.appendChild(row);
		});
		box.appendChild(btn('+ Agregar otra condición', function () { rules.push({ field: avail[0].id, op: 'eq', value: '' }); update(); }));
		return box;
	}

	/* una pregunta */

	function input(label, value, oninput, attrs) {
		var id = 'ccfb-' + Math.random().toString(36).slice(2);
		attrs = Object.assign({}, attrs);
		var tag = attrs.textarea ? 'textarea' : 'input';
		delete attrs.textarea;
		return el('div', { class: 'ccfb-in' }, [
			el('label', { for: id, text: label }),
			el(tag, Object.assign({ id: id, value: value === undefined ? '' : value, oninput: oninput }, tag === 'input' ? { type: 'text' } : {}, attrs))
		]);
	}

	function editor(f, li) {
		var box = el('div', { class: 'ccfb-editor' });
		var head = li.querySelector('.ccfb-titulo');

		if (f.type !== 'info') {
			box.appendChild(input('Pregunta', f.label, function () {
				f.label = this.value;
				head.textContent = f.label || '(sin texto)';
				if (autoId.has(f)) {
					var nuevo = uniqueId(slug(f.label || 'campo'), f);
					rename(f.id, nuevo);
					f.id = nuevo;
					idInput.value = f.id;
				}
				save();
			}));
		}
		var idWrap = input('Identificador (columna de la planilla)', f.id, null, { class: 'code' });
		var idInput = idWrap.querySelector('input');
		idInput.addEventListener('change', function () {
			var nuevo = uniqueId(slug(this.value), f);
			if (nuevo !== f.id) { rename(f.id, nuevo); f.id = nuevo; }
			autoId.delete(f);
			update();
		});
		idWrap.appendChild(el('p', { class: 'description', text: 'Sin espacios ni tildes. Si el formulario ya tiene respuestas, cambiarlo separa las nuevas de las viejas en la planilla.' }));

		var typeSel = el('select', { id: 'ccfb-t-' + f.id, onchange: function () {
			f.type = this.value;
			if (CHOICE.indexOf(f.type) > -1 && !f.options) f.options = defaultOptions();
			if (CHOICE.indexOf(f.type) === -1) delete f.options;
			if (f.type === 'info') { delete f.required; f.text = f.text || f.label || ''; }
			if (f.type === 'turno') f.espacio = f.espacio || ''; else { delete f.espacio; delete f.personas; }
			['min', 'max', 'maxlength'].forEach(function (k) { delete f[k]; });
			update();
		} }, Object.keys(TYPES).map(function (k) { return el('option', { value: k, text: TYPES[k], selected: k === f.type }); }));
		box.appendChild(el('div', { class: 'ccfb-fila2' }, [
			el('div', { class: 'ccfb-in' }, [el('label', { for: 'ccfb-t-' + f.id, text: 'Tipo' }), typeSel]),
			f.type === 'info' ? null : el('label', { class: 'ccfb-check' }, [
				el('input', { type: 'checkbox', checked: !!f.required, onchange: function () { f.required = this.checked; update(); } }), ' Obligatoria'
			])
		]));

		if (f.type === 'info') {
			box.appendChild(input('Texto', f.text, function () { f.text = this.value; head.textContent = (f.text || '').slice(0, 80) || '(sin texto)'; save(); }, { textarea: true, rows: 3 }));
		} else {
			box.appendChild(input('Ayuda (opcional)', f.help, function () { if (this.value) f.help = this.value; else delete f.help; save(); }));
		}

		var num = function (k, label, type) {
			return input(label, f[k], function () {
				if (this.value === '') delete f[k]; else f[k] = type === 'date' ? this.value : Number(this.value);
				save();
			}, { type: type });
		};
		if (f.type === 'number') box.appendChild(el('div', { class: 'ccfb-fila2' }, [num('min', 'Mínimo', 'number'), num('max', 'Máximo', 'number')]));
		if (f.type === 'date') box.appendChild(el('div', { class: 'ccfb-fila2' }, [num('min', 'Desde', 'date'), num('max', 'Hasta', 'date')]));
		if (f.type === 'text' || f.type === 'textarea') box.appendChild(num('maxlength', 'Máximo de caracteres (opcional)', 'number'));

		if (f.type === 'turno') box.appendChild(turnoUI(f));
		if (f.options) box.appendChild(optionsUI(f));

		box.appendChild(condUI(f, before(f), 'Mostrar esta pregunta solo si…'));

		if (f.type !== 'info') {
			var summary = schema.summary || [];
			var notify = schema.notify_fields || summary;
			box.appendChild(el('div', { class: 'ccfb-flags' }, [
				el('label', { class: 'ccfb-check' }, [el('input', { type: 'checkbox', checked: summary.indexOf(f.id) > -1, onchange: function () {
					schema.summary = (schema.summary || []).filter(function (x) { return x !== f.id; });
					if (this.checked) schema.summary.push(f.id);
					update();
				} }), ' Mostrar en el listado de respuestas y en el correo de confirmación']),
				el('label', { class: 'ccfb-check' }, [el('input', { type: 'checkbox', checked: notify.indexOf(f.id) > -1, onchange: function () {
					schema.notify_fields = (schema.notify_fields || (schema.summary || []).slice()).filter(function (x) { return x !== f.id; });
					if (this.checked) schema.notify_fields.push(f.id);
					update();
				} }), ' Incluir en el aviso al equipo (no marques nombres ni datos de contacto)'])
			]));
		}
		return box;
	}

	function optionsUI(f) {
		var box = el('div', { class: 'ccfb-opts' }, [el('p', { class: 'ccfb-sub', text: 'Opciones' })]);
		var list = el('ul', { class: 'ccfb-opciones' });
		f.options.forEach(function (o, i) {
			var li = el('li', { 'data-i': i });
			var valInput;
			li.appendChild(el('div', { class: 'ccfb-op' }, [
				el('span', { class: 'ccfb-handle ccfb-handle-op', 'aria-hidden': 'true', title: 'Arrastrar para ordenar', text: '⋮⋮' }),
				el('input', { type: 'text', value: o.label, 'aria-label': 'Texto de la opción ' + (i + 1), oninput: function () {
					o.label = this.value;
					if (autoOpt.has(o)) { // Solo en opciones nuevas: cambiar el valor de una vieja desconectaría sus respuestas.
						var old = o.value;
						o.value = uniqueValue(f, slug(o.label), o);
						valInput.value = o.value;
						fixValue(f, old, o.value);
					}
					save();
				} }),
				(valInput = el('input', { type: 'text', class: 'code ccfb-val', value: o.value, 'aria-label': 'Valor interno de la opción ' + (i + 1), title: 'Valor interno', onchange: function () {
					var old = o.value; o.value = uniqueValue(f, slug(this.value), o); this.value = o.value; fixValue(f, old, o.value); autoOpt.delete(o); save();
				} })),
				btn(optOpen.has(o) ? 'Cerrar detalles' : 'Detalles', function () { if (optOpen.has(o)) optOpen.delete(o); else optOpen.add(o); render(); }, { 'aria-expanded': optOpen.has(o) ? 'true' : 'false' }),
				btn('Subir', function () { if (i > 0) { f.options.splice(i - 1, 0, f.options.splice(i, 1)[0]); update(); } }, { disabled: i === 0 }),
				btn('Quitar', function () { f.options.splice(i, 1); update(); }, { 'aria-label': 'Quitar la opción ' + (i + 1), disabled: f.options.length < 2 })
			]));
			if (optOpen.has(o)) {
				li.appendChild(el('div', { class: 'ccfb-op-det' }, [
					input('Nota debajo de la opción (opcional)', o.note, function () { if (this.value) o.note = this.value; else delete o.note; save(); }),
					input('Enlace al mapa (opcional)', o.link, function () { if (this.value) o.link = this.value; else delete o.link; save(); }, { type: 'url' }),
					condUI(o, before(f), 'Mostrar esta opción solo si…')
				]));
			} else if (o.show_if) {
				li.appendChild(el('span', { class: 'ccfb-badge', text: 'Se muestra según otra respuesta' }));
			}
			list.appendChild(li);
		});
		box.appendChild(list);
		box.appendChild(btn('+ Agregar opción', function () {
			var n = f.options.length + 1;
			var o = { value: uniqueValue(f, 'opcion_' + n), label: 'Opción ' + n };
			autoOpt.add(o);
			f.options.push(o);
			update();
		}));
		$(list).sortable({ handle: '.ccfb-handle-op', items: '> li', axis: 'y', placeholder: 'ccfb-ph', stop: function () {
			var order = $(list).children('li').map(function () { return f.options[Number(this.getAttribute('data-i'))]; }).get();
			setTimeout(function () { f.options = order; update(); }, 0);
		} });
		return box;
	}

	/* Turno de visita: de qué espacio toma horarios, cupo y duración, y qué pregunta cuenta las personas. */
	function turnoUI(f) {
		var esp = el('select', { id: 'ccfb-e-' + f.id, onchange: function () { f.espacio = this.value; update(); } },
			[el('option', { value: '', text: 'Elegí el espacio' })].concat(Object.keys(ESPACIOS).map(function (k) {
				var e = ESPACIOS[k];
				return el('option', { value: k, text: e.nombre + (e.franjas ? '' : ' (sin horarios cargados)'), selected: f.espacio === k });
			})));
		var nums = before(f).filter(function (x) { return x.type === 'number'; });
		var per = el('select', { id: 'ccfb-p-' + f.id, onchange: function () { if (this.value) f.personas = this.value; else delete f.personas; update(); } },
			[el('option', { value: '', text: 'Cada envío ocupa un lugar' })].concat(nums.map(function (x) {
				return el('option', { value: x.id, text: x.label, selected: f.personas === x.id });
			})));
		var e = ESPACIOS[f.espacio];
		return el('div', { class: 'ccfb-turno' }, [
			el('div', { class: 'ccfb-fila2' }, [
				el('div', { class: 'ccfb-in' }, [el('label', { for: 'ccfb-e-' + f.id, text: 'Espacio' }), esp]),
				el('div', { class: 'ccfb-in' }, [el('label', { for: 'ccfb-p-' + f.id, text: 'Cantidad de personas' }), per])
			]),
			el('p', { class: 'description', text: e
				? 'Ofrece los días y horarios de la ficha del espacio: visitas de ' + e.duracion + ' minutos, con 15 minutos libres entre una y otra' + (e.cupo ? ', y cupo de ' + e.cupo + ' personas por visita, compartido con los demás formularios del espacio.' : ', sin cupo.') + ' Los horarios, el cupo, los cierres y los feriados se editan en Programación Cultural.'
				: 'Elegí el espacio: el turno toma sus horarios, su cupo y su duración de Programación Cultural > Espacios culturales.' }),
			nums.length ? null : el('p', { class: 'description', text: 'Para descontar del cupo a todo el grupo, poné antes una pregunta de tipo Número con la cantidad de personas.' })
		]);
	}

	function fixValue(f, oldV, newV) { // Si cambia el valor de una opción, las condiciones que lo miraban siguen apuntando bien.
		eachCond(function (leaf) { if (leaf.field === f.id && String(leaf.value) === String(oldV)) leaf.value = newV; return leaf; });
	}

	function move(f, dir) {
		var list = fields(), pos = -1;
		list.some(function (x, i) { if (x.f === f) { pos = i; return true; } return false; });
		var step = schema.steps[list[pos].step], idx = step.fields.indexOf(f);
		step.fields.splice(idx, 1);
		if (dir < 0 && idx > 0) step.fields.splice(idx - 1, 0, f);
		else if (dir > 0 && idx < step.fields.length) step.fields.splice(idx + 1, 0, f);
		else if (dir < 0 && list[pos].step > 0) schema.steps[list[pos].step - 1].fields.push(f);
		else if (dir > 0 && list[pos].step < schema.steps.length - 1) schema.steps[list[pos].step + 1].fields.unshift(f);
		else step.fields.splice(idx, 0, f);
		pendingFocus = { f: f, act: dir < 0 ? 'up' : 'down' };
		update();
	}

	function fieldLI(f, key, isFirst, isLast) {
		var li = el('li', { class: 'ccfb-campo' + (open.has(f) ? ' ccfb-abierto' : ''), 'data-key': key });
		var known = before(f).map(function (x) { return x.id; });
		var bad = leaves(f.show_if).some(function (l) { return known.indexOf(l.field) === -1; });
		var badges = [el('span', { class: 'ccfb-badge', text: TYPES[f.type] || f.type })];
		if (f.required) badges.push(el('span', { class: 'ccfb-badge', text: 'Obligatoria' }));
		if (f.type === 'turno') badges.push(el('span', { class: 'ccfb-badge' + (ESPACIOS[f.espacio] ? '' : ' ccfb-badge-mal'), text: ESPACIOS[f.espacio] ? ESPACIOS[f.espacio].nombre : '⚠ Falta elegir el espacio' }));
		if (f.show_if) badges.push(el('span', { class: 'ccfb-badge ccfb-badge-cond', text: 'Condicional' }));
		if ((f.options || []).some(function (o) { return o.show_if; })) badges.push(el('span', { class: 'ccfb-badge ccfb-badge-cond', text: 'Opciones filtradas' }));
		if (bad) badges.push(el('span', { class: 'ccfb-badge ccfb-badge-mal', text: '⚠ La condición mira una pregunta que ahora está después' }));

		li.appendChild(el('div', { class: 'ccfb-fila' }, [
			el('span', { class: 'ccfb-handle', 'aria-hidden': 'true', title: 'Arrastrar para mover', text: '⋮⋮' }),
			el('div', { class: 'ccfb-info' }, [
				el('span', { class: 'ccfb-titulo', text: (f.type === 'info' ? (f.text || '').slice(0, 80) : f.label) || '(sin texto)' }),
				el('span', { class: 'ccfb-badges' }, badges)
			]),
			el('div', { class: 'ccfb-acciones' }, [
				btn(open.has(f) ? 'Cerrar' : 'Editar', function () { if (open.has(f)) open.delete(f); else open.add(f); pendingFocus = { f: f, act: 'edit' }; render(); }, { 'aria-expanded': open.has(f) ? 'true' : 'false', 'data-act': 'edit' }),
				btn('Subir', function () { move(f, -1); }, { 'data-act': 'up', disabled: isFirst }),
				btn('Bajar', function () { move(f, 1); }, { 'data-act': 'down', disabled: isLast }),
				btn('Duplicar', function () {
					var copy = JSON.parse(JSON.stringify(f));
					copy.label = (f.label || '') + ' (copia)';
					copy.id = uniqueId(slug(copy.label || 'texto'), copy);
					autoId.add(copy);
					open.add(copy);
					var st = schema.steps.find(function (s) { return s.fields.indexOf(f) > -1; });
					st.fields.splice(st.fields.indexOf(f) + 1, 0, copy);
					update();
				}),
				btn('Borrar', function () {
					var n = usedBy(f.id);
					if (n && !window.confirm('Esta pregunta la usan ' + n + ' condiciones, que también se van a quitar. ¿Borrarla?')) return;
					purge(f.id);
					schema.steps.forEach(function (s) { s.fields = s.fields.filter(function (x) { return x !== f; }); });
					update();
				}, { class: 'button-link ccfb-btn ccfb-borrar' })
			])
		]));
		if (open.has(f)) li.appendChild(editor(f, li));
		return li;
	}

	/* todo el constructor */

	function render() {
		root.innerHTML = '';
		fieldByKey = {};
		var n = 0;
		var all = fields();
		var main = el('div', { class: 'ccfb-main' });
		var stepsBox = el('div', { class: 'ccfb-etapas' });

		schema.steps.forEach(function (st, i) {
			var sec = el('section', { class: 'ccfb-etapa', 'data-i': i, onfocusin: function () { lastStep = i; } });
			sec.appendChild(el('div', { class: 'ccfb-etapa-head' }, [
				el('span', { class: 'ccfb-handle ccfb-handle-etapa', 'aria-hidden': 'true', title: 'Arrastrar para mover la etapa', text: '⋮⋮' }),
				el('strong', { class: 'ccfb-num', text: 'Etapa ' + (i + 1) }),
				el('input', { type: 'text', class: 'ccfb-etapa-titulo', value: st.title, 'aria-label': 'Título de la etapa ' + (i + 1), oninput: function () { st.title = this.value; save(); } }),
				btn('Subir', function () { schema.steps.splice(i - 1, 0, schema.steps.splice(i, 1)[0]); update(); }, { disabled: i === 0, 'aria-label': 'Subir la etapa ' + (i + 1) }),
				btn('Bajar', function () { schema.steps.splice(i + 1, 0, schema.steps.splice(i, 1)[0]); update(); }, { disabled: i === schema.steps.length - 1, 'aria-label': 'Bajar la etapa ' + (i + 1) }),
				btn('Borrar etapa', function () {
					if (st.fields.length && !window.confirm('Se borran también las ' + st.fields.length + ' preguntas de esta etapa. ¿Seguir?')) return;
					st.fields.forEach(function (f) { purge(f.id); });
					schema.steps.splice(i, 1);
					update();
				}, { class: 'button-link ccfb-btn ccfb-borrar', disabled: schema.steps.length === 1 })
			]));
			sec.appendChild(input('Texto de ayuda de la etapa (opcional)', st.description, function () { if (this.value) st.description = this.value; else delete st.description; save(); }));
			if (i > 0) sec.appendChild(condUI(st, beforeStep(i), 'Mostrar esta etapa solo si… (si no se cumple, se saltea)'));

			var ul = el('ul', { class: 'ccfb-campos', 'data-step': i });
			st.fields.forEach(function (f) {
				var key = 'k' + n++;
				fieldByKey[key] = f;
				var pos = all.findIndex(function (x) { return x.f === f; });
				ul.appendChild(fieldLI(f, key, pos === 0, pos === all.length - 1));
			});
			sec.appendChild(ul);
			if (!st.fields.length) sec.appendChild(el('p', { class: 'ccfb-vacia', text: 'Esta etapa todavía no tiene preguntas: arrastrá una desde "Agregar pregunta" o usá el botón de abajo. Una etapa vacía no se puede guardar.' }));

			var typeSel = el('select', { 'aria-label': 'Tipo de pregunta para agregar a la etapa ' + (i + 1) }, Object.keys(TYPES).map(function (k) { return el('option', { value: k, text: TYPES[k] }); }));
			sec.appendChild(el('div', { class: 'ccfb-agregar' }, [
				typeSel,
				el('button', { type: 'button', class: 'button', text: '+ Agregar pregunta', onclick: function () {
					var f = newField(typeSel.value);
					st.fields.push(f);
					pendingFocus = { f: f, act: 'label' };
					update();
				} })
			]));
			stepsBox.appendChild(sec);
		});
		main.appendChild(stepsBox);
		main.appendChild(el('button', { type: 'button', class: 'button ccfb-nueva-etapa', text: '+ Agregar etapa', onclick: function () {
			var id = 'etapa_' + (schema.steps.length + 1), k = 2;
			while (schema.steps.some(function (s) { return s.id === id; })) id = 'etapa_' + (schema.steps.length + k++);
			schema.steps.push({ id: id, title: 'Etapa nueva', fields: [] });
			update();
		} }));

		// Ajustes que dependen de las preguntas.
		var pick = function (key, type, label, none) {
			var opts = all.filter(function (x) { return x.f.type === type; }).map(function (x) { return x.f; });
			return el('label', { class: 'ccfb-inline' }, [label + ' ', el('select', { onchange: function () {
				if (this.value) schema[key] = this.value; else delete schema[key];
				update();
			} }, [el('option', { value: '', text: none })].concat(opts.map(function (f) {
				return el('option', { value: f.id, text: f.label || f.id, selected: schema[key] === f.id });
			})))]);
		};
		main.appendChild(el('div', { class: 'ccfb-ajustes' }, [
			el('p', { class: 'ccfb-sub', text: 'Datos que usa el formulario' }),
			pick('email_field', 'email', 'Correo al que se manda la confirmación:', 'No mandar confirmación'),
			pick('dni_field', 'dni', 'DNI para evitar inscripciones duplicadas:', 'Ninguno')
		]));

		var palette = el('aside', { class: 'ccfb-paleta' }, [
			el('p', { class: 'ccfb-sub', text: 'Agregar pregunta' }),
			el('p', { class: 'description', text: 'Arrastrala hasta la etapa, o tocala para sumarla a la última etapa que editaste.' })
		].concat(Object.keys(TYPES).map(function (k) {
			return el('button', { type: 'button', class: 'button ccfb-tipo', 'data-new-type': k, text: TYPES[k], onclick: function () {
				var st = schema.steps[Math.min(lastStep, schema.steps.length - 1)];
				var f = newField(k);
				st.fields.push(f);
				pendingFocus = { f: f, act: 'label' };
				update();
			} });
		})));

		root.appendChild(main);
		root.appendChild(palette);

		$(stepsBox).sortable({ handle: '.ccfb-handle-etapa', items: '> .ccfb-etapa', axis: 'y', placeholder: 'ccfb-ph', stop: fromDom });
		$(root).find('.ccfb-campos').sortable({ handle: '.ccfb-handle', items: '> li', connectWith: '.ccfb-campos', placeholder: 'ccfb-ph', tolerance: 'pointer', stop: fromDom, receive: fromDom });
		// cancel vacío: jQuery UI no deja arrastrar botones si no se le indica.
		$(palette).find('.ccfb-tipo').draggable({ connectToSortable: '.ccfb-campos', helper: 'clone', revert: 'invalid', zIndex: 1000, cancel: '' });

		if (pendingFocus) {
			var target = Object.keys(fieldByKey).filter(function (k) { return fieldByKey[k] === pendingFocus.f; })[0];
			var li = target && root.querySelector('[data-key="' + target + '"]');
			// Si "Subir" o "Bajar" quedó desactivado (llegó al borde), el foco pasa a "Editar" en vez de perderse.
			var node = li && (pendingFocus.act === 'label' ? li.querySelector('.ccfb-editor input') : li.querySelector('[data-act="' + pendingFocus.act + '"]:not([disabled])') || li.querySelector('[data-act="edit"]'));
			if (li) li.scrollIntoView({ block: 'nearest' });
			if (node) node.focus();
			pendingFocus = null;
		}
	}

	/* Después de arrastrar: el orden de la pantalla pasa al esquema. */
	function fromDom() {
		if (scheduled) return; // Al soltar desde la paleta jQuery UI avisa dos veces.
		scheduled = true;
		var steps = $(root).find('.ccfb-etapa').map(function () {
			var st = schema.steps[Number(this.getAttribute('data-i'))];
			var list = [];
			$(this).find('> .ccfb-campos > *').each(function () {
				var type = this.getAttribute('data-new-type');
				if (type) { var f = newField(type); list.push(f); pendingFocus = { f: f, act: 'label' }; }
				else if (fieldByKey[this.getAttribute('data-key')]) list.push(fieldByKey[this.getAttribute('data-key')]);
			});
			return { st: st, fields: list };
		}).get();
		setTimeout(function () {
			scheduled = false;
			schema.steps = steps.map(function (x) { x.st.fields = x.fields; return x.st; });
			update();
		}, 0);
	}

	area.addEventListener('change', function () { if (load()) render(); });
	area.form.addEventListener('submit', function () { if (schema) save(); });
	if (load()) render();
})(jQuery);
