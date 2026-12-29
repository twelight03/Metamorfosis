import { AppProvider, useAppStore } from './state/appStore';
import { GraphicsProvider } from './state/graphicsStore';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { InfoPanel } from './components/InfoPanel';
import { GraphicsDemoPanel } from './components/GraphicsDemoPanel';
import { SceneCanvas } from './three/SceneCanvas';

function AppShell() {
  const { activeView, focusMode } = useAppStore();
  const is3DView = activeView === 'animal' || activeView === 'plant';

  return (
    <div className="app-shell">
      {!(is3DView && focusMode) && <Navbar />}
      <SceneCanvas />
      {activeView === 'home' && <HomeView />}
      {is3DView && !focusMode && <InfoPanel />}
      {is3DView && !focusMode && <GraphicsDemoPanel />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <GraphicsProvider>
        <AppShell />
      </GraphicsProvider>
    </AppProvider>
  );
}
