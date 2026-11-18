<?php
/**
 * Shareable links for proposals.
 *
 * @package CapitalCulturalProgramacion
 */

namespace CapitalCultural\Programacion;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Builds the link used by the share button.
 *
 * Proposals are not public posts: they only exist inside the page where the
 * shortcode runs. So the shared link is that page plus an anchor, and the
 * frontend script opens the matching modal when it finds that anchor.
 */
final class CCP_Share {
	/**
	 * Returns the anchor that identifies a proposal.
	 *
	 * @param int $post_id Proposal ID.
	 */
	public static function anchor( int $post_id ): string {
		return 'ccp-propuesta-' . $post_id;
	}

	/**
	 * Tells whether a proposal offers the story image when sharing.
	 *
	 * Viene apagado: la imagen para historias se habilita propuesta por
	 * propuesta, cuando la foto da para publicarse así. Sin el dato
	 * guardado, que es el caso de todo lo cargado hasta ahora, vale el no.
	 *
	 * @param int $post_id Proposal ID.
	 */
	public static function historia_habilitada( int $post_id ): bool {
		return '1' === get_post_meta( $post_id, '_ccp_compartir_historia', true );
	}

	/**
	 * Returns the logo drawn on the shared image.
	 *
	 * Por defecto va el SVG oficial que viene con el plugin; si cargaron
	 * otro archivo en los ajustes, manda ese.
	 */
	public static function logo_url(): string {
		static $logo = null;

		if ( null === $logo ) {
			$settings = CCP_Settings::get();
			$subido   = (string) ( $settings['share_logo'] ?? '' );
			$logo     = '' !== $subido
				? $subido
				: CCP_PLUGIN_URL . 'assets/img/logo-municipalidad.svg';
		}

		return $logo;
	}

	/**
	 * Tells whether the shared image uses the logo bundled with the plugin.
	 */
	public static function logo_propio(): bool {
		$settings = CCP_Settings::get();

		return '' === (string) ( $settings['share_logo'] ?? '' );
	}

	/**
	 * Returns the shareable URL for a proposal.
	 *
	 * @param int $post_id Proposal ID.
	 */
	public static function permalink( int $post_id ): string {
		$base = '';

		if ( is_singular() ) {
			$queried = get_queried_object_id();

			if ( $queried ) {
				$base = (string) get_permalink( $queried );
			}
		}

		if ( '' === $base ) {
			$base = home_url( '/' );
		}

		return $base . '#' . self::anchor( $post_id );
	}
}
