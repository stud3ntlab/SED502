import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

interface LayoutProps {
  // Die aktuelle Seite, App.tsx gibt sie über die Routen hinein
  children: ReactNode
}

// Rahmen für alle Seiten: header, nav, main und footer wie in ESA 1
export default function Layout({ children }: LayoutProps) {
  return (
    <>
      <header>
        <h1>Council-Prüfstand</h1>
        <p>
          Zwei KI-Modelle prüfen einen Text oder Code unabhängig voneinander, eine Gegenprüfung
          vergleicht die Befunde. Vorher wird geprüft, ob die Auswahl überhaupt rausgehen darf.
        </p>
        {/* NavLink statt <a>: kein Neuladen der Seite, und der aktive Link wird markiert */}
        <nav aria-label="Hauptnavigation">
          <ul>
            <li>
              <NavLink to="/">Prüfauftrag</NavLink>
            </li>
            <li>
              <NavLink to="/bericht">Prüfbericht</NavLink>
            </li>
            <li>
              <NavLink to="/regeln">Regeln</NavLink>
            </li>
          </ul>
        </nav>
      </header>

      <main>{children}</main>

      <footer>
        <p>Erfundene Beispieldaten, nur zur Demo. Das ist keine echte Absicherung.</p>
        <p>ESA 2 · SED502 Frontend Development · WS 2026/27 · student_1 und student_2</p>
      </footer>
    </>
  )
}
