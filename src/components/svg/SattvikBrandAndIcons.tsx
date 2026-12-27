import type { SVGProps } from 'react';

interface BrandMarkProps {
  className?: string;
  tone?: 'dark' | 'light' | 'moss';
}

/**
 * Bespoke SattvikMinds Brand Mark SVG
 * Combines a calm optical horizon (VR lens) with a centered botanical leaf seed.
 */
export function SattvikLogoMark({
  className = 'h-8 w-8',
  tone = 'dark',
}: BrandMarkProps) {
  const bgFill =
    tone === 'light'
      ? 'rgba(255,255,255,0.16)'
      : tone === 'moss'
        ? 'var(--sm-primary)'
        : 'var(--sm-primary)';
  const strokeColor = 'var(--sm-accent-spark)';
  const innerDot = tone === 'light' ? 'var(--sm-dark)' : bgFill;

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="40" height="40" rx="12" fill={bgFill} />
      <path
        d="M8.5 20C11.5 13.8 15.6 11.4 20 11.4C24.4 11.4 28.5 13.8 31.5 20C28.5 26.2 24.4 28.6 20 28.6C15.6 28.6 11.5 26.2 8.5 20Z"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 14.3C22.6 16.1 24 18 24 20C24 22 22.6 23.9 20 25.7C17.4 23.9 16 22 16 20C16 18 17.4 16.1 20 14.3Z"
        fill={strokeColor}
      />
      <circle cx="20" cy="20" r="1.8" fill={innerDot} />
    </svg>
  );
}

/**
 * Subtle fine-line botanical contour accent for soft sage hero & CTA cards.
 */
export function BotanicalCornerFlourish({
  className = 'h-48 w-48',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M210 10C156 18 112 52 88 104C66 151 36 186 8 208"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.22"
      />
      <path
        d="M212 46C166 56 130 88 108 134C88 175 62 200 32 214"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.16"
      />
      <path
        d="M150 48C152 72 136 92 114 96C112 72 128 52 150 48Z"
        stroke="currentColor"
        strokeWidth="1.1"
        opacity="0.2"
      />
      <path
        d="M106 116C128 118 144 134 144 156C122 154 106 138 106 116Z"
        stroke="currentColor"
        strokeWidth="1.1"
        opacity="0.18"
      />
      <circle cx="88" cy="104" r="3" fill="currentColor" opacity="0.24" />
      <circle cx="132" cy="70" r="2.2" fill="currentColor" opacity="0.2" />
    </svg>
  );
}

export type ClinicalIconName =
  | 'hospital'
  | 'clinic'
  | 'corporate'
  | 'rehab'
  | 'family'
  | 'headset'
  | 'research'
  | 'paper'
  | 'blog'
  | 'safety'
  | 'training'
  | 'clinician-control'
  | 'timer-5'
  | 'leaf-nonpharm'
  | 'sliders'
  | 'safe-reset'
  | 'progress-log'
  | 'hygiene-wipe'
  | 'glasses-fit'
  | 'seated-horizon'
  | 'screening'
  | 'privacy-lock'
  | 'evidence'
  | 'ethics'
  | 'anxiety-wave'
  | 'exposure-steps'
  | 'breath-ring'
  | 'focus-compass'
  | 'helpline'
  | 'demo-play'
  | 'consultation'
  | 'partnership'
  | 'message';

interface ClinicalMicroIconProps extends SVGProps<SVGSVGElement> {
  name: ClinicalIconName;
  className?: string;
}

/**
 * Cohesive 1.75px-stroke clinical vector icon family aligned with Lucide icons.
 */
export function ClinicalMicroIcon({
  name,
  className = 'h-4 w-4',
  ...props
}: ClinicalMicroIconProps) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    className,
    ...props,
  };

  switch (name) {
    case 'hospital':
      return (
        <svg {...common}>
          <path d="M4 20V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14" />
          <path d="M2 20h20" />
          <path d="M12 8v5" />
          <path d="M9.5 10.5h5" />
          <path d="M9 20v-4h6v4" />
        </svg>
      );
    case 'clinic':
      return (
        <svg {...common}>
          <path d="M6 19v-5a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v5" />
          <path d="M4 15v4" />
          <path d="M20 15v4" />
          <path d="M4 19h16" />
          <path d="M9 10V7a3 3 0 0 1 6 0v3" />
        </svg>
      );
    case 'corporate':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="10" height="16" rx="1.5" />
          <path d="M13 10h6a2 2 0 0 1 2 2v8H13" />
          <path d="M6.5 8h3M6.5 12h3M6.5 16h3M16 14h2" />
        </svg>
      );
    case 'rehab':
      return (
        <svg {...common}>
          <path d="M12 3l7 3v5c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V6l7-3Z" />
          <path d="M9 12.5c1.2-2.2 4.8-2.2 6 0" />
          <circle cx="12" cy="14" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'family':
      return (
        <svg {...common}>
          <circle cx="9" cy="8.5" r="2.5" />
          <circle cx="16" cy="9.5" r="2" />
          <path d="M4.5 18.5a4.8 4.8 0 0 1 9 0" />
          <path d="M13.5 18.5a3.8 3.8 0 0 1 6.5-1" />
        </svg>
      );
    case 'headset':
      return (
        <svg {...common}>
          <rect x="2.5" y="7" width="19" height="10" rx="4.5" />
          <path d="M9 17c.8-2 1.8-3 3-3s2.2 1 3 3" />
          <circle cx="8" cy="12" r="1.5" />
          <circle cx="16" cy="12" r="1.5" />
        </svg>
      );
    case 'research':
      return (
        <svg {...common}>
          <path d="M4 19h16" />
          <rect x="6" y="12" width="3" height="7" rx="1" />
          <rect x="11" y="8" width="3" height="11" rx="1" />
          <rect x="16" y="5" width="3" height="14" rx="1" />
        </svg>
      );
    case 'paper':
      return (
        <svg {...common}>
          <path d="M6 3h8l4 4v14H6V3Z" />
          <path d="M14 3v4h4" />
          <path d="M9 11h6M9 15h6M9 18h3" />
        </svg>
      );
    case 'blog':
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
          <path d="M8 7.5h8M8 11.5h6" />
        </svg>
      );
    case 'safety':
      return (
        <svg {...common}>
          <path d="M12 3l7 3v5c0 4.8-3 8.4-7 10-4-1.6-7-5.2-7-10V6l7-3Z" />
          <path d="M9.2 12.2l2 2 3.8-4.2" />
        </svg>
      );
    case 'training':
      return (
        <svg {...common}>
          <circle cx="8.5" cy="7.5" r="2.5" />
          <path d="M3.5 18.5a5 5 0 0 1 10 0" />
          <rect x="14.5" y="7" width="6.5" height="9" rx="1.5" />
          <path d="M17 13h1.5" />
        </svg>
      );
    case 'clinician-control':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="14" rx="2.5" />
          <path d="M7 9h10M7 13h6" />
          <circle cx="15.5" cy="13" r="1.4" fill="currentColor" stroke="none" />
          <path d="M9 21h6" />
        </svg>
      );
    case 'timer-5':
      return (
        <svg {...common}>
          <circle cx="12" cy="13" r="7.5" />
          <path d="M12 13V9.5" />
          <path d="M12 13l2.6 1.5" />
          <path d="M9.5 3h5" />
        </svg>
      );
    case 'leaf-nonpharm':
      return (
        <svg {...common}>
          <path d="M19 5c-6.5 0-12 3.5-13.5 11.5 5 1 11.5-1.5 13.5-11.5Z" />
          <path d="M5.5 19c1.5-3.2 4.5-6.2 9-8.5" />
        </svg>
      );
    case 'sliders':
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
          <circle cx="9" cy="7" r="2" fill="currentColor" />
          <circle cx="15" cy="12" r="2" fill="currentColor" />
          <circle cx="11" cy="17" r="2" fill="currentColor" />
        </svg>
      );
    case 'safe-reset':
      return (
        <svg {...common}>
          <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9" />
          <path d="M4.5 4.5V9H9" />
          <circle cx="12" cy="12" r="2.2" />
        </svg>
      );
    case 'progress-log':
      return (
        <svg {...common}>
          <rect x="4" y="3.5" width="16" height="17" rx="2.5" />
          <path d="M8 9h8M8 13h5M8 17h3" />
          <path d="M14.5 15.5l1.5 1.5 3-3.2" />
        </svg>
      );
    case 'hygiene-wipe':
      return (
        <svg {...common}>
          <rect x="4" y="8" width="16" height="9" rx="4" />
          <path d="M9 17c.8-1.6 1.8-2.4 3-2.4s2.2.8 3 2.4" />
          <path d="M17.5 3.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6.6-1.5Z" />
        </svg>
      );
    case 'glasses-fit':
      return (
        <svg {...common}>
          <rect x="3" y="9" width="7" height="6" rx="2.5" />
          <rect x="14" y="9" width="7" height="6" rx="2.5" />
          <path d="M10 12h4" />
          <path d="M2 11h1M21 11h1" />
        </svg>
      );
    case 'seated-horizon':
      return (
        <svg {...common}>
          <path d="M3 15h18" />
          <path d="M6 15a6 6 0 0 1 12 0" />
          <path d="M7 19h10" />
        </svg>
      );
    case 'screening':
      return (
        <svg {...common}>
          <path d="M9 4h6v3H9V4Z" />
          <path d="M9 5.5H6a1.5 1.5 0 0 0-1.5 1.5v12.5A1.5 1.5 0 0 0 6 21h12a1.5 1.5 0 0 0 1.5-1.5V7A1.5 1.5 0 0 0 18 5.5h-3" />
          <path d="M8.5 12l2 2 5-4.5" />
          <path d="M8.5 17h7" />
        </svg>
      );
    case 'privacy-lock':
      return (
        <svg {...common}>
          <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
          <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
          <circle cx="12" cy="15.2" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'evidence':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4 4" />
          <path d="M8.5 11.2l1.8 1.8 3.5-3.8" />
        </svg>
      );
    case 'ethics':
      return (
        <svg {...common}>
          <path d="M12 4v16" />
          <path d="M6 8h12" />
          <path d="M6 8l-2.5 5h5L6 8Z" />
          <path d="M18 8l-2.5 5h5L18 8Z" />
          <path d="M9 20h6" />
        </svg>
      );
    case 'anxiety-wave':
      return (
        <svg {...common}>
          <path d="M3 13c2-5 4-5 6 0s4 5 6 0 4-5 6 0" />
          <path d="M3 17.5c3-1.5 6-1.5 9 0s6 1.5 9 0" opacity="0.5" />
        </svg>
      );
    case 'exposure-steps':
      return (
        <svg {...common}>
          <path d="M4 19h4v-4h4v-4h4V7h4" />
          <circle cx="20" cy="7" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'breath-ring':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" opacity="0.35" />
          <circle cx="12" cy="12" r="5" opacity="0.7" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'focus-compass':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5" />
        </svg>
      );
    case 'helpline':
      return (
        <svg {...common}>
          <path d="M6.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4.5 6.7 2 2 0 0 1 6.5 4.5Z" />
          <path d="M15 5a4 4 0 0 1 4 4" />
        </svg>
      );
    case 'demo-play':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <polygon points="10,8.8 16,12 10,15.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'consultation':
      return (
        <svg {...common}>
          <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H10l-4.5 3.5V16A2.5 2.5 0 0 1 4 13.5v-7Z" />
          <path d="M8.5 9.5h7M8.5 12.5h4.5" />
        </svg>
      );
    case 'partnership':
      return (
        <svg {...common}>
          <circle cx="8" cy="12" r="4" />
          <circle cx="16" cy="12" r="4" />
        </svg>
      );
    case 'message':
    default:
      return (
        <svg {...common}>
          <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
          <path d="M4.5 7l7.5 5.5L19.5 7" />
        </svg>
      );
  }
}
