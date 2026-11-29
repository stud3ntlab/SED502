import { useEffect, useState } from 'react'

// Öffentliches Repo, deshalb geht die API ohne Token (max. 60 Anfragen pro Stunde)
const API = 'https://api.github.com/repos/stud3ntlab/SED502/contents'
export const BRANCH = 'esa2'

export interface GithubDatei {
  readonly name: string
  readonly text: string
  readonly groesse: number
  readonly url: string
}

export interface DateiStatus {
  readonly datei: GithubDatei | null
  readonly laedt: boolean
  readonly fehler: string | null
}

// Nur die Felder der GitHub-Antwort, die wir brauchen
interface GithubAntwort {
  name: string
  content: string
  size: number
  html_url: string
}

// GitHub liefert den Inhalt als Base64. atob macht daraus Bytes, TextDecoder liest sie als UTF-8 (Umlaute).
function base64ZuText(base64: string): string {
  const bytes = Uint8Array.from(atob(base64.replace(/\n/g, '')), (zeichen) => zeichen.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function fehlerText(status: number): string {
  if (status === 404) {
    return 'Datei nicht gefunden.'
  }
  if (status === 403) {
    return 'GitHub-Limit erreicht (60 Anfragen pro Stunde ohne Login). Bitte später noch einmal versuchen.'
  }
  return `GitHub antwortet mit Status ${status}.`
}

// Lädt eine Datei aus dem Repo. Ohne Pfad wird nichts geladen.
export function useGithubDatei(pfad: string | undefined): DateiStatus {
  const [status, setStatus] = useState<DateiStatus>({ datei: null, laedt: false, fehler: null })

  useEffect(() => {
    if (pfad === undefined) {
      return
    }
    // Ändert sich der Pfad, bevor die Antwort da ist, wird die alte Antwort verworfen
    let veraltet = false
    setStatus({ datei: null, laedt: true, fehler: null })

    async function lade(): Promise<void> {
      try {
        const antwort = await fetch(`${API}/${pfad}?ref=${BRANCH}`)
        if (!antwort.ok) {
          throw new Error(fehlerText(antwort.status))
        }
        const daten = (await antwort.json()) as GithubAntwort
        const datei: GithubDatei = {
          name: daten.name,
          text: base64ZuText(daten.content),
          groesse: daten.size,
          url: daten.html_url,
        }
        if (!veraltet) {
          setStatus({ datei, laedt: false, fehler: null })
        }
      } catch (fehler) {
        // fetch wirft einen TypeError, wenn GitHub gar nicht erreichbar ist
        let text = 'Unbekannter Fehler.'
        if (fehler instanceof TypeError) {
          text = 'Netzwerkfehler: GitHub ist nicht erreichbar.'
        } else if (fehler instanceof Error) {
          text = fehler.message
        }
        if (!veraltet) {
          setStatus({ datei: null, laedt: false, fehler: text })
        }
      }
    }

    lade()
    return () => {
      veraltet = true
    }
  }, [pfad])

  return status
}
