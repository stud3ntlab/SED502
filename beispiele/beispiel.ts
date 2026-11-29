// Hilfsfunktionen für Messwerte (erfundenes Beispiel)

export interface Messwert {
  wert: number
  zeitpunkt: Date
}

// Durchschnitt aller Werte
export function durchschnitt(werte: Messwert[]): number {
  let summe = 0
  for (const messwert of werte) {
    summe += messwert.wert
  }
  return summe / werte.length
}

// Datum als TT.MM.JJJJ
export function formatiereDatum(datum: Date): string {
  return `${datum.getDate()}.${datum.getMonth()}.${datum.getFullYear()}`
}

// Sucht einen Messwert über seinen Wert
export function findeWert(werte: Messwert[], gesucht: any): Messwert | undefined {
  return werte.find((messwert) => messwert.wert == gesucht)
}

// Liefert die letzten n Messwerte
export function letzteWerte(werte: Messwert[], n: number): Messwert[] {
  return werte.slice(werte.length - n - 1)
}
