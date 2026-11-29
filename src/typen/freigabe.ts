// Typen für die Freigabe. Stufe, Ziel und Eintrag kommen unverändert aus ESA 1.

// Union-Typ: Nur diese Werte sind erlaubt, Tippfehler fallen schon beim Build auf
export type Stufe = 'oeffentlich' | 'intern' | 'sensitiv'
// Ziel des Auftrags, passt zu den beiden Radios im Formular
export type Ziel = 'lokal' | 'extern'

// Interface: beschreibt den Aufbau eines Eintrags.
// readonly: Stufe und Freigabe sollen nachträglich nicht änderbar sein
export interface Eintrag {
  readonly id: string
  readonly titel: string
  readonly stufe: Stufe
  readonly externFreigegeben: boolean
}

// Eine Datei aus beispiele/, pfad ist der Pfad im Repo für die GitHub-API
export interface Datei extends Eintrag {
  readonly pfad: string
  // Die Art bestimmt das Prüfprofil: Ein Text wird anders geprüft als Code
  readonly art: 'text' | 'code'
}

// Die Notiz steht direkt im Code, sie muss nicht geladen werden
export interface Notiz extends Eintrag {
  readonly inhalt: string
}
