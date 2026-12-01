import { useId } from 'react'
import { stufenText } from '../daten/katalog.ts'
import type { Ziel } from '../typen/freigabe.ts'
import type { Pruefergebnis } from '../utils/pruefung.ts'

interface FreigabeanzeigeProps {
  ergebnis: Pruefergebnis
  titel?: string
  ziel?: Ziel
}

// Texte wie in zeigeErgebnis aus ESA 1
function entscheidungText(ergebnis: Pruefergebnis, ziel: Ziel): string {
  if (ergebnis.keineAuswahl) {
    return 'Gesperrt: Kein Eintrag ausgewählt.'
  }
  if (ergebnis.erlaubt && ziel === 'lokal') {
    return 'Erlaubt: Lokal dürfen alle Einträge verwendet werden.'
  }
  if (ergebnis.erlaubt) {
    return 'Erlaubt: Alle ausgewählten Einträge sind extern freigegeben.'
  }
  return 'Gesperrt: Nicht alle Einträge sind extern freigegeben.'
}

export default function Freigabeanzeige({
  ergebnis,
  titel = 'Freigabe',
  ziel = 'extern',
}: FreigabeanzeigeProps) {
  // Der Prüfbericht zeigt die Anzeige zweimal, deshalb keine feste id
  const id = useId()

  return (
    // aria-live: Screenreader lesen Änderungen an der Entscheidung vor
    <section aria-labelledby={id} aria-live="polite">
      <h3 id={id}>{titel}</h3>
      {/* Die Farbe ergänzt nur den Text „Erlaubt“ bzw. „Gesperrt“, die Info hängt nicht allein an ihr */}
      <p className={ergebnis.erlaubt ? 'entscheidung erlaubt' : 'entscheidung gesperrt'}>
        {entscheidungText(ergebnis, ziel)}
      </p>
      <p>
        Höchste Stufe:{' '}
        <strong>{ergebnis.hoechsteStufe ? stufenText[ergebnis.hoechsteStufe] : '–'}</strong>
      </p>
      <h4>Blockierende Einträge</h4>
      <ul>
        {ergebnis.blockierende.length > 0 ? (
          ergebnis.blockierende.map((eintrag) => <li key={eintrag.id}>{eintrag.titel}</li>)
        ) : (
          <li>keine</li>
        )}
      </ul>
    </section>
  )
}
