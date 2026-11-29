import { Route, Routes } from 'react-router-dom'

// Jede Route zeigt später eine Seite aus src/seiten
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<h1>Council-Prüfstand</h1>} />
    </Routes>
  )
}
