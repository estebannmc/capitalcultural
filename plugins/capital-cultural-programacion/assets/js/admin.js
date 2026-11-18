(function () {
	'use strict';

	function initLogoField(field) {
		var input = field.querySelector('[data-ccp-logo-input]');
		var button = field.querySelector('[data-ccp-logo-pick]');
		var preview = field.querySelector('[data-ccp-logo-preview]');
		if (!input || !button || !window.wp || !window.wp.media) {
			return;
		}

		var frame = null;

		function paintPreview() {
			if (!preview) {
				return;
			}

			preview.innerHTML = '';

			if (input.value) {
				var img = document.createElement('img');
				img.src = input.value;
				img.alt = '';
				preview.appendChild(img);
			}
		}

		button.addEventListener('click', function () {
			if (!frame) {
				frame = window.wp.media({
					title: button.textContent,
					button: { text: button.textContent },
					library: { type: 'image' },
					multiple: false
				});

				frame.on('select', function () {
					var attachment = frame.state().get('selection').first().toJSON();
					input.value = attachment.url || '';
					paintPreview();
				});
			}

			frame.open();
		});

		input.addEventListener('change', paintPreview);
	}

	Array.prototype.forEach.call(document.querySelectorAll('[data-ccp-logo-field]'), initLogoField);
}());
