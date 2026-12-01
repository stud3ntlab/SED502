import { useState } from 'react'
import { chatStream } from '../utils/aiStream.ts'
import type { Nachricht } from '../utils/aiStream.ts'

export interface AIStatus {
  readonly text: string
  readonly isStreaming: boolean
  readonly fehler: string | null
  readonly starte: (nachrichten: Nachricht[]) => Promise<string>
  readonly zuruecksetzen: () => void
}

// Ein Aufruf an ein Modell: hält den gestreamten Text und den Zustand für die Anzeige
export function useAI(modell: string): AIStatus {
  const [text, setText] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [fehler, setFehler] = useState<string | null>(null)

  // Gibt den ganzen Text zurück (für die Gegenprüfung), bei einem Fehler einen leeren Text
  async function starte(nachrichten: Nachricht[]): Promise<string> {
    setText('')
    setFehler(null)
    setIsStreaming(true)
    try {
      // setText mit Funktion, weil die Stücke schneller kommen, als React neu zeichnet
      return await chatStream(modell, nachrichten, (stueck) => setText((bisher) => bisher + stueck))
    } catch (ausnahme) {
      // fetch wirft einen TypeError, wenn OpenAI gar nicht erreichbar ist
      if (ausnahme instanceof TypeError) {
        setFehler('Netzwerkfehler: OpenAI ist nicht erreichbar.')
      } else {
        setFehler(ausnahme instanceof Error ? ausnahme.message : 'Unbekannter Fehler.')
      }
      return ''
    } finally {
      setIsStreaming(false)
    }
  }

  function zuruecksetzen(): void {
    setText('')
    setFehler(null)
  }

  return { text, isStreaming, fehler, starte, zuruecksetzen }
}
