import { useState } from 'react';
import { Check, ChevronDown, Clock, Copy, Mail, Trash2 } from 'lucide-react';
import {
  buildInquiryMailtoHref,
  formatInquirySummaryText,
  type SavedInquiryItem,
} from '../utils/inquiryHistory';

interface LocalInquiryHistoryPanelProps {
  items: SavedInquiryItem[];
  onRemoveItem: (referenceId: string) => void;
  onClearAll: () => void;
}

export function LocalInquiryHistoryPanel({
  items,
  onRemoveItem,
  onClearAll,
}: LocalInquiryHistoryPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (items.length === 0) return null;

  const handleCopy = async (item: SavedInquiryItem) => {
    try {
      await navigator.clipboard.writeText(formatInquirySummaryText(item));
      setCopiedId(item.referenceId);
      setTimeout(() => {
        setCopiedId((prev) => (prev === item.referenceId ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API might be unavailable in restricted frames
    }
  };

  return (
    <div className="mt-5 rounded-[18px] border border-site-border bg-site-surface/70">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-site-surface cursor-pointer"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-site-ink">
          <Clock className="h-3.5 w-3.5 text-site-accent" />
          <span>Saved local inquiry history ({items.length})</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-site-ink-muted transition-transform ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {expanded && (
        <div className="border-t border-site-border px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11.5px] text-site-ink-muted">
            <span>Stored on this browser only</span>
            <button
              type="button"
              onClick={onClearAll}
              className="font-medium text-site-ink-muted underline underline-offset-4 hover:text-site-ink cursor-pointer"
            >
              Clear history
            </button>
          </div>

          <ul className="space-y-2 max-h-[260px] overflow-y-auto pr-0.5">
            {items.map((item) => {
              const isCopied = copiedId === item.referenceId;
              const dateLabel = new Date(item.createdAt).toLocaleDateString(
                undefined,
                {
                  day: 'numeric',
                  month: 'short',
                }
              );

              return (
                <li
                  key={item.referenceId}
                  className="rounded-xl border border-site-border bg-site-card p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-site-ink">
                      {item.intentLabel} · {item.organisation}
                    </span>
                    <span className="font-mono text-[10.5px] text-site-ink-muted tabular-nums">
                      {item.referenceId} · {dateLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-site-ink-muted">
                    {item.fullName} ({item.role}) · {item.city}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <a
                      href={buildInquiryMailtoHref(item)}
                      className="inline-flex items-center gap-1.5 rounded-[6px] bg-site-primary px-2.5 py-1 text-[11px] font-medium text-white hover:bg-site-primary-hover"
                    >
                      <Mail className="h-3 w-3" />
                      <span>Open email draft</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="inline-flex items-center gap-1 rounded-[6px] border border-site-border bg-site-surface px-2.5 py-1 text-[11px] font-medium text-site-ink hover:bg-site-canvas cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3 w-3 text-site-accent" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy summary</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.referenceId}`}
                      onClick={() => onRemoveItem(item.referenceId)}
                      className="ml-auto inline-flex items-center justify-center rounded-[6px] p-1 text-site-ink-subtle hover:text-site-ink cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
