import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, Mail, RotateCcw } from 'lucide-react';
import { BRAND_DETAILS } from '../data/sattvikData';
import type { PageRoute } from './SiteChrome';

interface NotFoundPageProps {
  onNavigate: (
    route: PageRoute,
    options?: {
      vrArea?: string | null;
      sectionId?: string | null;
    }
  ) => void;
  onBackHome: () => void;
}

export function NotFoundPage({ onNavigate, onBackHome }: NotFoundPageProps) {
  return (
    <div className="flex min-h-[76svh] w-full flex-col justify-center gap-3 overflow-x-clip bg-[#EDF1F6] px-2.5 py-6 sm:px-3 sm:py-10">
      <section className="mx-auto flex w-full max-w-[1260px] flex-col items-center justify-center rounded-[24px] bg-white px-6 py-20 text-center sm:rounded-[32px] sm:px-10 sm:py-28">
        <span className="inline-flex items-center gap-2 rounded-full border border-site-border bg-[#FAF7F0] px-4 py-1.5 font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-site-primary">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-site-accent-spark ring-1 ring-site-primary/25"
          />
          <span>404 · Page Not Found</span>
        </span>

        <h1 className="mt-6 max-w-[640px] font-display text-[clamp(2.2rem,4.5vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-site-ink text-balance">
          This page{' '}
          <em className="font-editorial italic font-medium tracking-[-0.015em] text-site-primary">
            doesn&apos;t exist.
          </em>
        </h1>

        <p className="mt-4 max-w-[46ch] text-[15.5px] leading-[1.64] text-site-ink-2 sm:text-[16.5px]">
          The link you followed may have moved or been typed incorrectly. Head back to explore clinician-led VR therapy environments or talk with our team.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-3 text-[14px] font-semibold text-site-ink shadow-[0_12px_28px_-10px_rgba(17,24,74,0.2)] transition-colors hover:bg-[#FFD35C] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.2} />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate('home', { sectionId: 'environments-preview' })
            }
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-site-border-strong bg-white px-5 py-3 text-[14px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
          >
            <span>Explore VR Modules</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-site-border bg-[#FAF7F0] px-5 py-3 text-[14px] font-semibold text-site-ink-2 transition-colors hover:border-site-primary hover:text-site-primary cursor-pointer"
          >
            <span>Contact Us</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SattvikMinds runtime error:', error, info);
  }

  private handleReload = () => {
    window.location.assign('/');
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-[#EDF1F6] px-4 py-10 text-site-ink antialiased">
        <div className="w-full max-w-[560px] rounded-[28px] border border-site-border bg-white p-8 text-center shadow-[0_22px_54px_-28px_rgba(17,24,74,0.22)] sm:p-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F0] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-site-primary">
            Something went wrong
          </span>

          <h1 className="mt-5 font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold leading-[1.12] tracking-[-0.03em] text-site-ink">
            We couldn&apos;t load this view.
          </h1>

          <p className="mx-auto mt-3 max-w-[44ch] text-[15px] leading-[1.6] text-site-ink-2">
            Please reload the page to return home. If this keeps happening, write directly to{' '}
            <a
              href={`mailto:${BRAND_DETAILS.email}`}
              className="font-semibold text-site-primary underline underline-offset-4"
            >
              {BRAND_DETAILS.email}
            </a>
            .
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-site-accent-spark px-6 py-2.5 text-[14px] font-semibold text-site-ink transition-colors hover:bg-[#FFD35C] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reload page</span>
            </button>

            <a
              href={`mailto:${BRAND_DETAILS.email}?subject=SattvikMinds%20Website%20Support`}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-site-border-strong bg-white px-5 py-2.5 text-[14px] font-semibold text-site-ink transition-colors hover:border-site-primary hover:text-site-primary"
            >
              <Mail className="h-4 w-4" />
              <span>Email support</span>
            </a>
          </div>
        </div>
      </div>
    );
  }
}
