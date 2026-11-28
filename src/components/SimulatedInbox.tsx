import { useState } from 'react';
import { ChevronLeft, ChevronRight, Mail, RefreshCw } from 'lucide-react';
import { buildFollowUpMessage } from '../services/messageCopy';
import type { Enquiry, VariationKey } from '../types/booking';

interface SimulatedInboxProps {
  enquiry: Enquiry;
  variation: VariationKey | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onContinue: () => void;
}

export function SimulatedInbox({
  enquiry,
  variation,
  loading,
  error,
  onRetry,
  onContinue,
}: SimulatedInboxProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  if (loading) {
    return (
      <section className="card" aria-busy="true">
        <h2 className="card-title">Checking your messages…</h2>
        <p className="card-subtitle">
          Retrieving your follow-up from Prime Studio.
        </p>
      </section>
    );
  }

  if (error || !variation) {
    return (
      <section className="card" role="alert">
        <h2 className="card-title">Unable to load follow-up message</h2>
        <p className="card-subtitle">
          {error || 'We could not retrieve your follow-up message right now.'}
        </p>
        <div className="actions-row">
          <button type="button" className="pill-btn pill-btn-dark" onClick={onRetry}>
            <RefreshCw size={15} aria-hidden="true" />
            Retry
          </button>
        </div>
      </section>
    );
  }

  const message = buildFollowUpMessage(variation, enquiry);
  const samples = message.portfolioSamples ?? [];
  const safeIndex = samples.length > 0 ? activePhotoIndex % samples.length : 0;
  const activeSample = samples[safeIndex];

  const handlePrev = () => {
    setActivePhotoIndex((prev) => (prev - 1 + samples.length) % samples.length);
  };

  const handleNext = () => {
    setActivePhotoIndex((prev) => (prev + 1) % samples.length);
  };

  return (
    <section className="card" aria-labelledby="inbox-heading">
      <div className="card-header">
        <span className="eyebrow-badge">
          <Mail size={13} aria-hidden="true" />
          Prime Studio Inbox
        </span>
        <h2 id="inbox-heading" className="card-title">
          You have 1 new message
        </h2>
      </div>

      <article className="inbox-card" aria-label="Follow-up message">
        <div className="inbox-meta">
          <span>
            From: <strong>{message.sender}</strong>
          </span>
          <span>To: {enquiry.email || enquiry.name}</span>
        </div>

        <h3 className="inbox-subject">{message.subject}</h3>

        <div className="inbox-body">
          {message.bodyParagraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {activeSample && (
          <div className="inbox-gallery" aria-label="Portfolio samples">
            <figure className="inbox-sample">
              <div className="inbox-sample-stage">
                <img
                  src={activeSample.src}
                  alt={activeSample.alt}
                  className="inbox-sample-image"
                />

                {samples.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="gallery-arrow gallery-arrow-left"
                      onClick={handlePrev}
                      aria-label="Previous sample photograph"
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="gallery-arrow gallery-arrow-right"
                      onClick={handleNext}
                      aria-label="Next sample photograph"
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <figcaption className="inbox-sample-footer">
                <span>{activeSample.caption}</span>
                {samples.length > 1 && (
                  <span className="gallery-counter">
                    {safeIndex + 1} / {samples.length}
                  </span>
                )}
              </figcaption>
            </figure>

            {samples.length > 1 && (
              <div className="gallery-thumbs" role="tablist" aria-label="Choose a sample photo">
                {samples.map((sample, idx) => (
                  <button
                    key={sample.src}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    aria-label={`View ${sample.caption}`}
                    className={`gallery-thumb-btn ${idx === safeIndex ? 'active' : ''}`}
                    onClick={() => setActivePhotoIndex(idx)}
                  >
                    <img src={sample.src} alt="" className="gallery-thumb-img" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </article>

      <div className="actions-row" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="pill-btn pill-btn-dark" onClick={onContinue}>
          {message.ctaLabel}
        </button>
      </div>
    </section>
  );
}
