import { RotateCcw } from 'lucide-react';
import { BRAND_NAME, TAGLINE } from '../config/studio';

interface HeaderProps {
  showReset: boolean;
  onReset: () => void;
  onGoHome: () => void;
}

export function Header({ showReset, onReset, onGoHome }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button type="button" className="brand-button" onClick={onGoHome}>
          <span className="brand-title">{BRAND_NAME}</span>
          <span className="brand-tagline">{TAGLINE}</span>
        </button>

        {showReset && (
          <button
            type="button"
            className="pill-btn pill-btn-light pill-btn-sm"
            onClick={onReset}
          >
            <RotateCcw size={13} aria-hidden="true" />
            New Enquiry
          </button>
        )}
      </div>
    </header>
  );
}
