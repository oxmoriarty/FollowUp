import { useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import {
  BRAND_NAME,
  PHOTOGRAPHY_REASONS,
  SAMPLE_ENQUIRIES,
  SERVICE_NAME,
} from '../config/studio';
import type { PhotographyReason } from '../types/booking';

interface EnquiryFormProps {
  onSubmit: (values: {
    name: string;
    email: string;
    reason: PhotographyReason;
    optionalNote: string;
  }) => void;
}

export function EnquiryForm({ onSubmit }: EnquiryFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState<PhotographyReason>(PHOTOGRAPHY_REASONS[0]);
  const [optionalNote, setOptionalNote] = useState('');
  const [sampleIndex, setSampleIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleUseSample = () => {
    const sample = SAMPLE_ENQUIRIES[sampleIndex % SAMPLE_ENQUIRIES.length]!;
    setName(sample.name);
    setEmail(sample.email);
    setReason(sample.reason);
    setOptionalNote(sample.optionalNote);
    setSampleIndex((prev) => (prev + 1) % SAMPLE_ENQUIRIES.length);
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name to submit an enquiry.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    onSubmit({
      name: name.trim(),
      email: email.trim(),
      reason,
      optionalNote: optionalNote.trim(),
    });
  };

  return (
    <section className="card" aria-labelledby="enquiry-heading">
      <div className="card-header">
        <span className="eyebrow-badge">{SERVICE_NAME}</span>
        <h2 id="enquiry-heading" className="card-title">
          Tell {BRAND_NAME} about your session
        </h2>
        <p className="card-subtitle">
          Share a few details below and we&apos;ll follow up right away with your next steps.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="customer-name" className="form-label">
              Full name
            </label>
            <input
              id="customer-name"
              name="name"
              type="text"
              className="input"
              placeholder="e.g. Sarah Jenkins"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="customer-email" className="form-label">
              Email address
            </label>
            <input
              id="customer-email"
              name="email"
              type="email"
              className="input"
              placeholder="e.g. sarah@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="session-reason" className="form-label">
            What is this photography session for?
          </label>
          <select
            id="session-reason"
            name="reason"
            className="select"
            value={reason}
            onChange={(e) => setReason(e.target.value as PhotographyReason)}
          >
            {PHOTOGRAPHY_REASONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="optional-note" className="form-label">
            Anything specific you have in mind? (optional)
          </label>
          <textarea
            id="optional-note"
            name="optionalNote"
            className="textarea"
            rows={3}
            placeholder="e.g. Looking for natural lighting and a relaxed backdrop."
            value={optionalNote}
            onChange={(e) => setOptionalNote(e.target.value)}
          />
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="actions-row">
          <button
            type="button"
            className="pill-btn pill-btn-light"
            onClick={handleUseSample}
          >
            <Sparkles size={15} aria-hidden="true" />
            Quick-Fill Sample
          </button>

          <button type="submit" className="pill-btn pill-btn-dark">
            Submit Enquiry
          </button>
        </div>
      </form>
    </section>
  );
}
