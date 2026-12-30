<?php
/**
 * Ficha de cada espacio cultural: dirección, contacto y horarios en un solo lugar.
 *
 * Los datos viven en el término de la taxonomía cc_espacio (meta "ccp_ficha") y alimentan
 * el bloque "Visitá…" de la página de cada espacio con el shortcode [cc_espacio_visita].
 * Más adelante, los formularios toman de acá el contacto y los horarios para los turnos.
 *
 * @package CapitalCulturalProgramacion
 */

namespace CapitalCultural\Programacion;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Datos de la ficha, su edición en el panel y el bloque público.
 */
final class CCP_Espacio_Ficha {
	public const META = 'ccp_ficha';

	private const NONCE = 'ccp_ficha_nonce';

	/** Nombres de los días, con lunes = 1 como en ISO 8601. En plural los que cambian. */
	private const DIAS = array(
		1 => 'lunes',
		2 => 'martes',
		3 => 'miércoles',
		4 => 'jueves',
		5 => 'viernes',
		6 => 'sábados',
		7 => 'domingos',
	);

	private const MESES = array( 1 => 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre' );

	/**
	 * Registers hooks.
	 */
	public function init(): void {
		add_action( CCP_Taxonomies::TAX_ESPACIO . '_edit_form_fields', array( $this, 'render_fields' ), 20 );
		add_action( 'edited_' . CCP_Taxonomies::TAX_ESPACIO, array( $this, 'save' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'admin_assets' ) );
		add_action( 'wp_enqueue_scripts', array( $this, 'register_frontend' ) );
		add_shortcode( 'cc_espacio_visita', array( $this, 'shortcode' ) );
		add_action( 'admin_menu', array( $this, 'feriados_menu' ) );
	}

	/* ------------------------------------------------------------------ datos */

	/**
	 * Valores vacíos de una ficha.
	 *
	 * @return array<string,mixed>
	 */
	public static function defaults(): array {
		return array(
			'corto'     => '',
			'direccion' => '',
			'lat'       => '',
			'lng'       => '',
			'correo'    => '',
			'telefono'  => '',
			'whatsapp'  => '',
			'entrada'   => 'Libre y gratuita.',
			'grupos'    => '',
			'franjas'   => array(),
			'notas'     => array(),
			'cupo'      => 0,
			'duracion'  => 60,
			'cierres'   => array(),
		);
	}

	/**
	 * Ficha de un espacio por su slug o su término.
	 *
	 * @param string|\WP_Term $espacio Slug o término.
	 * @return array<string,mixed>|null
	 */
	public static function get( $espacio ): ?array {
		$term = $espacio instanceof \WP_Term ? $espacio : get_term_by( 'slug', (string) $espacio, CCP_Taxonomies::TAX_ESPACIO );
		if ( ! $term ) {
			return null;
		}
		$ficha = get_term_meta( $term->term_id, self::META, true );
		return array_merge( self::defaults(), is_array( $ficha ) ? $ficha : array(), array( 'nombre' => $term->name, 'slug' => $term->slug ) );
	}

	/**
	 * Limpia lo que llega del formulario del panel.
	 *
	 * @param array<string,mixed> $raw Datos crudos.
	 * @return array<string,mixed>
	 */
	public static function sanitize( array $raw ): array {
		$text  = static fn( $k ) => sanitize_text_field( (string) ( $raw[ $k ] ?? '' ) );
		$coord = static function ( $v, float $max ): string {
			$v = str_replace( ',', '.', trim( (string) $v ) );
			return is_numeric( $v ) && abs( (float) $v ) <= $max ? (string) round( (float) $v, 6 ) : '';
		};

		$franjas = array();
		foreach ( (array) ( $raw['franjas'] ?? array() ) as $f ) {
			$rangos = self::parse_rangos( (string) ( $f['rangos'] ?? '' ) );
			$dias   = array_values( array_intersect( array_map( 'intval', (array) ( $f['dias'] ?? array() ) ), array_keys( self::DIAS ) ) );
			$fer    = ! empty( $f['feriados'] );
			if ( ! $rangos || ( ! $dias && ! $fer ) ) {
				continue; // Una franja sin horario o sin días no sirve ni para mostrar ni para turnos.
			}
			$desde     = (int) ( $f['mes_desde'] ?? 0 );
			$hasta     = (int) ( $f['mes_hasta'] ?? 0 );
			$franjas[] = array(
				'titulo'   => sanitize_text_field( (string) ( $f['titulo'] ?? '' ) ) ?: 'Horario',
				'dias'     => $dias,
				'feriados' => $fer,
				'meses'    => ( $desde >= 1 && $desde <= 12 && $hasta >= 1 && $hasta <= 12 ) ? array( $desde, $hasta ) : array(),
				'rangos'   => $rangos,
			);
		}

		$notas = array();
		foreach ( (array) ( $raw['notas'] ?? array() ) as $n ) {
			$texto = wp_kses( (string) ( $n['texto'] ?? '' ), array( 'a' => array( 'href' => true, 'target' => true, 'rel' => true ) ) );
			if ( '' !== trim( $texto ) ) {
				$notas[] = array( 'titulo' => sanitize_text_field( (string) ( $n['titulo'] ?? '' ) ), 'texto' => trim( $texto ) );
			}
		}

		return array(
			'corto'     => $text( 'corto' ),
			'direccion' => $text( 'direccion' ),
			'lat'       => $coord( $raw['lat'] ?? '', 90 ),
			'lng'       => $coord( $raw['lng'] ?? '', 180 ),
			'correo'    => sanitize_email( (string) ( $raw['correo'] ?? '' ) ),
			'telefono'  => $text( 'telefono' ),
			'whatsapp'  => preg_replace( '/\D/', '', (string) ( $raw['whatsapp'] ?? '' ) ),
			'entrada'   => $text( 'entrada' ),
			'grupos'    => $text( 'grupos' ),
			'franjas'   => $franjas,
			'notas'     => $notas,
			'cupo'      => max( 0, (int) ( $raw['cupo'] ?? 0 ) ),
			'duracion'  => max( 15, min( 480, (int) ( $raw['duracion'] ?? 60 ) ) ),
			'cierres'   => \CCF_Turnos::parse_fechas( (string) ( $raw['cierres'] ?? '' ) ),
		);
	}

	/**
	 * "9:30-12:30, 15:30-19" o "9:30 a 12:30 y 15:30 a 19" → [["09:30","12:30"],["15:30","19:00"]].
	 *
	 * @return array<int,array{0:string,1:string}>
	 */
	public static function parse_rangos( string $txt ): array {
		preg_match_all( '/(\d{1,2})(?:[:.](\d{2}))?\s*(?:-|–|a)\s*(\d{1,2})(?:[:.](\d{2}))?/u', $txt, $m, PREG_SET_ORDER );
		$out = array();
		foreach ( $m as $r ) {
			$desde = sprintf( '%02d:%02d', (int) $r[1], (int) ( $r[2] ?? 0 ) );
			$hasta = sprintf( '%02d:%02d', (int) $r[3], (int) ( $r[4] ?? 0 ) );
			if ( $desde < $hasta && $hasta <= '24:00' && (int) ( $r[2] ?? 0 ) < 60 && (int) ( $r[4] ?? 0 ) < 60 ) {
				$out[] = array( $desde, $hasta );
			}
		}
		return $out;
	}

	/* --------------------------------------------------------- texto de la ficha */

	/** "09:30" → "9:30", "16:00" → "16". */
	private static function hora( string $h ): string {
		[ $hh, $mm ] = explode( ':', $h );
		return (int) $hh . ( '00' === $mm ? '' : ':' . $mm );
	}

	/**
	 * Días en palabras: "Miércoles a domingos y feriados", "Martes, jueves y sábados", "Feriados".
	 *
	 * @param int[] $dias Días ISO.
	 */
	public static function dias_texto( array $dias, bool $feriados ): string {
		$dias = array_values( array_unique( $dias ) );
		sort( $dias );
		if ( ! $dias ) {
			return $feriados ? 'Feriados' : '';
		}
		$n     = count( $dias );
		$corre = $n >= 3 && end( $dias ) - $dias[0] === $n - 1;
		if ( $corre ) {
			$t = self::DIAS[ $dias[0] ] . ' a ' . self::DIAS[ end( $dias ) ] . ( $feriados ? ' y feriados' : '' );
		} else {
			$items = array_map( static fn( $d ) => self::DIAS[ $d ], $dias );
			if ( $feriados ) {
				$items[] = 'feriados';
			}
			$t = count( $items ) > 1 ? implode( ', ', array_slice( $items, 0, -1 ) ) . ' y ' . end( $items ) : $items[0];
		}
		return mb_strtoupper( mb_substr( $t, 0, 1 ) ) . mb_substr( $t, 1 );
	}

	/**
	 * Una franja como oración: "Miércoles a viernes de 9 a 12:30 horas y de 15:30 a 19 horas."
	 * Las horas se escriben "horas" y no "h", para los lectores de pantalla.
	 *
	 * @param array<string,mixed> $f Franja.
	 */
	public static function franja_texto( array $f ): string {
		$horas = array_map( static fn( $r ) => 'de ' . self::hora( $r[0] ) . ' a ' . self::hora( $r[1] ) . ' horas', $f['rangos'] );
		return self::dias_texto( $f['dias'], ! empty( $f['feriados'] ) ) . ' ' . implode( ' y ', $horas ) . '.';
	}

	/** "de abril a octubre", o "" si es todo el año. */
	public static function meses_texto( array $meses ): string {
		return 2 === count( $meses ) ? 'de ' . self::MESES[ $meses[0] ] . ' a ' . self::MESES[ $meses[1] ] : '';
	}

	/**
	 * Filas de la ficha (título y texto), en orden: horarios, notas, entrada, dirección y contacto.
	 * El texto de las notas puede traer enlaces; el resto va escapado.
	 *
	 * @param array<string,mixed> $ficha Ficha.
	 * @return array<int,array{0:string,1:string}> Título y HTML.
	 */
	public static function filas( array $ficha ): array {
		$filas = array();
		foreach ( $ficha['franjas'] as $f ) {
			$last = count( $filas ) - 1;
			$txt  = esc_html( self::franja_texto( $f ) );
			if ( $last >= 0 && $filas[ $last ][0] === $f['titulo'] ) {
				$filas[ $last ][1] .= ' ' . $txt; // Varias franjas con el mismo título van en la misma fila.
			} else {
				$filas[] = array( $f['titulo'], $txt );
			}
		}
		foreach ( $ficha['notas'] as $n ) {
			$filas[] = array( $n['titulo'], $n['texto'] );
		}
		if ( $ficha['entrada'] ) {
			$filas[] = array( 'Entrada', esc_html( $ficha['entrada'] ) );
		}
		if ( $ficha['direccion'] ) {
			$filas[] = array( 'Dirección', esc_html( $ficha['direccion'] ) );
		}
		$medios = array();
		if ( $ficha['whatsapp'] ) {
			$medios[] = '<a href="https://wa.me/' . esc_attr( $ficha['whatsapp'] ) . '" target="_blank" rel="noopener">WhatsApp ' . esc_html( $ficha['telefono'] ) . '</a>';
		} elseif ( $ficha['telefono'] ) {
			$medios[] = '<a href="tel:' . esc_attr( preg_replace( '/[^\d+]/', '', $ficha['telefono'] ) ) . '">' . esc_html( $ficha['telefono'] ) . '</a>';
		}
		if ( $ficha['correo'] ) {
			$medios[] = '<a href="mailto:' . esc_attr( $ficha['correo'] ) . '">' . esc_html( $ficha['correo'] ) . '</a>';
		}
		if ( $medios || $ficha['grupos'] ) {
			$filas[] = array( $ficha['grupos'] ? 'Visitas educativas en grupo' : 'Contacto', trim( esc_html( $ficha['grupos'] ) . ( $ficha['grupos'] && $medios ? '<br>' : '' ) . implode( ' · ', $medios ) ) );
		}
		return $filas;
	}

	/* ------------------------------------------------------------------ panel */

	/**
	 * Carga el JS de las filas repetibles en la pantalla de edición de espacios.
	 */
	public function admin_assets(): void {
		$screen = get_current_screen();
		if ( ! $screen || 'term' !== $screen->base || CCP_Taxonomies::TAX_ESPACIO !== $screen->taxonomy ) {
			return;
		}
		wp_enqueue_script( 'ccp-espacio-admin', CCP_PLUGIN_URL . 'assets/js/espacio-admin.js', array(), CCP_VERSION, true );
	}

	/**
	 * Campos de la ficha en "Editar espacio cultural".
	 *
	 * @param \WP_Term $term Término.
	 */
	public function render_fields( \WP_Term $term ): void {
		$f = self::get( $term );
		wp_nonce_field( 'ccp_ficha_' . $term->term_id, self::NONCE );
		$row = static function ( string $id, string $label, string $control, string $help = '' ): void {
			echo '<tr class="form-field"><th scope="row"><label for="' . esc_attr( $id ) . '">' . esc_html( $label ) . '</label></th><td>' . $control . ( $help ? '<p class="description">' . esc_html( $help ) . '</p>' : '' ) . '</td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput -- el control se arma escapado.
		};
		$input = static fn( string $k, string $type = 'text', string $extra = '' ) => '<input type="' . $type . '" id="ccp-' . $k . '" name="ccp_ficha[' . $k . ']" value="' . esc_attr( (string) $f[ $k ] ) . '"' . $extra . '>';
		?>
		<tr class="ccp-ficha-sep"><th colspan="2"><h2>Ficha del espacio</h2><p class="description">Estos datos arman el bloque "Visitá…" de la página del espacio (shortcode <code>[cc_espacio_visita espacio="<?php echo esc_html( $term->slug ); ?>"]</code>) y, más adelante, los turnos de los formularios.</p></th></tr>
		<?php
		$row( 'ccp-corto', 'Nombre corto', $input( 'corto' ), 'Completa el título "Visitá …". Por ejemplo: el Museo Sor Josefa.' );
		$row( 'ccp-direccion', 'Dirección', $input( 'direccion' ) );
		$row( 'ccp-lat', 'Ubicación en el mapa', $input( 'lat', 'text', ' class="small-text" inputmode="decimal" aria-label="Latitud" placeholder="Latitud, por ejemplo -31.651708"' ) . ' ' . $input( 'lng', 'text', ' class="small-text" inputmode="decimal" aria-label="Longitud" placeholder="Longitud, por ejemplo -60.708076"' ), 'Latitud y longitud. En Google Maps: clic derecho sobre el lugar y se copian. Sin ubicación, la ficha va sin mapa.' );
		$row( 'ccp-correo', 'Correo', $input( 'correo', 'email' ), 'Recibe las consultas y, más adelante, los avisos de los formularios del espacio.' );
		$row( 'ccp-telefono', 'Teléfono', $input( 'telefono' ), 'Como se lee: +54 9 342 511-8392 o (0342) 460-1575.' );
		$row( 'ccp-whatsapp', 'WhatsApp', $input( 'whatsapp', 'text', ' inputmode="numeric" placeholder="Por ejemplo: 5493425118392"' ), 'Solo si el teléfono tiene WhatsApp: el número completo, sin espacios ni signos.' );
		$row( 'ccp-entrada', 'Entrada', $input( 'entrada' ) );
		$row( 'ccp-grupos', 'Visitas educativas en grupo', $input( 'grupos' ), 'Por ejemplo: Pedí turno por correo.' );
		$row(
			'ccp-cierres',
			'Fechas en que cierra',
			'<textarea id="ccp-cierres" name="ccp_ficha[cierres]" rows="3" class="large-text" placeholder="24/12/2026 a 06/01/2027">' . esc_textarea( implode( "\n", array_map( static fn( $c ) => $c[0] === $c[1] ? self::fecha( $c[0] ) : self::fecha( $c[0] ) . ' a ' . self::fecha( $c[1] ), (array) $f['cierres'] ) ) ) . '</textarea>',
			'Una fecha o un período por línea, por ejemplo 24/12/2026 a 06/01/2027. Esos días no se ofrecen turnos. Los feriados se cargan una sola vez para todos en Programación Cultural > Feriados.'
		);
		$row( 'ccp-cupo', 'Visitas guiadas', $input( 'cupo', 'number', ' class="small-text" min="0"' ) . ' personas por visita, de ' . $input( 'duracion', 'number', ' class="small-text" min="15" step="5"' ) . ' minutos', 'Para los turnos de los formularios. Entre una visita y la siguiente quedan 15 minutos libres.' );
		?>
		<tr class="form-field"><th scope="row">Horarios</th><td>
			<p class="description">Una franja por cada horario. Las que llevan el mismo título se muestran juntas. El texto de la ficha se arma solo.</p>
			<div class="ccp-filas" data-ccp-filas="franjas">
				<?php foreach ( $f['franjas'] as $i => $franja ) { self::franja_row( (string) $i, $franja ); } ?>
			</div>
			<template data-ccp-modelo="franjas"><?php self::franja_row( '__i__', array() ); ?></template>
			<p><button type="button" class="button" data-ccp-agregar="franjas">+ Agregar franja</button></p>
		</td></tr>
		<tr class="form-field"><th scope="row">Notas</th><td>
			<p class="description">Filas de texto libre que van debajo de los horarios: "Según cada muestra", el cupo de las visitas, "Cerrado". Admite enlaces.</p>
			<div class="ccp-filas" data-ccp-filas="notas">
				<?php foreach ( $f['notas'] as $i => $nota ) { self::nota_row( (string) $i, $nota ); } ?>
			</div>
			<template data-ccp-modelo="notas"><?php self::nota_row( '__i__', array() ); ?></template>
			<p><button type="button" class="button" data-ccp-agregar="notas">+ Agregar nota</button></p>
		</td></tr>
		<tr class="form-field"><th scope="row">Así se ve en la ficha</th><td>
			<?php $filas = self::filas( $f ); ?>
			<?php if ( ! $filas ) : ?>
				<p class="description">Todavía no hay datos para mostrar.</p>
			<?php else : ?>
				<dl class="ccp-ficha-vista">
					<?php foreach ( $filas as $fila ) : ?>
						<dt><?php echo esc_html( $fila[0] ); ?></dt><dd><?php echo wp_kses_post( $fila[1] ); ?></dd>
					<?php endforeach; ?>
				</dl>
				<p class="description">Se actualiza al guardar.</p>
			<?php endif; ?>
		</td></tr>
		<?php
	}

	/**
	 * Una franja horaria editable.
	 *
	 * @param string              $i Índice.
	 * @param array<string,mixed> $f Franja.
	 */
	private static function franja_row( string $i, array $f ): void {
		$n      = 'ccp_ficha[franjas][' . $i . ']';
		$dias   = $f['dias'] ?? array();
		$meses  = $f['meses'] ?? array();
		$rangos = implode( ', ', array_map( static fn( $r ) => self::hora( $r[0] ) . '-' . self::hora( $r[1] ), $f['rangos'] ?? array() ) );
		$sel    = static function ( string $name, int $val, string $label ) {
			$o = '<option value="0">Todo el año</option>';
			foreach ( self::MESES as $k => $m ) {
				$o .= '<option value="' . $k . '"' . selected( $val, $k, false ) . '>' . esc_html( ucfirst( $m ) ) . '</option>';
			}
			return '<select name="' . esc_attr( $name ) . '" aria-label="' . esc_attr( $label ) . '">' . $o . '</select>';
		};
		?>
		<fieldset class="ccp-fila">
			<legend class="screen-reader-text">Franja horaria</legend>
			<p><label>Título <input type="text" name="<?php echo esc_attr( $n ); ?>[titulo]" value="<?php echo esc_attr( $f['titulo'] ?? '' ); ?>" placeholder="Mañana, Tarde de abril a octubre…"></label></p>
			<p class="ccp-dias">
				<?php foreach ( self::DIAS as $k => $d ) : ?>
					<label><input type="checkbox" name="<?php echo esc_attr( $n ); ?>[dias][]" value="<?php echo (int) $k; ?>" <?php checked( in_array( $k, $dias, true ) ); ?>> <?php echo esc_html( ucfirst( $d ) ); ?></label>
				<?php endforeach; ?>
				<label><input type="checkbox" name="<?php echo esc_attr( $n ); ?>[feriados]" value="1" <?php checked( ! empty( $f['feriados'] ) ); ?>> Feriados</label>
			</p>
			<p><label>Horario <input type="text" name="<?php echo esc_attr( $n ); ?>[rangos]" value="<?php echo esc_attr( $rangos ); ?>" placeholder="9:30-12:30, 15:30-19"></label></p>
			<p>Meses: <?php echo $sel( $n . '[mes_desde]', (int) ( $meses[0] ?? 0 ), 'Desde el mes' ); // phpcs:ignore WordPress.Security.EscapeOutput ?> a <?php echo $sel( $n . '[mes_hasta]', (int) ( $meses[1] ?? 0 ), 'Hasta el mes' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
			<p><button type="button" class="button-link ccp-quitar" data-ccp-quitar>Quitar franja</button></p>
		</fieldset>
		<?php
	}

	/**
	 * Una nota editable.
	 *
	 * @param string              $i Índice.
	 * @param array<string,mixed> $nota Nota.
	 */
	private static function nota_row( string $i, array $nota ): void {
		$n = 'ccp_ficha[notas][' . $i . ']';
		?>
		<fieldset class="ccp-fila">
			<legend class="screen-reader-text">Nota</legend>
			<p><label>Título <input type="text" name="<?php echo esc_attr( $n ); ?>[titulo]" value="<?php echo esc_attr( $nota['titulo'] ?? '' ); ?>" placeholder="Visitas guiadas"></label></p>
			<p><label>Texto <textarea name="<?php echo esc_attr( $n ); ?>[texto]" rows="2"><?php echo esc_textarea( $nota['texto'] ?? '' ); ?></textarea></label></p>
			<p><button type="button" class="button-link ccp-quitar" data-ccp-quitar>Quitar nota</button></p>
		</fieldset>
		<?php
	}

	/**
	 * Guarda la ficha al actualizar el espacio.
	 *
	 * @param int $term_id Término.
	 */
	public function save( int $term_id ): void {
		if ( ! isset( $_POST[ self::NONCE ], $_POST['ccp_ficha'] )
			|| ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST[ self::NONCE ] ) ), 'ccp_ficha_' . $term_id )
			|| ! current_user_can( 'edit_term', $term_id ) ) {
			return;
		}
		update_term_meta( $term_id, self::META, self::sanitize( (array) wp_unslash( $_POST['ccp_ficha'] ) ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- se limpia en sanitize().
	}

	/**
	 * Carga las fichas iniciales (data/fichas-iniciales.json) en los espacios que todavía no tienen.
	 * Nunca pisa una ficha cargada desde el panel.
	 */
	public static function seed(): void {
		$file = CCP_PLUGIN_DIR . 'data/fichas-iniciales.json';
		$data = is_readable( $file ) ? json_decode( (string) file_get_contents( $file ), true ) : null; // phpcs:ignore WordPress.WP.AlternativeFunctions
		foreach ( (array) $data as $slug => $ficha ) {
			$term = get_term_by( 'slug', $slug, CCP_Taxonomies::TAX_ESPACIO );
			if ( $term && ! get_term_meta( $term->term_id, self::META, true ) ) {
				update_term_meta( $term->term_id, self::META, array_merge( self::defaults(), $ficha ) );
			}
		}
	}

	/* --------------------------------------------------------------- feriados */

	public const FERIADOS = 'ccp_feriados';

	/** "2026-12-24" → "24/12/2026". */
	private static function fecha( string $ymd ): string {
		return implode( '/', array_reverse( explode( '-', $ymd ) ) );
	}

	/**
	 * Feriados cargados, como fechas Y-m-d. La primera vez trae los nacionales de fecha fija de este año y el que viene.
	 *
	 * @return string[]
	 */
	public static function feriados(): array {
		$list = get_option( self::FERIADOS, null );
		if ( ! is_array( $list ) ) {
			$list = array();
			foreach ( array( (int) wp_date( 'Y' ), (int) wp_date( 'Y' ) + 1 ) as $y ) {
				foreach ( array( '01-01', '03-24', '04-02', '05-01', '05-25', '06-20', '07-09', '12-08', '12-25' ) as $md ) {
					$list[] = "$y-$md";
				}
			}
		}
		return $list;
	}

	/**
	 * Pantalla Programación Cultural > Feriados.
	 */
	public function feriados_menu(): void {
		add_submenu_page( 'edit.php?post_type=' . CCP_Post_Type::POST_TYPE, 'Feriados', 'Feriados', 'manage_categories', 'ccp-feriados', array( $this, 'feriados_page' ) );
	}

	/**
	 * Lista de feriados para los turnos de visita de todos los espacios.
	 */
	public function feriados_page(): void {
		if ( isset( $_POST['ccp_feriados'] ) && check_admin_referer( 'ccp_feriados' ) && current_user_can( 'manage_categories' ) ) {
			$fechas = array();
			foreach ( \CCF_Turnos::parse_fechas( sanitize_textarea_field( wp_unslash( $_POST['ccp_feriados'] ) ) ) as $c ) {
				for ( $d = $c[0]; $d <= $c[1]; $d = gmdate( 'Y-m-d', strtotime( $d . ' +1 day' ) ) ) {
					$fechas[] = $d;
				}
			}
			$fechas = array_values( array_unique( $fechas ) );
			sort( $fechas );
			update_option( self::FERIADOS, $fechas, false );
			echo '<div class="notice notice-success"><p>Feriados guardados.</p></div>';
		}
		?>
		<div class="wrap">
			<h1>Feriados</h1>
			<p>Valen para los turnos de visita de todos los espacios: un feriado usa solo las franjas marcadas "Feriados" en la ficha de cada espacio, y si un espacio no tiene ninguna, ese día no ofrece turnos.</p>
			<p>Viene cargado con los feriados nacionales de fecha fija. Sumá cada año los trasladables, los de Carnaval y Semana Santa y los días no laborables, según el calendario oficial.</p>
			<form method="post">
				<?php wp_nonce_field( 'ccp_feriados' ); ?>
				<p><label for="ccp-feriados-lista"><strong>Una fecha por línea</strong> (por ejemplo 08/12/2026, o un período: 16/02/2026 a 17/02/2026)</label></p>
				<textarea id="ccp-feriados-lista" name="ccp_feriados" rows="18" class="large-text code" style="max-width:420px"><?php echo esc_textarea( implode( "\n", array_map( array( self::class, 'fecha' ), self::feriados() ) ) ); ?></textarea>
				<?php submit_button( 'Guardar feriados' ); ?>
			</form>
		</div>
		<?php
	}

	/* ---------------------------------------------------------------- público */

	/**
	 * Registra el CSS y el JS del bloque, que se cargan solo si la página lo usa.
	 */
	public function register_frontend(): void {
		wp_register_style( 'ccp-espacio', CCP_PLUGIN_URL . 'assets/css/espacio.css', array(), (string) filemtime( CCP_PLUGIN_DIR . 'assets/css/espacio.css' ) ); // La fecha como versión: Cloudflare guarda el archivo una semana.
		wp_register_script( 'ccp-espacio', CCP_PLUGIN_URL . 'assets/js/espacio.js', array(), CCP_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	}

	/**
	 * [cc_espacio_visita espacio="sor-josefa" titulo_propuestas="Propuestas del Museo"]: el bloque "Visitá…"
	 * con horarios, dirección, contacto y mapa; si se indica, después va el título de las propuestas.
	 *
	 * @param array<string,string>|string $atts Atributos.
	 */
	public function shortcode( $atts ): string {
		$atts  = shortcode_atts( array( 'espacio' => '', 'titulo_propuestas' => '' ), (array) $atts, 'cc_espacio_visita' );
		$ficha = self::get( sanitize_title( $atts['espacio'] ) );
		if ( ! $ficha ) {
			return current_user_can( 'edit_posts' ) ? '<p><strong>[cc_espacio_visita]:</strong> no existe el espacio "' . esc_html( $atts['espacio'] ) . '".</p>' : '';
		}
		wp_enqueue_style( 'ccp-espacio' );
		$mapa = '' !== $ficha['lat'] && '' !== $ficha['lng'];
		if ( $mapa ) {
			wp_enqueue_script( 'ccp-espacio' );
		}

		$id     = 'ccp-visita-' . $ficha['slug'];
		$nombre = esc_attr( $ficha['nombre'] );
		$titulo = 'Visitá ' . ( $ficha['corto'] ?: $ficha['nombre'] );
		$out    = '<div class="ccp-visita-wrap"><section class="ccp-visita' . ( $mapa ? '' : ' ccp-visita--solo' ) . '" aria-labelledby="' . esc_attr( $id ) . '"><div>';
		$out   .= '<h2 class="ccp-visita__titulo" id="' . esc_attr( $id ) . '"><i class="ccp-visita__barra" aria-hidden="true"></i>' . esc_html( $titulo ) . '</h2><dl class="ccp-visita__datos">';
		foreach ( self::filas( $ficha ) as $fila ) {
			$out .= '<div><dt>' . esc_html( $fila[0] ) . '</dt><dd>' . wp_kses_post( $fila[1] ) . '</dd></div>';
		}
		$out .= '</dl></div>';
		if ( $mapa ) {
			$punto = rawurlencode( $ficha['lat'] . ',' . $ficha['lng'] );
			$datos = 'data-lat="' . esc_attr( $ficha['lat'] ) . '" data-lng="' . esc_attr( $ficha['lng'] ) . '" data-nombre="' . $nombre . '"';
			// Google Maps por defecto; espacio.js los cambia por la app de mapas del celular.
			$out .= '<div class="ccp-mapa"><div class="ccp-mapa__lienzo" data-ccp-mapa ' . $datos . ' role="region" aria-label="Mapa de ubicación de ' . $nombre . '"></div>'
				. '<p class="ccp-mapa__enlaces"><a href="' . esc_url( 'https://www.google.com/maps/search/?api=1&query=' . $punto ) . '" target="_blank" rel="noopener" data-ccp-ver ' . $datos . '>Ver en mapa</a>'
				. '<a href="' . esc_url( 'https://www.google.com/maps/dir/?api=1&destination=' . $punto ) . '" target="_blank" rel="noopener" data-ccp-llegar ' . $datos . '>Cómo llegar</a></p></div>';
		}
		$out .= '</section>';
		// En las páginas de Museos y Salas, el título de las propuestas va debajo del bloque y arriba del shortcode del espacio.
		if ( '' !== $atts['titulo_propuestas'] ) {
			$out .= '<h2 class="ccp-visita__titulo ccp-propuestas-titulo"><i class="ccp-visita__barra" aria-hidden="true"></i>' . esc_html( $atts['titulo_propuestas'] ) . '</h2>';
		}
		return $out . '</div>';
	}
}
