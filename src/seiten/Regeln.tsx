// Regeln der Freigabe. Inhalt aus dem aside von ESA 1, angepasst an zwei Cloud-Modelle
// und ein simuliertes lokales Modell.
export default function Regeln() {
  return (
    <section aria-labelledby="regeln-titel">
      <h2 id="regeln-titel">Regeln</h2>

      <h3>Stufen</h3>
      {/* dl = Begriffsliste: dt ist der Begriff, dd die Erklärung */}
      <dl>
        <dt>öffentlich</dt>
        <dd>Darf jeder sehen, z. B. der Code-Ausschnitt mit den Hilfsfunktionen.</dd>
        <dt>intern</dt>
        <dd>Nur für das eigene Team, z. B. der Wiki-Entwurf und die Prüfnotiz.</dd>
        <dt>sensitiv</dt>
        <dd>Zugangs- oder Kundendaten. Solche Einträge gibt es in der Demo nicht zur Auswahl.</dd>
      </dl>

      <p>
        <strong>Freigabe:</strong> Bei jedem Eintrag ist festgelegt, ob er extern freigegeben ist. Das
        wurde vorher geprüft und lässt sich hier nicht ändern.
      </p>
      <p>
        <strong>Regel:</strong> Modell A und B laufen in der Cloud, also extern. Dazu kommt ein lokales
        Modell, das in dieser Version nur simuliert ist und nichts ins Netz schickt. Jede Auswahl wird
        für beide Ziele geprüft: Extern wird nur gesendet, wenn alle ausgewählten Einträge extern
        freigegeben sind. Lokal dürfen alle Einträge verwendet werden. Die Stufe zeigt, wie
        schützenswert ein Eintrag ist. Für die Entscheidung zählt nur die Freigabe.
      </p>
      <p>
        <strong>Im Zweifel gesperrt:</strong> Ohne Auswahl wird nichts gesendet.
      </p>
      <p>
        <strong>KI-Ausgaben:</strong> Befunde und Gegenprüfung sind abgeleitetes Wissen. Sie bekommen die
        höchste Stufe ihrer Quellen und sind nicht automatisch freigegeben. Erst wenn ein Mensch einen
        Befund freigibt, darf er an ein weiteres Modell gehen. Der Befund des lokalen Modells bleibt
        immer lokal.
      </p>

      <h3>Wer sieht was</h3>
      <ul>
        <li>
          <strong>Modell A</strong> bekommt nur freigegebene Inhalte und schreibt Befund 1.
        </li>
        <li>
          <strong>Modell B</strong> bekommt dieselben Inhalte und schreibt Befund 2, ohne Befund 1 zu
          kennen.
        </li>
        <li>
          <strong>Lokales Modell (simuliert)</strong> bekommt alles, auch nicht freigegebene Einträge wie
          die Prüfnotiz, weil nichts den Rechner verlässt. Sein Befund geht nicht in die Gegenprüfung.
        </li>
        <li>
          <strong>Gegenprüfung (Modell A)</strong> bekommt die Datei und beide Befunde, nur als
          „Befund 1“ und „Befund 2“ ohne Modellnamen, und erst nachdem ein Mensch beide freigegeben hat.
        </li>
        <li>
          <strong>Der Mensch</strong> sieht alles und entscheidet, was übernommen wird.
        </li>
      </ul>
    </section>
  )
}
