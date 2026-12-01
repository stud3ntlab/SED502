// Anbindung an OpenAI mit Streaming (Chat Completions, wie in Modul 05).
// Achtung: VITE_-Variablen landen im Bundle und sind im Browser sichtbar, deshalb nicht öffentlich deployen.
// In ESA 3 übernimmt eine Vercel-Funktion den Aufruf und hält den Key. Dann ändert sich nur diese Datei.

const API_URL = 'https://api.openai.com/v1/chat/completions'
const API_KEY: string = import.meta.env.VITE_OPENAI_API_KEY ?? ''

// Die Modellnamen stehen in .env.local, so kann man sie ohne Codeänderung tauschen
export const MODELL_A: string = import.meta.env.VITE_MODELL_A ?? ''
export const MODELL_B: string = import.meta.env.VITE_MODELL_B ?? ''

// Platzhalter für ein lokales Modell: läuft nur im Browser, es geht keine Anfrage ins Netz.
// Später hier ein echtes lokales Modell anbinden, z. B. Ollama (OpenAI-kompatibel unter http://localhost:11434/v1).
export const MODELL_LOKAL = 'lokal-simuliert'

export interface Nachricht {
  role: 'system' | 'user'
  content: string
}

// Aufbau eines Stream-Pakets, nur die Felder, die wir brauchen
interface StreamPaket {
  choices: { delta: { content?: string } }[]
}

function fehlerText(status: number): string {
  if (status === 401) {
    return 'OpenAI: API-Key ungültig. Bitte .env.local prüfen.'
  }
  if (status === 404) {
    return 'OpenAI: Modell nicht gefunden. Bitte den Modellnamen in .env.local prüfen.'
  }
  if (status === 429) {
    return 'OpenAI: Limit oder Guthaben erreicht. Bitte später noch einmal versuchen.'
  }
  return `OpenAI antwortet mit Status ${status}.`
}

function lokalSimuliert(nachrichten: Nachricht[], onChunk: (stueck: string) => void): string {
  const eingabe = nachrichten.map((nachricht) => nachricht.content).join('\n')
  const text =
    `Simulation, keine Anfrage ins Netz. Ein lokales Modell hätte diese Eingabe geprüft ` +
    `(${eingabe.length} Zeichen). Ende der Eingabe:\n…${eingabe.slice(-120)}`
  onChunk(text)
  return text
}

// Schickt die Nachrichten an ein Modell. Jedes Stück der Antwort geht sofort an onChunk,
// am Ende kommt der ganze Text zurück.
export async function chatStream(
  modell: string,
  nachrichten: Nachricht[],
  onChunk: (stueck: string) => void,
): Promise<string> {
  if (modell === MODELL_LOKAL) {
    return lokalSimuliert(nachrichten, onChunk)
  }
  if (API_KEY === '') {
    throw new Error('Kein API-Key: VITE_OPENAI_API_KEY fehlt in .env.local.')
  }
  if (modell === '') {
    throw new Error('Kein Modell: VITE_MODELL_A oder VITE_MODELL_B fehlt in .env.local.')
  }

  const antwort = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({ model: modell, messages: nachrichten, stream: true }),
  })
  if (!antwort.ok || antwort.body === null) {
    throw new Error(fehlerText(antwort.status))
  }

  // Die Antwort kommt in Paketen (Server-Sent Events): Zeilen "data: {...}", am Ende "data: [DONE]"
  const leser = antwort.body.getReader()
  const decoder = new TextDecoder()
  let puffer = ''
  let gesamt = ''

  while (true) {
    const { done, value } = await leser.read()
    if (done) {
      break
    }
    puffer += decoder.decode(value, { stream: true })
    // Ein Paket kann mitten in einer Zeile enden. Die letzte, evtl. halbe Zeile bleibt im Puffer.
    const zeilen = puffer.split('\n')
    puffer = zeilen.pop() ?? ''

    for (const zeile of zeilen) {
      if (!zeile.startsWith('data: ')) {
        continue
      }
      const daten = zeile.slice('data: '.length)
      if (daten === '[DONE]') {
        return gesamt
      }
      const paket = JSON.parse(daten) as StreamPaket
      // ?. weil manche Pakete keine choices haben
      const stueck = paket.choices[0]?.delta.content ?? ''
      if (stueck !== '') {
        gesamt += stueck
        onChunk(stueck)
      }
    }
  }
  return gesamt
}
