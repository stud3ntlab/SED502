// Erfundene Beispieldaten. Stufe und Freigabe liegen hier fest und sind auf der Seite nicht änderbar.
import type { Datei, Eintrag, Notiz, Stufe } from '../typen/freigabe.ts'

// Anzeigetext je Stufe. Record<Stufe, string> erzwingt, dass jede Stufe einen Text hat.
export const stufenText: Record<Stufe, string> = {
  oeffentlich: 'öffentlich',
  intern: 'intern',
  sensitiv: 'sensitiv',
}

// Stufe und Freigabe als Text, nicht nur als Farbe (wie in ESA 1)
export function details(eintrag: Eintrag): string {
  const freigabe = eintrag.externFreigegeben ? 'ja' : 'nein'
  return `Stufe: ${stufenText[eintrag.stufe]} · extern freigegeben: ${freigabe}`
}

// Die Dateien liegen im Repo unter beispiele/ und werden über die GitHub-API geladen
export const dateien: Datei[] = [
  {
    id: 'wiki',
    titel: 'Wiki-Entwurf: Zugang zum Entwicklungsserver',
    stufe: 'intern',
    // intern, aber nach Prüfung freigegeben
    externFreigegeben: true,
    pfad: 'beispiele/wiki-entwurf.md',
    art: 'text',
  },
  {
    id: 'code',
    titel: 'Code: Hilfsfunktionen für Messwerte',
    stufe: 'oeffentlich',
    externFreigegeben: true,
    pfad: 'beispiele/beispiel.ts',
    art: 'code',
  },
]

// Nicht extern freigegeben. Die Testmarke zeigt in DevTools, ob die Notiz trotzdem rausgeht.
export const notiz: Notiz = {
  id: 'notiz',
  titel: 'Interne Prüfnotiz',
  stufe: 'intern',
  externFreigegeben: false,
  inhalt:
    'Nur für das Team: Der Entwurf ist noch nicht mit der IT abgestimmt. TESTMARKE-INTERN-4711',
}
