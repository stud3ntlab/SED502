import type { Eintrag } from '../typen/freigabe.ts'
import { hoechsteStufe } from './pruefung.ts'

// KI-Ausgaben sind abgeleitetes Wissen: höchste Stufe der Quellen. Freigegeben nur, wenn ein Mensch
// sie freigibt und alle Quellen freigegeben sind.
export function abgeleitet(
  id: string,
  titel: string,
  quellen: Eintrag[],
  vomMenschFreigegeben: boolean,
): Eintrag {
  return {
    id,
    titel,
    stufe: hoechsteStufe(quellen) ?? 'sensitiv',
    externFreigegeben:
      vomMenschFreigegeben &&
      quellen.length > 0 &&
      quellen.every((quelle) => quelle.externFreigegeben),
  }
}
