import { useState } from 'react';
import { ArrowUpRight, BookOpen, CirclePlay, FileText, Presentation } from 'lucide-react';

export const DEFAULT_ANCHORS = [
  { id: 'presentation', label: 'Presentation', url: null },
  { id: 'demo', label: 'Demo', url: null },
  { id: 'report', label: 'Report', url: null },
  { id: 'documentation', label: 'Documentation', url: null },
];

const anchorIcons = {
  presentation: Presentation,
  demo: CirclePlay,
  report: FileText,
  documentation: BookOpen,
};

function parseLink(value) {
  const text = value.trim();
  if (!text) return null;

  try {
    const url = new URL(text);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    // Keep an incomplete URL in the input while it is being edited.
  }
  return undefined;
}

function DeliverableCard({ anchor, onUrlChange }) {
  const [draft, setDraft] = useState(anchor.url ?? '');
  const [invalid, setInvalid] = useState(false);
  const savedLink = parseLink(anchor.url ?? '');
  const inputId = `anchor-${anchor.id}-url`;
  const errorId = `${inputId}-error`;
  const Icon = anchorIcons[anchor.id];

  function handleChange(event) {
    const text = event.target.value;
    const url = parseLink(text);
    setDraft(text);
    if (url !== undefined) {
      setInvalid(false);
      if (url !== anchor.url) onUrlChange(anchor.id, url);
    }
  }

  function handleBlur() {
    const url = parseLink(draft);
    setInvalid(url === undefined);
    if (url !== undefined) setDraft(url ?? '');
  }

  return (
    <article aria-labelledby={`anchor-${anchor.id}-title`} className="min-w-0 border-2 border-text-primary bg-surface-card px-3 py-3.5 shadow-[4px_4px_0] shadow-text-primary xl:px-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 id={`anchor-${anchor.id}-title`} className="flex items-center gap-2 font-heading text-[22px] font-bold leading-none">
          <Icon aria-hidden="true" className="size-4 shrink-0 text-brand-primary" strokeWidth={2.25} />
          {anchor.label}
        </h3>
        <span role="status" className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase">
          <span aria-hidden="true" className={`size-2.5 rounded-full border border-interaction-line ${savedLink ? 'bg-type-feature' : 'bg-transparent'}`} />
          {savedLink ? 'Linked' : 'Empty'}
        </span>
      </div>
      <div className="flex min-w-0 items-stretch gap-2">
        <label htmlFor={inputId} className="sr-only">{anchor.label} URL</label>
        <input
          id={inputId}
          type="url"
          inputMode="url"
          spellCheck={false}
          autoCapitalize="none"
          placeholder="https://…"
          value={draft}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.currentTarget.blur();
          }}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          className={`min-h-10 min-w-0 flex-1 border-2 bg-surface-card px-2.5 py-1.5 text-sm text-interaction-ink placeholder:text-text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line ${invalid ? 'border-red-800' : 'border-interaction-line'}`}
        />
        {savedLink && (
          <a
            href={savedLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${anchor.label}`}
            className="inline-flex w-10 shrink-0 items-center justify-center border-2 border-interaction-line bg-brand-accent text-interaction-ink hover:bg-surface-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line"
          >
            <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={2.25} />
          </a>
        )}
      </div>
      {invalid && <p id={errorId} className="mt-2 text-xs font-semibold text-red-800">Enter an http:// or https:// URL.</p>}
    </article>
  );
}

export default function DeliverableBoard({ anchors, onUrlChange }) {
  return (
    <section aria-labelledby="deliverables-heading" className="mb-10">
      <div className="mb-5 flex items-center gap-4">
        <h2 id="deliverables-heading" className="font-heading text-4xl font-bold uppercase leading-none">Deliverables</h2>
        <div aria-hidden="true" className="h-0.5 flex-1 bg-text-primary" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {anchors.map((anchor) => <DeliverableCard key={anchor.id} anchor={anchor} onUrlChange={onUrlChange} />)}
      </div>
    </section>
  );
}
