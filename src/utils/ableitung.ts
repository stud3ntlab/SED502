import type { Eintrag } from '../typen/freigabe.ts'
import { hoechsteStufe } from './pruefung.ts'

// KI-Ausgaben sind abgeleitetes Wissen: höchste Stufe der Quellen, freigegeben nur, wenn alle Quellen es sind
export function abgeleitet(id: string, titel: string, quellen: Eintrag[]): Eintrag {
  return {
    id,
    titel,
    stufe: hoechsteStufe(quellen) ?? 'sensitiv',
    externFreigegeben: quellen.length > 0 && quellen.every((quelle) => quelle.externFreigegeben),
  }
}
