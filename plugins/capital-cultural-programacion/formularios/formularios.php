<?php
/**
 * Formularios de Capital Cultural, dentro del plugin de Programación.
 *
 * Hasta la 3.10 eran un plugin aparte ("Capital Cultural – Formularios", cc-forms 0.2.0).
 * Usan las mismas tablas (cc_ccf_*), opciones, roles y la misma ruta REST (cc-forms/v1),
 * así que al pasar de uno al otro no se pierde ningún formulario ni ninguna respuesta.
 *
 * @package CapitalCulturalProgramacion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Con el plugin viejo activo, sus clases se cargan después que estas y chocarían: se espera a que lo desactiven.
if ( defined( 'CCF_VERSION' ) || in_array( 'cc-forms/cc-forms.php', (array) get_option( 'active_plugins', array() ), true ) ) {
	add_action(
		'admin_notices',
		static function () {
			if ( current_user_can( 'activate_plugins' ) ) {
				echo '<div class="notice notice-warning"><p><strong>Los formularios ya vienen dentro de Capital Cultural – Programación.</strong> Desactivá y borrá el plugin "Capital Cultural – Formularios": los formularios, las respuestas y los ajustes se mantienen, y los enlaces siguen andando.</p></div>';
			}
		}
	);
	return;
}

define( 'CCF_VERSION', CCP_VERSION );
define( 'CCF_DB_VERSION', 1 );
define( 'CCF_DIR', __DIR__ . '/' );
define( 'CCF_URL', plugin_dir_url( __FILE__ ) );

require_once CCF_DIR . 'includes/class-ccf-schema.php';
require_once CCF_DIR . 'includes/class-ccf-turnos.php';
require_once CCF_DIR . 'includes/class-ccf-install.php';
require_once CCF_DIR . 'includes/class-ccf-forms.php';
require_once CCF_DIR . 'includes/class-ccf-mailer.php';
require_once CCF_DIR . 'includes/class-ccf-submit.php';
require_once CCF_DIR . 'includes/class-ccf-front.php';
require_once CCF_DIR . 'includes/class-ccf-admin.php';

// Desinstalar el plugin nunca borra respuestas: uninstall.php no toca las tablas cc_ccf_*.
add_action( 'plugins_loaded', array( 'CCF_Install', 'maybe_upgrade' ) );
add_action( 'init', array( 'CCF_Front', 'init' ) );
add_action( 'rest_api_init', array( 'CCF_Submit', 'routes' ) );
if ( is_admin() ) {
	CCF_Admin::init();
}
