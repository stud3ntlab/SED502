import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
// Styles aus ESA 1, Vite baut die CSS-Datei beim Build mit ein
import './index.css'

// Null-Prüfung wie in ESA 1: Fehlt #root, gibt es sofort eine klare Fehlermeldung
const root = document.getElementById('root')
if (root === null) {
  throw new Error('Element #root nicht gefunden')
}

// BrowserRouter umschließt die ganze App, damit alle Seiten die Routen kennen.
// StrictMode warnt in der Entwicklung vor typischen Fehlern.
createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
