import { BRANCH } from '../hooks/useGithubDatei.ts'
import type { GithubDatei } from '../hooks/useGithubDatei.ts'

interface DateiansichtProps {
  datei: GithubDatei
}

// Zeigt eine Datei mit Zeilennummern. Die Nummern kommen vom <ol>, so passen sie zu den Befunden.
export default function Dateiansicht({ datei }: DateiansichtProps) {
  // Ohne replace gäbe der Zeilenumbruch am Dateiende eine leere letzte Zeile
  const zeilen = datei.text.replace(/\n$/, '').split('\n')

  return (
    <figure className="dateiansicht">
      <figcaption>
        Quelle: <a href={datei.url}>{datei.name}</a> auf GitHub (Branch {BRANCH}, {datei.groesse}{' '}
        Bytes)
      </figcaption>
      <ol>
        {/* Die Zeilen ändern sich nicht, deshalb reicht der Index als key */}
        {zeilen.map((zeile, index) => (
          <li key={index}>
            <code>{zeile}</code>
          </li>
        ))}
      </ol>
    </figure>
  )
}
