> ESA 2 · SED502 Frontend Development · FernFH · WS 2026/27 · Gruppenarbeit

# Council-Prüfstand

Zwei KI-Modelle prüfen einen Text oder ein Stück Code unabhängig voneinander. Danach vergleicht eine
Gegenprüfung die beiden Befunde, und am Ende entscheidet ein Mensch. Vor jedem KI-Aufruf schaut die Seite
nach, ob die Inhalte überhaupt rausgehen dürfen.

## Worum es geht

In vielen Teams soll eine KI beim Prüfen helfen, zum Beispiel bei einem Wiki-Entwurf oder bei Code. Dabei
landet aber schnell etwas in der Cloud, das dort nicht hingehört. Genau das wollten wir sichtbar machen:
**Was darf an ein externes Modell, was darf nur lokal bleiben, und was passiert mit dem, was die KI daraus
macht?**

Die App ist gedacht für Teams, die KI zum Prüfen von Texten oder Code nutzen wollen, aber aufpassen müssen,
welche Daten dabei rausgehen. Für uns ist sie außerdem eine kleine Vorstudie zur geplanten Masterarbeit von
student_1 (Informationsflusskontrolle in einem „LLM-Council“ aus lokalen und Cloud-Modellen).

ESA 2 baut auf ESA 1 auf. Dort gab es nur die Freigabeprüfung, jetzt stehen echte KI-Aufrufe dahinter.
Der Stand von ESA 1 liegt unter dem Tag [`esa1`](https://github.com/stud3ntlab/SED502/tree/esa1).

## So läuft eine Prüfung ab

**Prüfauftrag** (`/`): Man wählt eine Datei aus diesem Repo, entweder einen Wiki-Entwurf oder einen
TypeScript-Ausschnitt. Dazu kann man eine interne Prüfnotiz beifügen. Die Seite zeigt sofort, ob die Auswahl
nach extern darf und ob lokal. Mit „Weiter zum Prüfbericht“ geht es weiter.

**Prüfbericht** (`/bericht`): Der Bericht ist in vier Schritte aufgeteilt. Links steht, was zu tun ist,
rechts das Ergebnis.

1. **Freigabe prüfen:** macht die Seite selbst, für extern und für lokal.
2. **Befunde erstellen:** Modell A und Modell B prüfen die Datei gleichzeitig. Die Antworten kommen per
   Streaming Wort für Wort. Ein lokales Modell läuft mit (simuliert, siehe unten).
3. **Befunde freigeben:** Ein Mensch liest Befund 1 und 2 und gibt sie frei.
4. **Gegenprüfung:** Modell A vergleicht die beiden Befunde und schreibt, was bestätigt ist, wo sie sich
   widersprechen, was offen ist und welche Änderungen es vorschlägt, jeweils mit Zeilennummer. Die
   Gegenprüfung sieht nur „Befund 1“ und „Befund 2“, nicht welches Modell was geschrieben hat.

**Regeln** (`/regeln`): Hier stehen die Stufen, die Freigaberegel und wer was zu sehen bekommt.

## Freigabe: was darf raus?

- Jeder Eintrag hat eine **Stufe** (öffentlich, intern, sensitiv) und eine eigene **Freigabe für extern**.
  Die Stufe sagt, wie schützenswert etwas ist. Ob etwas rausgeht, entscheidet nur die Freigabe. Der
  Wiki-Entwurf ist zum Beispiel intern, aber nach einer Prüfung freigegeben.
- **Extern** (Modell A und B) wird nur gesendet, wenn alle ausgewählten Einträge freigegeben sind.
  **Lokal** dürfen alle Einträge verwendet werden. Im Zweifel wird gesperrt.
- Die Seite prüft das **vor jedem einzelnen KI-Aufruf** noch einmal (`frage()` in
  `src/seiten/Pruefbericht.tsx`). Ein gesperrter Knopf allein reicht uns nicht, und auch der URL vertrauen
  wir nicht. Man kann `notiz=1` ja von Hand eintippen.
- **KI-Ausgaben sind abgeleitetes Wissen.** Ein Befund bekommt die höchste Stufe seiner Quellen und ist
  nicht automatisch freigegeben. Erst wenn ein Mensch ihn freigibt, darf er an ein weiteres Modell gehen.
  Der Befund des lokalen Modells bleibt immer lokal.

### Das lokale Modell ist nur simuliert

Für lokale Modelle nutzen wir bei uns LiteLLM. Das läuft aber nur auf unserem eigenen Rechner, für die
Online-Demo (ESA 3) können wir es nicht bereitstellen. Ein Cloud-Modell einfach „lokal“ zu nennen wäre
falsch: Dann würde die interne Notiz trotzdem in die Cloud gehen. Deshalb gibt es einen **Platzhalter**. Er
läuft nur im Browser, schickt keine Anfrage ins Netz und zeigt an, was ein lokales Modell bekommen hätte.
Die Stelle, an der später LiteLLM angebunden wird, ist `lokalSimuliert()` in `src/utils/aiStream.ts`.
LiteLLM bietet eine OpenAI-kompatible Schnittstelle, der Aufruf sähe dort also fast gleich aus wie bei OpenAI.

## Technologien und APIs

- **React 19** mit **TypeScript** (strict), **Vite** als Build-Tool, **React Router** für die drei Seiten
- **GitHub Contents API** (REST, öffentlich, ohne Key): lädt die Beispieldateien aus diesem Repo
  (`beispiele/`, Branch `esa2`). Laden, Erfolg und Fehler werden angezeigt. Ohne Login erlaubt GitHub
  60 Anfragen pro Stunde.
- **OpenAI Chat Completions** mit Streaming: Modell A `gpt-6.2-sol`, Modell B `gpt-6.2-astra`
- Eigene Hooks: `useGithubDatei` (lädt eine Datei) und `useAI` (ein Aufruf mit gestreamtem Text)
- Ordner: `src/komponenten`, `src/seiten`, `src/hooks`, `src/typen`, `src/utils`, `src/daten`

## Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

In `.env.local` den eigenen OpenAI-Key eintragen. Die Modellnamen stehen schon drin. `.env.local` kommt nie
ins Repo. Ohne Key funktionieren der Prüfauftrag, die GitHub-Dateien und das lokale Modell trotzdem, nur
Modell A und B melden dann „Kein API-Key“.

**Achtung:** Variablen mit `VITE_` landen beim Build im JavaScript und sind im Browser sichtbar. Mit Key so
also nicht öffentlich deployen. In ESA 3 soll eine Vercel-Funktion den Key halten.

## Freigabe selbst testen

In der Prüfnotiz steht die Testmarke `TESTMARKE-INTERN-4711`. Sie darf in keiner Anfrage an OpenAI
auftauchen.

1. Im Prüfauftrag die interne Prüfnotiz anhaken und „Weiter zum Prüfbericht“ klicken
   (oder direkt `/bericht?datei=wiki&notiz=1` aufrufen).
2. DevTools öffnen, Reiter **Network**, Filter `openai`.
3. „Befunde starten“ klicken.

Erwartet: extern gesperrt, **keine einzige Anfrage** an OpenAI. Die Testmarke steht nur im Kasten
„Befund lokal“, also beim simulierten lokalen Modell. Ohne Notiz gehen pro Durchlauf drei Anfragen raus, und
in keiner steht die Testmarke.

## Beispieldateien

`beispiele/wiki-entwurf.md` und `beispiele/beispiel.ts` sind erfunden und haben **absichtlich Fehler**,
damit die Modelle etwas finden: Widersprüche und ein veralteter Link im Wiki, im Code zum Beispiel eine
Division durch 0, `getMonth()` ohne +1, `any` mit `==` und ein Off-by-one. Das `any` dort ist also Absicht
und gehört nicht zur App. In den Dateien selbst steht das nicht, sonst hätten die Modelle einen Hinweis.

## Projektverlauf


| Wann | Was |
|---|---|
| 14.11.2026 | Start der Gruppenarbeit, erste Abstimmungen |
| danach | Austausch über Projektideen. Wir haben uns geeinigt, die ESA 1 von student_1 weiterzuführen. |
| 22.11.2026 | Weiteres Brainstorming |
| Woche ab 23.11. | Erstes Coding und Ausprobieren |
| 28.11.2026 | Planung der Umsetzung: Seiten, Modelle, Aufteilung der Commits |
| 29.11.2026 | Gemeinsamer Workshop und Gruppentreffen: bisherigen Code aufgearbeitet und umgesetzt, erste Commits (1–10) |
| 30.11. – 01.12. | Erweiterungen mit Blick auf die Masterarbeit: Stufe für KI-Ausgaben, Freigabe durch einen Menschen, simuliertes lokales Modell (Commits 11–13) |
| 03.12.2026 | Prüfauftrag mit Freigabe extern und lokal. Beim Klicktest war uns der Ablauf nicht klar genug, deshalb haben wir den Prüfbericht in Schritte mit zwei Spalten umgebaut (Commits 14–16). README geschrieben. |
| 04.12.2026 | README fertiggestellt (Commit 17) |
| 05.12.2026 | README ergänzt (Commits 18–19) |

## Aufgabenverteilung

Das Repo ist öffentlich. Deshalb verwenden wir die Pseudonyme **student_1** und **student_2** und keine
echten Namen oder E-Mail-Adressen (auch nicht unsere Studierenden-Mail). Die Adressen in den Commits sind
`student_1@example.com` und `student_2@example.com`. `example.com` ist eine reservierte Beispiel-Domain,
sie gehört niemandem. Wer hinter welchem Pseudonym steht, steht in unserer Abgabe im Online-Campus.

| Person | Bereiche |
|---|---|
| student_1 | Typen und Prüflogik aus ESA 1, Beispieldateien, Regeln-Seite, KI-Anbindung mit Streaming (`aiStream.ts`, `useAI`), Freigabeprüfung vor jedem KI-Aufruf, Freigabe der Befunde durch einen Menschen, Prüfauftrag mit Freigabe extern und lokal, Layout der Schritte, README |
| student_2 | Umstellung auf React und React Router, Layout und Navigation, Prüfauftrag mit GitHub-API (`useGithubDatei`, `Dateiansicht`, `Freigabeanzeige`), Prüfbericht mit Befunden und Gegenprüfung (`Befund`, Prompts), Stufe für KI-Ausgaben, simuliertes lokales Modell, Prüfbericht als Schrittliste (`Schritt`) |
| beide | KI-Einsatz (Abschnitt unten), Tests |

Unsere Commits seit ESA 1, in dieser Reihenfolge:

| # | Wer | Commit |
|---|---|---|
| 1 | student_2 | Update: Projekt auf React und React Router umgestellt |
| 2 | student_1 | Update: Typen und Prüflogik aus ESA 1 übernommen, Beispieldateien für Text und Code |
| 3 | student_2 | Add: Layout und Navigation, Styles aus ESA 1 |
| 4 | student_1 | Update: .gitignore auf Projektdateien reduziert, lokale Ordner nach .git/info/exclude |
| 5 | student_1 | Add: Regeln-Seite |
| 6 | student_2 | Update: README-Kopf auf ESA 2 umgestellt |
| 7 | student_2 | Add: Prüfauftrag mit GitHub Contents API |
| 8 | student_1 | Add: KI-Anbindung mit Streaming (zwei OpenAI-Modelle) |
| 9 | student_2 | Add: Prüfbericht mit zwei Befunden und Gegenprüfung |
| 10 | student_1 | Add: Freigabeprüfung vor jedem KI-Aufruf |
| 11 | student_2 | Add: Stufe für KI-Ausgaben, Freigabe auch vor der Gegenprüfung |
| 12 | student_1 | Add: Gegenprüfung erst nach Freigabe der Befunde durch einen Menschen |
| 13 | student_2 | Add: Simuliertes lokales Modell als Platzhalter, Freigabe pro Ziel |
| 14 | student_1 | Add: Freigabe für lokal und extern im Prüfauftrag, Regeln ergänzt |
| 15 | student_2 | Update: Prüfbericht als Schrittliste mit zwei Spalten |
| 16 | student_1 | Update: Layout für Schritte, Weiter-Knopf im Prüfauftrag |
| 17 | student_1 (mit student_2) | Update: README |
| 18 | student_2 | Update: README |
| 19 | student_2 | Update: README |

Nachprüfen kann man das mit `git shortlog -sn esa1..esa2`. Die Commits vor dem Tag `esa1` gehören zu ESA 1.
Das war eine Einzelarbeit von student_1 (damals unter dem Namen `stud3nt`) und zählt hier nicht mit.

## KI-Einsatz

Claude Code mit Claude Opus 5.5 Max nutzten wir zur Planung der Arbeitsschritte, zur Strukturierung der React-Komponenten und als Entwicklungsassistenz bei TypeScript-, Routing- und Integrationsfragen (GitHub-API, Streaming, Freigabelogik). Den Code hat Claude Code zum großen Teil nach unseren Vorgaben und entlang der ESA-2-Anforderungen geschrieben; wir haben ihn geprüft, getestet und angepasst.
Den Entwurf dieses README hat ebenfalls Claude Code geschrieben; wir haben ihn überarbeitet und ergänzt.
ChatGPT 6.2 Sol Max verwendeten wir ergänzend als Quercheck für ausgewählte technische Lösungen sowie für sprachliche Überarbeitung einzelner README-Abschnitte.
Alle KI-Vorschläge wurden von uns manuell geprüft, bei Bedarf angepasst und anschließend im Browser getestet (Funktions- und Plausibilitätsprüfung). Die Projektidee, das Szenario, die Priorisierung der Anforderungen sowie alle inhaltlichen Entscheidungen wurden von uns als Team selbst festgelegt.
Übernommen haben wir vor allem die Grundstruktur der Komponenten und Hooks sowie die Streaming-Anbindung, jeweils nach Prüfung und Test im Browser. Angepasst haben wir 
die Freigabelogik, die wir schrittweise erweitert haben (Stufe für KI-Ausgaben, Freigabe durch einen Menschen, getrennte Freigabe für lokal und extern). Verworfen haben wir den ersten Aufbau des Prüfberichts: Beim Klicktest war der Ablauf nicht klar genug, deshalb haben wir ihn in eine Schrittliste mit zwei Spalten umgebaut.

## Offene Punkte für die Masterarbeit

Das hier ist bewusst nur eine einfache Version. Offen bleibt zum Beispiel:

- Wer darf abgeleitetes Wissen freigeben (Rollen)? Geht auch eine Teilfreigabe, oder darf man einen Befund
  vor der Freigabe bearbeiten?
- Wer stuft Einträge ein? Feste Regeln, ein lokales Modell, das Vorschläge macht, oder ein Mensch?
- Kann schon das Thema eines Auftrags etwas Sensibles verraten?
- Ein echtes lokales Modell statt des Platzhalters

## Dateien aus ESA 1

`reflexion.pdf` und `lighthouse.png` gehören noch zu ESA 1 und beschreiben die alte Seite.

---

Alle Daten sind erfunden und nur zur Demo. Die App schützt nichts wirklich.
