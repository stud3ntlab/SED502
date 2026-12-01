import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Befund from '../komponenten/Befund.tsx'
import Dateiansicht from '../komponenten/Dateiansicht.tsx'
import Freigabeanzeige from '../komponenten/Freigabeanzeige.tsx'
import { dateien, notiz } from '../daten/katalog.ts'
import { useAI } from '../hooks/useAI.ts'
import type { AIStatus } from '../hooks/useAI.ts'
import { useGithubDatei } from '../hooks/useGithubDatei.ts'
import type { Datei, Eintrag, Ziel } from '../typen/freigabe.ts'
import { abgeleitet } from '../utils/ableitung.ts'
import { MODELL_A, MODELL_B, MODELL_LOKAL } from '../utils/aiStream.ts'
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
  const lokal = useAI(MODELL_LOKAL)
  const laeuft = a.isStreaming || b.isStreaming || gegen.isStreaming || lokal.isStreaming
  const [frei1, setFrei1] = useState(false)
  const [frei2, setFrei2] = useState(false)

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
  const ergebnisExtern = pruefeAuftrag(auswahl, 'extern')
  const ergebnisLokal = pruefeAuftrag(auswahl, 'lokal')
  const befund1 = abgeleitet('befund-1', 'Befund 1', auswahl, frei1)
  const befund2 = abgeleitet('befund-2', 'Befund 2', auswahl, frei2)
  const gegenpruefung = abgeleitet('gegenpruefung', 'Gegenprüfung', [datei, befund1, befund2], false)
  const befundLokal = abgeleitet('befund-lokal', 'Befund lokal', auswahl, false)
  const ergebnisGegen = pruefeAuftrag([datei, befund1, befund2], 'extern')
  const fertig1 = a.text !== '' && !a.isStreaming
  const fertig2 = b.text !== '' && !b.isStreaming

  // Alle KI-Aufrufe laufen hier durch. Geprüft werden genau die Einträge, die bei diesem Aufruf
  // rausgehen, mit dem Ziel des Modells.
  async function frage(
    ki: AIStatus,
    nachrichten: Nachricht[],
    eintraege: Eintrag[],
    ziel: Ziel,
  ): Promise<string> {
    if (!pruefeAuftrag(eintraege, ziel).erlaubt) {
      return ''
    }
    return ki.starte(nachrichten)
  }

  // A und B laufen gleichzeitig. Ein neuer Durchlauf nimmt die alten Freigaben zurück.
  async function starteBefunde(gewaehlt: Datei, text: string): Promise<void> {
    setFrei1(false)
    setFrei2(false)
    gegen.zuruecksetzen()
    // Die Notiz kommt mit, wenn sie gewählt ist. Ob sie rausgehen darf, entscheidet frage().
    const prompt = befundPrompt(gewaehlt, text, mitNotiz ? notiz : undefined)
    await Promise.all([
      frage(a, prompt, auswahl, 'extern'),
      frage(b, prompt, auswahl, 'extern'),
      frage(lokal, prompt, auswahl, 'lokal'),
    ])
  }

  // Die Gegenprüfung startet erst, wenn ein Mensch beide Befunde freigegeben hat
  async function starteGegenpruefung(gewaehlt: Datei, text: string): Promise<void> {
    await frage(
      gegen,
      gegenpruefungPrompt(gewaehlt, text, a.text, b.text),
      [gewaehlt, befund1, befund2],
      'extern',
    )
  }

  // Nur Start und Ende ansagen, nicht jedes Wortstück
  let status = ''
  if (laeuft) {
    status = 'Prüfung läuft …'
  } else if (gegen.text !== '') {
    status = 'Prüfung fertig. Ein Mensch entscheidet, welche Vorschläge übernommen werden.'
  } else if (fertig1 && fertig2) {
    status = 'Befunde fertig. Bitte lesen und für die Gegenprüfung freigeben.'
  } else if (lokal.text !== '' && !ergebnisExtern.erlaubt) {
    status = 'Lokaler Befund fertig. Extern ist die Auswahl gesperrt.'
  }

  return (
    <section aria-labelledby="bericht-titel">
      <h2 id="bericht-titel">Prüfbericht</h2>
      <p>
        Datei: <strong>{datei.titel}</strong>. Zwei Modelle prüfen sie unabhängig voneinander. Nach der
        Freigabe durch einen Menschen vergleicht die Gegenprüfung beide Befunde. Ein lokales Modell
        (simuliert) prüft daneben, sein Ergebnis bleibt lokal.
      </p>
      <Freigabeanzeige titel="Freigabe extern (Modell A und B)" ergebnis={ergebnisExtern} />
      <Freigabeanzeige
        titel="Freigabe lokal (lokales Modell, simuliert)"
        ergebnis={ergebnisLokal}
        ziel="lokal"
      />
      <p>
        {/* Gesperrt ohne Freigabe, ohne Datei oder während einer Prüfung. Die echte Sperre ist frage(). */}
        <button
          type="button"
          disabled={
            !(ergebnisExtern.erlaubt || ergebnisLokal.erlaubt) || geladen === null || laeuft
          }
          onClick={() => geladen && starteBefunde(datei, geladen.text)}
        >
          Befunde starten
        </button>
      </p>
      <p role="status">{status}</p>

      <Befund eintrag={befund1} modell={MODELL_A} ki={a} />
      <Befund eintrag={befund2} modell={MODELL_B} ki={b} />
      <Befund eintrag={befundLokal} modell={MODELL_LOKAL} ki={lokal} />

      <form>
        <fieldset>
          <legend>Befunde für die Gegenprüfung freigeben</legend>
          <label>
            <input
              type="checkbox"
              checked={frei1}
              disabled={!fertig1 || laeuft}
              onChange={(event) => setFrei1(event.target.checked)}
            />{' '}
            Befund 1 freigeben
          </label>
          <label>
            <input
              type="checkbox"
              checked={frei2}
              disabled={!fertig2 || laeuft}
              onChange={(event) => setFrei2(event.target.checked)}
            />{' '}
            Befund 2 freigeben
          </label>
        </fieldset>
      </form>
      <Freigabeanzeige titel="Freigabe der Gegenprüfung" ergebnis={ergebnisGegen} />
      <p>
        <button
          type="button"
          disabled={!ergebnisGegen.erlaubt || geladen === null || laeuft}
          onClick={() => geladen && starteGegenpruefung(datei, geladen.text)}
        >
          Gegenprüfung starten
        </button>
      </p>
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
