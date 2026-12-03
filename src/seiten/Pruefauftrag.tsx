import { useState } from 'react'
import { Link } from 'react-router-dom'
import Dateiansicht from '../komponenten/Dateiansicht.tsx'
import Freigabeanzeige from '../komponenten/Freigabeanzeige.tsx'
import { dateien, details, notiz } from '../daten/katalog.ts'
import { useGithubDatei } from '../hooks/useGithubDatei.ts'
import type { Datei, Eintrag } from '../typen/freigabe.ts'
import { pruefeAuftrag } from '../utils/pruefung.ts'

export default function Pruefauftrag() {
  const [datei, setDatei] = useState<Datei>(dateien[0])
  const [mitNotiz, setMitNotiz] = useState(false)
  const { datei: geladen, laedt, fehler } = useGithubDatei(datei.pfad)

  // Wird bei jeder Änderung neu berechnet, wie der change-Listener in ESA 1
  const auswahl: Eintrag[] = mitNotiz ? [datei, notiz] : [datei]
  const ergebnisExtern = pruefeAuftrag(auswahl, 'extern')
  const ergebnisLokal = pruefeAuftrag(auswahl, 'lokal')

  return (
    <section aria-labelledby="auftrag-titel">
      <h2 id="auftrag-titel">Prüfauftrag</h2>
      <p>Wähle eine Datei aus dem Repo. Zwei Modelle prüfen sie danach unabhängig voneinander.</p>

      {/* Kein Absenden-Knopf: Die Freigabe rechnet bei jeder Änderung neu */}
      <form>
        <fieldset>
          <legend>Datei</legend>
          {dateien.map((eintrag) => (
            <label key={eintrag.id}>
              <input
                type="radio"
                name="datei"
                checked={eintrag.id === datei.id}
                onChange={() => setDatei(eintrag)}
              />{' '}
              {eintrag.titel}
              <small>{details(eintrag)}</small>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Zusatz</legend>
          <label>
            <input
              type="checkbox"
              checked={mitNotiz}
              onChange={(event) => setMitNotiz(event.target.checked)}
            />{' '}
            {notiz.titel} beifügen
            <small>{details(notiz)}</small>
          </label>
        </fieldset>
      </form>

      {/* Kein Link, wenn kein Ziel erlaubt ist, damit man gar nicht erst zum Bericht kommt */}
      {ergebnisExtern.erlaubt || ergebnisLokal.erlaubt ? (
        <p>
          {/* notiz=1 nimmt die Notiz mit, der Bericht prüft die Freigabe dann selbst noch einmal */}
          <Link
            className="knopf-link"
            to={`/bericht?datei=${datei.id}${mitNotiz ? '&notiz=1' : ''}`}
          >
            Weiter zum Prüfbericht <span aria-hidden="true">→</span>
          </Link>
          {!ergebnisExtern.erlaubt && ' Extern gesperrt, im Bericht prüft nur das lokale Modell.'}
        </p>
      ) : (
        <p>Solange die Auswahl gesperrt ist, geht es nicht weiter zum Prüfbericht.</p>
      )}

      <Freigabeanzeige titel="Freigabe extern (Modell A und B)" ergebnis={ergebnisExtern} />
      <Freigabeanzeige
        titel="Freigabe lokal (lokales Modell, simuliert)"
        ergebnis={ergebnisLokal}
        ziel="lokal"
      />

      <section aria-labelledby="vorschau-titel">
        <h3 id="vorschau-titel">Vorschau</h3>
        {laedt && <p>Datei wird geladen …</p>}
        {/* role="alert": Screenreader lesen den Fehler sofort vor */}
        {fehler && <p role="alert">{fehler}</p>}
        {geladen && <Dateiansicht datei={geladen} />}
      </section>
    </section>
  )
}
