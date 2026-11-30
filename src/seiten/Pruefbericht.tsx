import { Link, useSearchParams } from 'react-router-dom'
import Befund from '../komponenten/Befund.tsx'
import Dateiansicht from '../komponenten/Dateiansicht.tsx'
import Freigabeanzeige from '../komponenten/Freigabeanzeige.tsx'
import { dateien, notiz } from '../daten/katalog.ts'
import { useAI } from '../hooks/useAI.ts'
import type { AIStatus } from '../hooks/useAI.ts'
import { useGithubDatei } from '../hooks/useGithubDatei.ts'
import type { Datei, Eintrag } from '../typen/freigabe.ts'
import { abgeleitet } from '../utils/ableitung.ts'
import { MODELL_A, MODELL_B } from '../utils/aiStream.ts'
import type { Nachricht } from '../utils/aiStream.ts'
import { befundPrompt, gegenpruefungPrompt } from '../utils/prompts.ts'
import { pruefeAuftrag } from '../utils/pruefung.ts'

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

  // Die URL kann man von Hand ändern (z. B. notiz=1). Deshalb prüft der Bericht die Auswahl selbst.
  const mitNotiz = parameter.get('notiz') === '1'
  const auswahl: Eintrag[] = mitNotiz ? [datei, notiz] : [datei]
  const ergebnis = pruefeAuftrag(auswahl, 'extern')
  const befund1 = abgeleitet('befund-1', 'Befund 1', auswahl)
  const befund2 = abgeleitet('befund-2', 'Befund 2', auswahl)
  const gegenpruefung = abgeleitet('gegenpruefung', 'Gegenprüfung', [datei, befund1, befund2])

  // Alle KI-Aufrufe laufen hier durch. Geprüft werden genau die Einträge, die bei diesem Aufruf rausgehen.
  async function frage(ki: AIStatus, nachrichten: Nachricht[], eintraege: Eintrag[]): Promise<string> {
    if (!pruefeAuftrag(eintraege, 'extern').erlaubt) {
      return ''
    }
    return ki.starte(nachrichten)
  }

  // A und B laufen gleichzeitig. Die Gegenprüfung braucht beide Befunde und startet erst danach.
  async function pruefe(gewaehlt: Datei, text: string): Promise<void> {
    // Die Notiz kommt mit, wenn sie gewählt ist. Ob sie rausgehen darf, entscheidet frage().
    const prompt = befundPrompt(gewaehlt, text, mitNotiz ? notiz : undefined)
    const [antwort1, antwort2] = await Promise.all([
      frage(a, prompt, auswahl),
      frage(b, prompt, auswahl),
    ])
    // Fehlt ein Befund (Fehler oder gesperrt), gibt es nichts zu vergleichen
    if (antwort1 === '' || antwort2 === '') {
      return
    }
    await frage(gegen, gegenpruefungPrompt(gewaehlt, text, antwort1, antwort2), [
      gewaehlt,
      befund1,
      befund2,
    ])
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
      <Freigabeanzeige ergebnis={ergebnis} />
      <p>
        {/* Gesperrt ohne Freigabe, ohne Datei oder während einer Prüfung. Die echte Sperre ist frage(). */}
        <button
          type="button"
          disabled={!ergebnis.erlaubt || geladen === null || laeuft}
          onClick={() => geladen && pruefe(datei, geladen.text)}
        >
          Prüfung starten
        </button>
      </p>
      <p role="status">{status}</p>

      <Befund eintrag={befund1} modell={MODELL_A} ki={a} />
      <Befund eintrag={befund2} modell={MODELL_B} ki={b} />
      <Befund eintrag={gegenpruefung} modell={MODELL_A} ki={gegen} />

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
