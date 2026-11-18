<?php
/**
 * Programming modal template.
 *
 * @package CapitalCulturalProgramacion
 */

use CapitalCultural\Programacion\CCP_Date_Formatter;
use CapitalCultural\Programacion\CCP_Post_Type;
use CapitalCultural\Programacion\CCP_Share;
use CapitalCultural\Programacion\CCP_Status;
use CapitalCultural\Programacion\CCP_Taxonomies;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$post_id      = $post->ID;
$status       = CCP_Status::get_status( $post_id );
$category     = CCP_Taxonomies::get_first_term( $post_id, CCP_Taxonomies::TAX_CATEGORIA );
$date_text    = CCP_Date_Formatter::format_range(
	(string) get_post_meta( $post_id, '_ccp_fecha_inicio', true ),
	(string) get_post_meta( $post_id, '_ccp_fecha_fin', true )
);
$horarios     = (string) get_post_meta( $post_id, '_ccp_horarios', true );
$ubicacion    = (string) get_post_meta( $post_id, '_ccp_ubicacion', true );
$external_url = (string) get_post_meta( $post_id, '_ccp_enlace', true );
$button_text  = (string) get_post_meta( $post_id, '_ccp_texto_boton', true );
$title_id     = $modal_id . '-title';
/*
 * Las propuestas se cargan con el editor clásico: texto plano con saltos de
 * línea que dependen de wpautop. Cuando el shortcode corre dentro de una
 * página de bloques, WordPress saca wpautop de the_content mientras la
 * renderiza y la descripción salía toda corrida, así que se aplica a mano.
 */
$raw_content  = $post->post_content;
if ( ! has_blocks( $raw_content ) && false === has_filter( 'the_content', 'wpautop' ) ) {
	$raw_content = wpautop( $raw_content );
}
$content      = apply_filters( 'the_content', $raw_content );
$category_name = $category ? $category->name : '';
$space        = CCP_Taxonomies::get_first_term( $post_id, CCP_Taxonomies::TAX_ESPACIO );
$space_name   = $space ? $space->name : '';
$share_url    = CCP_Share::permalink( $post_id );
$share_image  = (string) get_the_post_thumbnail_url( $post_id, 'full' );
$share_logo   = CCP_Share::logo_url();
$share_historia = CCP_Share::historia_habilitada( $post_id );
/*
 * La ficha usa el recorte vertical propio. Si la imagen se subió antes de
 * que existiera ese tamaño, WordPress devuelve la original y el CSS la
 * recorta igual, así que no se rompe nada: sólo pesa más.
 */
$image        = get_the_post_thumbnail(
	$post_id,
	CCP_Post_Type::SIZE_FICHA,
	array(
		'class'    => 'ccp-modal__image',
		/*
		 * La columna de la imagen mide como mucho 440x560, pero el recorte
		 * es object-fit: cover: con una foto apaisada el navegador tiene
		 * que escalarla hasta que el ALTO cubra los 560, y para un 16:9 eso
		 * son casi 1000 px de ancho. Declarando 44vw pedia la mitad y la
		 * agrandaba, que es de donde salia el pixelado en escritorio.
		 */
		'sizes'    => '(max-width: 900px) 100vw, 560px',
		'loading'  => 'lazy',
		'decoding' => 'async',
	)
);
?>
<div id="<?php echo esc_attr( $modal_id ); ?>" class="ccp-modal" data-ccp-post="<?php echo esc_attr( (string) $post_id ); ?>" hidden>
	<div class="ccp-modal__overlay" data-ccp-close></div>
	<div class="ccp-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="<?php echo esc_attr( $title_id ); ?>" tabindex="-1">
		<button class="ccp-modal__close" type="button" aria-label="<?php esc_attr_e( 'Cerrar', 'capital-cultural-programacion' ); ?>" data-ccp-close>
			<span aria-hidden="true">&times;</span>
		</button>
		<div class="ccp-modal__media">
			<?php if ( $image ) : ?>
				<?php echo $image; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			<?php else : ?>
				<div class="ccp-modal__placeholder" role="img" aria-label="<?php echo esc_attr( get_the_title( $post_id ) ); ?>">
					<span><?php esc_html_e( 'Capital Cultural', 'capital-cultural-programacion' ); ?></span>
				</div>
			<?php endif; ?>
		</div>
		<div class="ccp-modal__body">
			<?php if ( $category_name ) : ?>
				<p class="ccp-modal__kicker"><?php echo esc_html( $category_name ); ?></p>
			<?php endif; ?>
			<h2 id="<?php echo esc_attr( $title_id ); ?>" class="ccp-modal__title"><?php echo esc_html( get_the_title( $post_id ) ); ?></h2>
			<?php if ( $space_name ) : ?>
				<p class="ccp-modal__espacio"><?php echo esc_html( $space_name ); ?></p>
			<?php endif; ?>
			<p class="ccp-modal__meta">
				<span class="ccp-estado ccp-estado--<?php echo esc_attr( $status['key'] ); ?>"><?php echo esc_html( $status['label'] ); ?></span>
				<?php if ( $date_text ) : ?>
					<span class="ccp-meta__sep" aria-hidden="true">·</span>
					<span class="ccp-meta__fecha"><?php echo esc_html( $date_text ); ?></span>
				<?php endif; ?>
			</p>
			<?php if ( $horarios || $ubicacion ) : ?>
				<dl class="ccp-modal__details">
					<?php if ( $horarios ) : ?>
						<div>
							<dt><?php esc_html_e( 'Horarios', 'capital-cultural-programacion' ); ?></dt>
							<dd><?php echo esc_html( $horarios ); ?></dd>
						</div>
					<?php endif; ?>
					<?php if ( $ubicacion ) : ?>
						<div>
							<dt><?php esc_html_e( 'Sala o ubicación', 'capital-cultural-programacion' ); ?></dt>
							<dd><?php echo esc_html( $ubicacion ); ?></dd>
						</div>
					<?php endif; ?>
				</dl>
			<?php endif; ?>
			<div class="ccp-modal__content">
				<?php echo wp_kses_post( $content ); ?>
			</div>
			<div class="ccp-modal__acciones">
				<?php if ( $external_url ) : ?>
					<a class="ccp-modal__button" href="<?php echo esc_url( $external_url ); ?>" target="_blank" rel="noopener noreferrer">
						<?php echo esc_html( $button_text ? $button_text : __( 'Más información', 'capital-cultural-programacion' ) ); ?>
					</a>
				<?php endif; ?>
				<div
					class="ccp-modal__compartir"
					data-ccp-share
					data-ccp-share-url="<?php echo esc_url( $share_url ); ?>"
					data-ccp-share-titulo="<?php echo esc_attr( get_the_title( $post_id ) ); ?>"
					data-ccp-share-categoria="<?php echo esc_attr( $category_name ); ?>"
					data-ccp-share-espacio="<?php echo esc_attr( $space_name ); ?>"
					data-ccp-share-estado="<?php echo esc_attr( $status['label'] ); ?>"
					data-ccp-share-fecha="<?php echo esc_attr( $date_text ); ?>"
					data-ccp-share-imagen="<?php echo esc_url( $share_image ); ?>"
					data-ccp-share-logo="<?php echo esc_url( $share_logo ); ?>"
					data-ccp-share-logo-propio="<?php echo CCP_Share::logo_propio() ? '1' : '0'; ?>"
					data-ccp-share-copiado="<?php esc_attr_e( 'Enlace copiado', 'capital-cultural-programacion' ); ?>"
					data-ccp-share-bajada="<?php esc_attr_e( 'Imagen descargada', 'capital-cultural-programacion' ); ?>"
					data-ccp-share-error="<?php esc_attr_e( 'No se pudo compartir', 'capital-cultural-programacion' ); ?>"
				>
					<?php if ( $share_historia ) : ?>
						<button class="ccp-modal__button ccp-modal__share" type="button" data-ccp-share-toggle aria-expanded="false" aria-haspopup="true">
							<span class="ccp-modal__share-texto"><?php esc_html_e( 'Compartir', 'capital-cultural-programacion' ); ?></span>
						</button>
						<div class="ccp-modal__share-menu" data-ccp-share-menu hidden>
							<button class="ccp-modal__share-opcion" type="button" data-ccp-share-accion="imagen">
								<?php esc_html_e( 'Imagen para historias', 'capital-cultural-programacion' ); ?>
							</button>
							<button class="ccp-modal__share-opcion" type="button" data-ccp-share-accion="enlace">
								<?php esc_html_e( 'Copiar enlace', 'capital-cultural-programacion' ); ?>
							</button>
						</div>
					<?php else : ?>
						<?php // Sin imagen para historias el menú sobra: el botón copia el enlace. ?>
						<button class="ccp-modal__button ccp-modal__share" type="button" data-ccp-share-accion="enlace"><?php esc_html_e( 'Compartir', 'capital-cultural-programacion' ); ?></button>
					<?php endif; ?>
				</div>
			</div>
		</div>
	</div>
</div>
