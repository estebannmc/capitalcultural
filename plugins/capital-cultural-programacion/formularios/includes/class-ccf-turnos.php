<?php
/**
 * Turnos de visita: qué horarios ofrece un espacio un día dado.
 *
 * PHP puro, sin WordPress, para probarlo con `php tests/run.php`. La ficha del espacio
 * (horarios, cupo, duración y cierres) sale de CCP_Espacio_Ficha; los feriados, de los ajustes.
 *
 * Reglas:
 * - Cuenta solo la franja de la época del año ("meses") que corresponde a esa fecha.
 * - Un feriado usa solo las franjas marcadas "feriados"; si no hay ninguna, ese día no hay turnos.
 * - Los turnos arrancan al abrir cada rango y se repiten cada "duración + 15 minutos", sin pasarse del cierre.
 * - Las fechas de cierre del espacio no tienen turnos.
 */

final class CCF_Turnos {

	const ENTRE = 15; // Minutos libres entre una visita y la siguiente, para acomodar y limpiar.

	private const DIAS  = [ 1 => 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo' ];
	private const MESES = [ 1 => 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre' ];

	/** Si el mes cae dentro de [desde, hasta], que puede pasar de un año al otro (noviembre a marzo). */
	public static function en_meses( int $mes, array $meses ): bool {
		if ( 2 !== count( $meses ) ) {
			return true;
		}
		[ $a, $b ] = array_map( 'intval', $meses );
		return $a <= $b ? ( $mes >= $a && $mes <= $b ) : ( $mes >= $a || $mes <= $b );
	}

	/** Si la fecha está dentro de alguno de los cierres [[desde, hasta], …]. */
	public static function cerrado( string $fecha, array $cierres ): bool {
		foreach ( $cierres as $c ) {
			if ( $fecha >= $c[0] && $fecha <= ( $c[1] ?? $c[0] ) ) {
				return true;
			}
		}
		return false;
	}

	/**
	 * Horas de inicio de los turnos de ese día, de menor a mayor: ["09:30", "10:45"].
	 *
	 * @param array    $ficha    Ficha del espacio: franjas, duracion, cierres.
	 * @param string   $fecha    Y-m-d.
	 * @param string[] $feriados Fechas Y-m-d.
	 */
	public static function horas( array $ficha, string $fecha, array $feriados ): array {
		$d = DateTime::createFromFormat( '!Y-m-d', $fecha );
		if ( ! $d || $d->format( 'Y-m-d' ) !== $fecha || self::cerrado( $fecha, $ficha['cierres'] ?? [] ) ) {
			return [];
		}
		$feriado = in_array( $fecha, $feriados, true );
		$dia     = (int) $d->format( 'N' );
		$mes     = (int) $d->format( 'n' );
		$dur     = max( 15, (int) ( $ficha['duracion'] ?? 60 ) );
		$horas   = [];
		foreach ( $ficha['franjas'] ?? [] as $f ) {
			if ( ! self::en_meses( $mes, $f['meses'] ?? [] ) ) {
				continue;
			}
			$vale = $feriado ? ! empty( $f['feriados'] ) : in_array( $dia, array_map( 'intval', $f['dias'] ?? [] ), true );
			if ( ! $vale ) {
				continue;
			}
			foreach ( $f['rangos'] as [ $desde, $hasta ] ) {
				$fin = self::min( $hasta );
				for ( $t = self::min( $desde ); $t + $dur <= $fin; $t += $dur + self::ENTRE ) {
					$horas[ sprintf( '%02d:%02d', intdiv( $t, 60 ), $t % 60 ) ] = true;
				}
			}
		}
		$horas = array_keys( $horas );
		sort( $horas );
		return $horas;
	}

	private static function min( string $hhmm ): int {
		[ $h, $m ] = array_map( 'intval', explode( ':', $hhmm ) );
		return $h * 60 + $m;
	}

	/** "2026-12-03 09:30" → "jueves 3 de diciembre de 2026, 9:30 horas". */
	public static function texto( string $valor ): string {
		$d = DateTime::createFromFormat( '!Y-m-d H:i', $valor );
		if ( ! $d ) {
			return $valor;
		}
		$m = $d->format( 'i' );
		return self::DIAS[ (int) $d->format( 'N' ) ] . ' ' . $d->format( 'j' ) . ' de ' . self::MESES[ (int) $d->format( 'n' ) ] . ' de ' . $d->format( 'Y' )
			. ', ' . $d->format( 'G' ) . ( '00' === $m ? '' : ':' . $m ) . ' horas';
	}

	/**
	 * "2026-12-24", "24/12/2026" o "2026-12-24 a 2027-01-06", una por línea → [["2026-12-24","2026-12-24"], …].
	 * Lo que no se entiende se ignora.
	 */
	public static function parse_fechas( string $txt ): array {
		$out = [];
		foreach ( preg_split( '/\R/', $txt ) as $linea ) {
			preg_match_all( '/(\d{4})-(\d{1,2})-(\d{1,2})|(\d{1,2})\/(\d{1,2})\/(\d{4})/', $linea, $m, PREG_SET_ORDER );
			$fechas = [];
			foreach ( $m as $x ) {
				$y        = $x[1] ?: $x[6];
				$mo       = $x[2] ?: $x[5];
				$da       = $x[3] ?: $x[4];
				$f        = sprintf( '%04d-%02d-%02d', $y, $mo, $da );
				$fechas[] = checkdate( (int) $mo, (int) $da, (int) $y ) ? $f : null;
			}
			$fechas = array_values( array_filter( $fechas ) );
			if ( $fechas ) {
				$out[] = [ $fechas[0], max( $fechas[0], $fechas[1] ?? $fechas[0] ) ];
			}
		}
		return $out;
	}
}
