import type { ReactNode } from 'react'

export type Zustand = 'erledigt' | 'aktiv' | 'offen' | 'entfaellt'

interface SchrittProps {
  nummer: number
  titel: string
  zustand: Zustand
  bedienung: ReactNode
  children: ReactNode
}

// Der Zustand steht als Text da, die Farbe ergänzt ihn nur
const zustandText: Record<Zustand, string> = {
  erledigt: 'erledigt',
  aktiv: 'jetzt dran',
  offen: 'noch nicht',
  entfaellt: 'entfällt',
}

// Ein Schritt im Prüfbericht: links was zu tun ist, rechts was dazugehört
export default function Schritt({ nummer, titel, zustand, bedienung, children }: SchrittProps) {
  return (
    <li className={`schritt ${zustand}`} aria-current={zustand === 'aktiv' ? 'step' : undefined}>
      <div className="schritt-links">
        <p className="schritt-titel">
          {nummer}. {titel} <span className="schritt-zustand">({zustandText[zustand]})</span>
        </p>
        {bedienung}
      </div>
      <div className="schritt-rechts">{children}</div>
    </li>
  )
}
