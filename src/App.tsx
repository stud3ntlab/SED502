import { Route, Routes } from 'react-router-dom'
import Layout from './komponenten/Layout.tsx'
import Pruefauftrag from './seiten/Pruefauftrag.tsx'
import Regeln from './seiten/Regeln.tsx'

// Jede Route zeigt später eine Seite aus src/seiten, das Layout bleibt immer gleich
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Pruefauftrag />} />
        <Route path="/regeln" element={<Regeln />} />
      </Routes>
    </Layout>
  )
}
