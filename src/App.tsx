import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import ApplicationPage from './pages/ApplicationPage'
import AudioPage from './pages/AudioPage'
import { NotationLayer, NotationToggle } from './components/NotationLayer'
import ExamPage from './pages/ExamPage'
import HomePage from './pages/HomePage'
import LevelPage from './pages/LevelPage'
import ModulePage from './pages/ModulePage'
import PracticalPage from './pages/PracticalPage'
import { BackingPage, MetronomePage, ProgressPage } from './pages/ToolsPages'
import { Trainer, TrainerList, TunerPage } from './pages/TrainersPage'

export default function App() {
  return (
    <HashRouter>
      <NotationLayer />
      <header className="top">
        <NavLink to="/" className="brand">Trilha da guitarra</NavLink>
        <nav>
          <NavLink to="/" end>Trilha</NavLink>
          <NavLink to="/treinos">Treinos</NavLink>
          <NavLink to="/ferramentas/metronomo">Metrônomo</NavLink>
          <NavLink to="/ferramentas/backing">Backing</NavLink>
          <NavLink to="/ferramentas/afinador">Afinador</NavLink>
          <NavLink to="/ferramentas/audio">Áudio</NavLink>
          <NavLink to="/progresso">Progresso</NavLink>
        </nav>
        <NotationToggle />
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/nivel/:levelId" element={<LevelPage />} />
          <Route path="/nivel/:levelId/modulo/:moduleId" element={<ModulePage />} />
          <Route path="/nivel/:levelId/teorica" element={<ExamPage kind="theory" />} />
          <Route path="/nivel/:levelId/retencao" element={<ExamPage kind="retention" />} />
          <Route path="/nivel/:levelId/pratica/:itemId" element={<PracticalPage />} />
          <Route path="/nivel/:levelId/aplicacao" element={<ApplicationPage />} />
          <Route path="/treinos" element={<TrainerList />} />
          <Route path="/treinos/:trainerId" element={<Trainer />} />
          <Route path="/ferramentas/metronomo" element={<MetronomePage />} />
          <Route path="/ferramentas/backing" element={<BackingPage />} />
          <Route path="/ferramentas/afinador" element={<TunerPage />} />
          <Route path="/ferramentas/audio" element={<AudioPage />} />
          <Route path="/progresso" element={<ProgressPage />} />
          <Route path="*" element={<p>Página não encontrada.</p>} />
        </Routes>
      </main>
    </HashRouter>
  )
}
