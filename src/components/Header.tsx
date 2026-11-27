import { Camera, RotateCcw } from 'lucide-react';
import { BRAND_NAME, TAGLINE } from '../config/studio';

interface HeaderProps {
  fixtureNotice?: string;
  showReset: boolean;
  onReset: () => void;
}

export function Header({ fixtureNotice, showReset, onReset }: HeaderProps) {
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand-lockup">
            <div className="brand-icon" aria-hidden="true">
              <Camera size={20} />
            </div>
            <div>
              <h1 className="brand-title">{BRAND_NAME}</h1>
              <p className="brand-tagline">{TAGLINE}</p>
            </div>
          </div>

          {showReset && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onReset}
            >
              <RotateCcw size={14} aria-hidden="true" />
              New Demo Enquiry
            </button>
          )}
        </div>
      </header>

      {fixtureNotice && (
        <div className="fixture-banner" role="status">
          <div className="container">{fixtureNotice}</div>
        </div>
      )}
    </>
  );
}
