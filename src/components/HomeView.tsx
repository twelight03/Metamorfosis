import { useAppStore } from '../state/appStore';
import { playSoftClick } from '../utils/audio';

function ArrowIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export function HomeView() {
  const { setActiveView, isMuted } = useAppStore();

  const openAnimal = () => {
    playSoftClick(isMuted);
    setActiveView('animal');
  };

  const openPlant = () => {
    playSoftClick(isMuted);
    setActiveView('plant');
  };

  return (
    <main className="home-stage" aria-label="Beranda LIFEVERSE 3D">
      {/* Lapisan keterbacaan lembut di kiri agar tipografi selalu kontras WCAG AA di atas langit 3D */}
      <div className="home-scrim" aria-hidden="true" />

      <section className="home-editorial">
        <h1 className="home-title">
          LIFEVERSE
          <span className="home-title-accent"> 3D</span>
        </h1>
        <p className="home-tagline">
          Jelajahi siklus hidup hewan dan pertumbuhan tumbuhan secara langsung dalam ruang 3D.
        </p>

        <div className="home-cta-row">
          <button type="button" className="btn-accent home-cta-btn" onClick={openAnimal}>
            <span>Jelajahi Dunia Hewan</span>
            <ArrowIcon />
          </button>
        </div>
      </section>

      {/* Portal Dunia 3D Minimalis di bawah layar — kaca kristal membiaskan taman 3D langsung */}
      <section className="home-portals" aria-label="Pilih dunia 3D">
        <button
          type="button"
          className="portal-card glass-chrome"
          onClick={openAnimal}
        >
          <span className="portal-dot is-animal" aria-hidden="true" />
          <span className="portal-copy">
            <strong>Dunia Hewan</strong>
            <span>10 Hewan · 37 Tahap Metamorfosis</span>
          </span>
          <span className="portal-arrow" aria-hidden="true">
            <ArrowIcon />
          </span>
        </button>

        <button
          type="button"
          className="portal-card glass-chrome"
          onClick={openPlant}
        >
          <span className="portal-dot is-plant" aria-hidden="true" />
          <span className="portal-copy">
            <strong>Dunia Tumbuhan</strong>
            <span>Anggrek, Tomat &amp; Pepaya · Cuaca 3D</span>
          </span>
          <span className="portal-arrow" aria-hidden="true">
            <ArrowIcon />
          </span>
        </button>
      </section>
    </main>
  );
}
