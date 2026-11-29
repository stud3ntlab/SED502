import { Route, Routes } from 'react-router-dom'
import Layout from './komponenten/Layout.tsx'

// Jede Route zeigt später eine Seite aus src/seiten, das Layout bleibt immer gleich
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<h2>Prüfauftrag</h2>} />
      </Routes>
    </Layout>
  )
}
