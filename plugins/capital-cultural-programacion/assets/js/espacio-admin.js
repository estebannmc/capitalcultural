/* Ficha del espacio: agregar y quitar franjas horarias y notas. */
(function () {
	'use strict';
	document.addEventListener('click', function (e) {
		var agregar = e.target.closest('[data-ccp-agregar]');
		if (agregar) {
			var tipo = agregar.getAttribute('data-ccp-agregar');
			var modelo = document.querySelector('template[data-ccp-modelo="' + tipo + '"]');
			var lista = document.querySelector('[data-ccp-filas="' + tipo + '"]');
			var html = modelo.innerHTML.replace(/__i__/g, 'n' + Date.now());
			lista.insertAdjacentHTML('beforeend', html);
			var nueva = lista.lastElementChild;
			if (nueva) nueva.querySelector('input, textarea').focus();
			return;
		}
		var quitar = e.target.closest('[data-ccp-quitar]');
		if (quitar) {
			var fila = quitar.closest('.ccp-fila');
			var siguiente = fila.nextElementSibling || fila.previousElementSibling;
			fila.remove();
			// El foco no se pierde: va a la fila de al lado o al botón de agregar.
			(siguiente ? siguiente.querySelector('input, textarea') : document.querySelector('[data-ccp-agregar]')).focus();
		}
	});
})();
