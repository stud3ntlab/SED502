import { Link, useSearchParams } from 'react-router-dom'
import Befund from '../komponenten/Befund.tsx'
import Dateiansicht from '../komponenten/Dateiansicht.tsx'
import { dateien } from '../daten/katalog.ts'
import { useAI } from '../hooks/useAI.ts'
import { useGithubDatei } from '../hooks/useGithubDatei.ts'
import type { Datei } from '../typen/freigabe.ts'
import { MODELL_A, MODELL_B } from '../utils/aiStream.ts'
import { befundPrompt, gegenpruefungPrompt } from '../utils/prompts.ts'

export default function Pruefbericht() {
  // Die Datei kommt aus der URL (?datei=wiki). Ein unbekannter Wert ergibt undefined.
  const [parameter] = useSearchParams()
  const datei = dateien.find((eintrag) => eintrag.id === parameter.get('datei'))
  const { datei: geladen, laedt, fehler } = useGithubDatei(datei?.pfad)

  // Drei Aufrufe, drei Zustände. Die Gegenprüfung läuft wieder mit Modell A.
  const a = useAI(MODELL_A)
  const b = useAI(MODELL_B)
  const gegen = useAI(MODELL_A)
  const laeuft = a.isStreaming || b.isStreaming || gegen.isStreaming

  // A und B laufen gleichzeitig. Die Gegenprüfung braucht beide Befunde und startet erst danach.
  async function pruefe(gewaehlt: Datei, text: string): Promise<void> {
    const prompt = befundPrompt(gewaehlt, text)
    const [befund1, befund2] = await Promise.all([a.starte(prompt), b.starte(prompt)])
    // Fehlt ein Befund (Fehler), gibt es nichts zu vergleichen
    if (befund1 === '' || befund2 === '') {
      return
    }
    await gegen.starte(gegenpruefungPrompt(gewaehlt, text, befund1, befund2))
  }

  // Die Hooks oben müssen immer laufen, deshalb kommt diese Abfrage erst danach
  if (datei === undefined) {
    return (
      <section aria-labelledby="bericht-titel">
        <h2 id="bericht-titel">Prüfbericht</h2>
        <p>
          Keine Datei gewählt. <Link to="/">Zurück zum Prüfauftrag</Link>
        </p>
      </section>
    )
  }

  // Nur Start und Ende ansagen, nicht jedes Wortstück
  let status = ''
  if (laeuft) {
    status = 'Prüfung läuft …'
  } else if (gegen.text !== '') {
    status = 'Prüfung fertig. Ein Mensch entscheidet, welche Vorschläge übernommen werden.'
  }

  return (
    <section aria-labelledby="bericht-titel">
      <h2 id="bericht-titel">Prüfbericht</h2>
      <p>
        Datei: <strong>{datei.titel}</strong>. Zwei Modelle prüfen sie unabhängig voneinander, danach
        vergleicht die Gegenprüfung beide Befunde.
      </p>
      <p>
        {/* Gesperrt, solange die Datei fehlt oder schon eine Prüfung läuft */}
        <button
          type="button"
          disabled={geladen === null || laeuft}
          onClick={() => geladen && pruefe(datei, geladen.text)}
        >
          Prüfung starten
        </button>
      </p>
      <p role="status">{status}</p>

      <Befund titel="Befund 1" modell={MODELL_A} ki={a} />
      <Befund titel="Befund 2" modell={MODELL_B} ki={b} />
      <Befund titel="Gegenprüfung" modell={MODELL_A} ki={gegen} />

      <section aria-labelledby="datei-titel">
        <h3 id="datei-titel">Geprüfte Datei</h3>
        {laedt && <p>Datei wird geladen …</p>}
        {/* role="alert": Screenreader lesen den Fehler sofort vor */}
        {fehler && <p role="alert">{fehler}</p>}
        {geladen && <Dateiansicht datei={geladen} />}
      </section>
    </section>
  )
}
