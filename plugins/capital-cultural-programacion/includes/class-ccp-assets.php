<?php
/**
 * Asset registration.
 *
 * @package CapitalCulturalProgramacion
 */

namespace CapitalCultural\Programacion;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers and enqueues plugin CSS and JavaScript.
 */
final class CCP_Assets {
	/**
	 * Registers hooks.
	 */
	public function init(): void {
		add_action( 'wp_enqueue_scripts', array( $this, 'register_frontend' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_admin' ) );
		add_filter( 'wp_get_attachment_image_attributes', array( $this, 'fix_modal_image_sizes' ), 20 );
		add_filter( 'wp_content_img_tag', array( $this, 'fix_modal_image_tag' ), 20 );
	}

	/**
	 * Keeps the modal image from falling back to the smallest copy.
	 *
	 * WordPress 6.7 antepone "auto" al atributo sizes de las imágenes
	 * diferidas. Con "auto" el navegador descarta el valor declarado y usa
	 * el ancho de maquetado del <img>; dentro del modal, que arranca con
	 * el atributo hidden, ese ancho es cero y termina eligiendo la copia
	 * más chica del srcset. De ahí el pixelado en escritorio.
	 *
	 * @param array<string,string> $attr Image attributes.
	 * @return array<string,string>
	 */
	public function fix_modal_image_sizes( array $attr ): array {
		if ( empty( $attr['sizes'] ) || empty( $attr['class'] ) ) {
			return $attr;
		}

		if ( false === strpos( (string) $attr['class'], 'ccp-modal__image' ) ) {
			return $attr;
		}

		$attr['sizes'] = (string) preg_replace( '/^\s*auto\s*,\s*/i', '', (string) $attr['sizes'] );

		return $attr;
	}

	/**
	 * Same fix, but sobre el HTML ya armado.
	 *
	 * WordPress agrega el "auto" en dos momentos distintos: al construir
	 * el <img> y, más tarde, recorriendo las etiquetas del contenido ya
	 * renderizado. El filtro de atributos no llega a ese segundo paso, que
	 * es el que terminaba ganando.
	 *
	 * @param string $tag Image tag.
	 */
	public function fix_modal_image_tag( string $tag ): string {
		if ( false === strpos( $tag, 'ccp-modal__image' ) ) {
			return $tag;
		}

		// El punto cubre la comilla simple o doble que abra el atributo.
		return (string) preg_replace( '/(\ssizes=.)\s*auto\s*,\s*/i', '$1', $tag );
	}

	/**
	 * Registers frontend assets without loading them globally.
	 */
	public function register_frontend(): void {
		wp_register_style(
			'ccp-frontend',
			CCP_PLUGIN_URL . 'assets/css/frontend.css',
			array(),
			CCP_VERSION
		);

		wp_register_script(
			'ccp-frontend',
			CCP_PLUGIN_URL . 'assets/js/frontend.js',
			array(),
			CCP_VERSION,
			true
		);
	}

	/**
	 * Enqueues frontend assets when a shortcode is rendered.
	 */
	public static function enqueue_frontend(): void {
		wp_enqueue_style( 'ccp-frontend' );
		wp_enqueue_script( 'ccp-frontend' );
	}

	/**
	 * Enqueues admin CSS on plugin screens.
	 *
	 * @param string $hook Current admin hook.
	 */
	public function enqueue_admin( string $hook ): void {
		$screen = get_current_screen();
		if ( ! $screen ) {
			return;
		}

		$is_plugin_screen = CCP_Post_Type::POST_TYPE === $screen->post_type
			|| false !== strpos( $screen->id, 'ccp-ayuda-shortcodes' )
			|| false !== strpos( $screen->id, 'ccp-ajustes-slider' )
			|| false !== strpos( $screen->id, CCP_Taxonomies::TAX_ESPACIO )
			|| false !== strpos( $screen->id, CCP_Taxonomies::TAX_CATEGORIA );

		if ( ! $is_plugin_screen ) {
			return;
		}

		wp_enqueue_style(
			'ccp-admin',
			CCP_PLUGIN_URL . 'assets/css/admin.css',
			array(),
			CCP_VERSION
		);

		// El selector de logo usa la biblioteca de medios, que sólo hace
		// falta en la pantalla de ajustes.
		if ( false !== strpos( $screen->id, 'ccp-ajustes-slider' ) ) {
			wp_enqueue_media();
			wp_enqueue_script(
				'ccp-admin',
				CCP_PLUGIN_URL . 'assets/js/admin.js',
				array(),
				CCP_VERSION,
				true
			);
		}
	}
}
