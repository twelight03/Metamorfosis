import { Component, type ReactNode } from 'react';

interface StatusOverlayProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StatusOverlay({ title, message, actionLabel, onAction }: StatusOverlayProps) {
  return (
    <div className="status-center" role="status" aria-live="polite">
      <div className="status-box glass-plate">
        <h2>{title}</h2>
        <p>{message}</p>
        {actionLabel && onAction && (
          <button type="button" className="btn-primary" onClick={onAction}>
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class SceneErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <StatusOverlay
          title="Tampilan 3D Mengalami Kendala"
          message="Perangkat atau browser gagal memuat tampilan 3D. Klik tombol di bawah untuk memuat ulang ruang 3D."
          actionLabel="Muat Ulang Tampilan 3D"
          onAction={() => this.setState({ hasError: false })}
        />
      );
    }
    return this.props.children;
  }
}
