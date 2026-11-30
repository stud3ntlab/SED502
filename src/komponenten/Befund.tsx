import { useId } from 'react'
import { details } from '../daten/katalog.ts'
import type { AIStatus } from '../hooks/useAI.ts'
import type { Eintrag } from '../typen/freigabe.ts'

interface BefundProps {
  eintrag: Eintrag
  modell: string
  ki: AIStatus
}

// Reine Anzeige, die gleiche Komponente für Befund 1, Befund 2 und die Gegenprüfung
export default function Befund({ eintrag, modell, ki }: BefundProps) {
  // Die Komponente kommt dreimal vor, useId gibt jeder Überschrift eine eigene id
  const id = useId()

  return (
    // aria-busy statt aria-live: Sonst liest der Screenreader jedes Wortstück einzeln vor
    <section aria-labelledby={id} aria-busy={ki.isStreaming}>
      <h3 id={id}>{eintrag.titel}</h3>
      <p>Modell: {modell}</p>
      <p>{details(eintrag)}</p>
      {ki.fehler && <p role="alert">{ki.fehler}</p>}
      {ki.text !== '' && <p className="befund-text">{ki.text}</p>}
      {ki.text === '' && !ki.fehler && (
        <p>{ki.isStreaming ? 'Wartet auf Antwort …' : 'Noch kein Ergebnis.'}</p>
      )}
    </section>
  )
}
