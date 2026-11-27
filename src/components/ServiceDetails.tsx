import { ArrowLeft, Camera } from 'lucide-react';
import { BRAND_NAME, FIXED_PRICE_USD, SERVICE_NAME } from '../config/studio';

interface ServiceDetailsProps {
  onBack: () => void;
  onContinue: () => void;
}

export function ServiceDetails({ onBack, onContinue }: ServiceDetailsProps) {
  return (
    <section className="card" aria-labelledby="service-heading">
      <div className="card-header">
        <span className="badge badge-accent">
          <Camera size={13} aria-hidden="true" />
          {BRAND_NAME}
        </span>
        <h2 id="service-heading" className="card-title" style={{ marginTop: '0.75rem' }}>
          {SERVICE_NAME}
        </h2>
        <p className="card-subtitle">
          A focused 60-minute studio or natural-light session with guided posing and professionally edited digital images.
        </p>
      </div>

      <div className="service-summary-box">
        <div>
          <strong>Session package</strong>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
            60 minutes • Guided direction • High-resolution gallery
          </div>
        </div>
        <div className="price-tag">${FIXED_PRICE_USD}</div>
      </div>

      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
        No payment is collected online in this demo. Confirming reserves your selected studio slot.
      </p>

      <div className="actions-row">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Message
        </button>
        <button type="button" className="btn btn-primary" onClick={onContinue}>
          Choose a Slot
        </button>
      </div>
    </section>
  );
}
