import { ArrowRight } from 'lucide-react';
import { BRAND_NAME, FIXED_PRICE_USD, SERVICE_NAME, TAGLINE } from '../config/studio';

interface LandingPageProps {
  onStartEnquiry: () => void;
  onExploreSession: () => void;
}

export function LandingPage({ onStartEnquiry, onExploreSession }: LandingPageProps) {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <span className="landing-brand">{BRAND_NAME}</span>
          <nav className="landing-links" aria-label="Primary navigation">
            <button type="button" className="nav-link" onClick={onExploreSession}>
              Session
            </button>
            <button type="button" className="nav-link nav-link-cta" onClick={onStartEnquiry}>
              Make an Enquiry
            </button>
          </nav>
        </div>
      </header>

      <main className="landing-hero">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow">{SERVICE_NAME.toUpperCase()}</p>
          <h1 className="landing-headline">
            <span className="headline-muted">Timeless.</span>
            <span className="headline-strong">Personal.</span>
          </h1>
          <p className="landing-tagline">
            {TAGLINE} Guided 60-minute studio portraits at ${FIXED_PRICE_USD}.
          </p>

          <div className="landing-actions">
            <button
              type="button"
              className="pill-btn pill-btn-light"
              onClick={onExploreSession}
            >
              Explore Session
            </button>
            <button
              type="button"
              className="pill-btn pill-btn-dark"
              onClick={onStartEnquiry}
            >
              Make an Enquiry
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="landing-visual-wrap">
          <img
            src="/hero-camera.jpg"
            alt="Prime Studio mirrorless camera and prime lens"
            className="landing-hero-image"
          />
        </div>
      </main>
    </div>
  );
}
