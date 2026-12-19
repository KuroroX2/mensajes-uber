import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import TemplatesList from './pages/TemplatesList'
import TemplateEditor from './pages/TemplateEditor'
import TemplateWizard from './pages/TemplateWizard'

function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/plantillas" element={<TemplatesList />} />
        <Route path="/plantillas/asistente" element={<TemplateWizard />} />
        <Route path="/plantillas/nueva" element={<TemplateEditor />} />
        <Route path="/plantillas/:id" element={<TemplateEditor />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}

export default App
