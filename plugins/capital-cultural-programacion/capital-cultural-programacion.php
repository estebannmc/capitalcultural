<?php
/**
 * Plugin Name: Capital Cultural – Programación
 * Plugin URI: https://www.santafeciudad.gov.ar/capitalcultural/
 * Description: Programación, espacios culturales y formularios de la Secretaría de Cultura de Santa Fe. Propuestas de museos, teatros, centros culturales, bibliotecas y salas; la ficha de cada espacio con horarios, contacto y mapa; y formularios propios por etapas, con cupo, vigencia y aviso de la Ley 25.326, que reemplazan a Google Forms. Las respuestas quedan en el servidor de la Municipalidad y se exportan a Excel o CSV.
 * Version: 3.12.0
 * Author: Esteban Maximiliano Córdoba · Secretaría de Cultura, Municipalidad de Santa Fe
 * Text Domain: capital-cultural-programacion
 * Domain Path: /languages
 * Requires at least: 6.5
 * Requires PHP: 8.1
 *
 * @package CapitalCulturalProgramacion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CCP_VERSION', '3.12.0' );
define( 'CCP_PLUGIN_FILE', __FILE__ );
define( 'CCP_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'CCP_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'CCP_PLUGIN_BASENAME', plugin_basename( __FILE__ ) );

require_once CCP_PLUGIN_DIR . 'includes/class-ccp-admin-notices.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-date-formatter.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-status.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-settings.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-share.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-assets.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-taxonomies.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-post-type.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-meta-boxes.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-shortcodes.php';
require_once CCP_PLUGIN_DIR . 'formularios/includes/class-ccf-turnos.php'; // Puro, sin choques con el plugin viejo: lo usa también la ficha.
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-espacio-ficha.php';
require_once CCP_PLUGIN_DIR . 'includes/class-ccp-plugin.php';
require_once CCP_PLUGIN_DIR . 'formularios/formularios.php';

register_activation_hook(
	__FILE__,
	static function () {
		\CapitalCultural\Programacion\CCP_Plugin::activate();
	}
);

\CapitalCultural\Programacion\CCP_Plugin::instance()->init();
