import { useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function DisclosureMenu({ label, trigger, options, value, onSelect }) {
  const disclosureRef = useRef(null);
  const summaryRef = useRef(null);

  function closeMenu() {
    disclosureRef.current.open = false;
    summaryRef.current.focus();
  }

  function handleKeyDown(event) {
    const disclosure = disclosureRef.current;
    if (event.key === 'Escape' && disclosure.open) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu();
      return;
    }

    const { key } = event;
    if (key !== 'ArrowDown' && key !== 'ArrowUp') return;

    event.preventDefault();
    disclosure.open = true;
    const choices = Array.from(disclosure.querySelectorAll('button'));
    const current = choices.indexOf(document.activeElement);
    const step = key === 'ArrowDown' ? 1 : -1;

    if (current === -1) {
      choices.at(step > 0 ? 0 : -1)?.focus();
    } else {
      choices[(current + step + choices.length) % choices.length].focus();
    }
  }

  return (
    <details
      ref={disclosureRef}
      className="group/menu relative z-10 border-2 border-interaction-line bg-surface-card text-interaction-ink open:shadow-[2px_2px_0] open:shadow-interaction-line"
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false;
        }
      }}
    >
      <summary
        ref={summaryRef}
        aria-label={label}
        className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-2 px-2.5 py-1.5 font-semibold hover:bg-brand-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-interaction-line group-open/menu:bg-brand-accent/50 [&::-webkit-details-marker]:hidden"
      >
        <span className="min-w-0 break-words">{trigger}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 group-open/menu:rotate-180" strokeWidth={2.25} />
      </summary>
      <ul className="border-t-2 border-interaction-line">
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <li key={option.value} className="border-b border-interaction-line/30 last:border-b-0">
              <button
                type="button"
                aria-current={selected || undefined}
                onClick={() => {
                  closeMenu();
                  onSelect(option.value);
                }}
                className={`flex min-h-9 w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-sm font-semibold hover:bg-brand-accent/50 focus-visible:bg-brand-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-interaction-line ${selected ? 'bg-brand-accent' : 'bg-surface-card'}`}
              >
                <span className="min-w-0 break-words">{option.label}</span>
                {selected && <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />}
              </button>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export function TaskSelect({ label, name, defaultValue, options }) {
  const [value, setValue] = useState(defaultValue);
  const selectedLabel = options.find((option) => option.value === value)?.label ?? value;

  return (
    <div className="grid min-w-0 gap-1.5 text-sm font-semibold">
      <span>{label}</span>
      <input type="hidden" name={name} value={value} />
      <DisclosureMenu label={`${label}: ${selectedLabel}`} trigger={selectedLabel} options={options} value={value} onSelect={setValue} />
    </div>
  );
}
