import { useAppStore, type AppView } from '../state/appStore';
import { useGraphicsStore } from '../state/graphicsStore';
import { playSoftClick } from '../utils/audio';

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'Beranda' },
  { id: 'animal', label: 'Dunia Hewan' },
  { id: 'plant', label: 'Dunia Tumbuhan' },
];

function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      {muted ? (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      ) : (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>
      )}
    </svg>
  );
}

function HamburgerIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
    </svg>
  );
}

export function Navbar() {
  const {
    activeView,
    setActiveView,
    isMuted,
    toggleMuted,
    infoPanelOpen,
    setInfoPanelOpen,
  } = useAppStore();
  const { graphics, setPanelOpen } = useGraphicsStore();

  const is3DView = activeView === 'animal' || activeView === 'plant';

  const handleToggleInfo = () => {
    playSoftClick(isMuted);
    const next = !infoPanelOpen;
    setInfoPanelOpen(next);
    if (next) setPanelOpen(false);
  };

  const handleToggleGraphics = () => {
    playSoftClick(isMuted);
    const next = !graphics.panelOpen;
    setPanelOpen(next);
    if (next) setInfoPanelOpen(false);
  };

  return (
    <header className="top-navbar-wrap">
      <nav className="top-navbar glass-chrome" aria-label="Navigasi utama LIFEVERSE 3D">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            playSoftClick(isMuted);
            setActiveView('home');
          }}
          aria-label="Kembali ke Beranda LIFEVERSE 3D"
        >
          <span className="brand-mark" aria-hidden="true">
            L3D
          </span>
          <span>LIFEVERSE 3D</span>
        </button>

        <div className="nav-tabs" role="tablist" aria-label="Pilih modul belajar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const toneClass = item.id === 'animal' ? 'is-animal' : '';
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`nav-tab ${isActive ? `is-active ${toneClass}` : ''}`}
                onClick={() => {
                  playSoftClick(isMuted);
                  setActiveView(item.id);
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="nav-actions">
          {is3DView && (
            <button
              type="button"
              className={`icon-pill-btn ${infoPanelOpen ? 'is-active' : ''}`}
              onClick={handleToggleInfo}
              aria-expanded={infoPanelOpen}
              aria-controls="info-materi-drawer"
            >
              Materi
            </button>
          )}
          <button
            type="button"
            className="icon-pill-btn icon-only-btn"
            onClick={toggleMuted}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Aktifkan suara' : 'Matikan suara'}
            title={isMuted ? 'Suara mati' : 'Suara aktif'}
          >
            <SpeakerIcon muted={isMuted} />
          </button>
          {is3DView && (
            <button
              type="button"
              className={`icon-pill-btn icon-only-btn ${graphics.panelOpen ? 'is-active' : ''}`}
              onClick={handleToggleGraphics}
              aria-expanded={graphics.panelOpen}
              aria-controls="graphics-demo-drawer"
              aria-label="Buka Panel"
              title="Panel"
            >
              <HamburgerIcon />
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
