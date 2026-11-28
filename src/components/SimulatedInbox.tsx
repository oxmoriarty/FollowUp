import { Mail, RefreshCw } from 'lucide-react';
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

        {message.portfolioSample && (
          <figure className="inbox-sample">
            <img
              src={message.portfolioSample.src}
              alt={message.portfolioSample.alt}
              className="inbox-sample-image"
            />
            <figcaption className="inbox-sample-caption">
              {message.portfolioSample.caption}
            </figcaption>
          </figure>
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
