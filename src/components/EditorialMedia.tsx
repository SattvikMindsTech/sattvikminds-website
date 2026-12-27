import { useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  fallbackSubtitle?: string;
  priority?: boolean;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
  priority = false,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src || !src.trim()) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col justify-between bg-site-surface-muted p-6 text-site-ink ${className}`}
      >
        <svg
          className="h-8 w-8 text-site-primary/80"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1" />
          <circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="1" />
          <line x1="16" y1="3" x2="16" y2="29" stroke="currentColor" strokeWidth="1" />
          <line x1="3" y1="16" x2="29" y2="16" stroke="currentColor" strokeWidth="1" />
        </svg>
        <div>
          <p className="font-serif text-lg text-site-ink">{fallbackTitle}</p>
          {fallbackSubtitle && (
            <p className="mt-1 text-xs text-site-ink-muted">{fallbackSubtitle}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

interface ArchitecturalVisualPlateProps {
  type: 'ocd-erp' | 'sattvik-relaxation';
  className?: string;
}

export function ArchitecturalVisualPlate({
  type,
  className = '',
}: ArchitecturalVisualPlateProps) {
  if (type === 'ocd-erp') {
    return (
      <div
        className={`relative overflow-hidden bg-site-canvas text-site-ink ${className}`}
        aria-label="Architectural spatial diagram illustrating clinician-led structured exposure and response-prevention pacing"
      >
        <svg
          viewBox="0 0 640 420"
          className="h-full w-full object-cover"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="ocdWarmCanvas" x1="0" y1="0" x2="640" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--sm-canvas)" />
              <stop offset="52%" stopColor="var(--sm-surface)" />
              <stop offset="100%" stopColor="var(--sm-tint)" />
            </linearGradient>
            <radialGradient id="ocdSunGlow" cx="50%" cy="46%" r="48%">
              <stop offset="0%" stopColor="var(--sm-primary)" stopOpacity="0.14" />
              <stop offset="55%" stopColor="var(--sm-accent)" stopOpacity="0.1" />
              <stop offset="100%" stopColor="var(--sm-canvas)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ocdCenterArch" x1="320" y1="92" x2="320" y2="306" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--sm-card)" stopOpacity="0.92" />
              <stop offset="100%" stopColor="var(--sm-tint-border)" stopOpacity="0.72" />
            </linearGradient>
          </defs>

          <rect width="640" height="420" fill="url(#ocdWarmCanvas)" />
          <rect width="640" height="420" fill="url(#ocdSunGlow)" />

          {/* Soft architectural alcoves showing calm, graduated progression */}
          <path
            d="M96 306V160C96 125.758 123.758 98 158 98C192.242 98 220 125.758 220 160V306H96Z"
            fill="var(--sm-card)"
            fillOpacity="0.58"
            stroke="var(--sm-primary)"
            strokeOpacity="0.26"
            strokeWidth="1.2"
          />
          <path
            d="M250 306V146C250 107.34 281.34 76 320 76C358.66 76 390 107.34 390 146V306H250Z"
            fill="url(#ocdCenterArch)"
            stroke="var(--sm-primary)"
            strokeOpacity="0.62"
            strokeWidth="1.5"
          />
          <path
            d="M420 306V160C420 125.758 447.758 98 482 98C516.242 98 544 125.758 544 160V306H420Z"
            fill="var(--sm-card)"
            fillOpacity="0.58"
            stroke="var(--sm-accent)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          {/* Mindful breath & pause focal rings inside central calm alcove */}
          <circle cx="320" cy="196" r="44" stroke="var(--sm-primary)" strokeOpacity="0.24" strokeWidth="1.2" />
          <circle cx="320" cy="196" r="24" fill="var(--sm-primary)" fillOpacity="0.1" stroke="var(--sm-primary)" strokeOpacity="0.55" strokeWidth="1.3" />
          <circle cx="320" cy="196" r="6" fill="var(--sm-accent)" />

          {/* Graduated clinician-paced timeline */}
          <line x1="72" y1="336" x2="568" y2="336" stroke="var(--sm-primary)" strokeOpacity="0.28" strokeWidth="1.2" />
          <circle cx="158" cy="336" r="4" fill="var(--sm-primary)" fillOpacity="0.55" />
          <circle cx="320" cy="336" r="6" fill="var(--sm-accent)" />
          <circle cx="482" cy="336" r="4" fill="var(--sm-primary)" fillOpacity="0.55" />

          <text
            x="52"
            y="56"
            fill="var(--sm-primary)"
            fontSize="11"
            fontFamily="var(--font-body)"
            letterSpacing="0.4"
          >
            STRUCTURED EXPOSURE SUPPORT
          </text>
          <text
            x="52"
            y="382"
            fill="var(--sm-ink-2)"
            fontSize="11"
            fontFamily="var(--font-body)"
          >
            CLINICIAN-PACED CUES · CALM PAUSE &amp; RESPONSE SUPPORT
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-site-canvas text-site-ink ${className}`}
      aria-label="Architectural spatial diagram illustrating still-water courtyard acoustics and restorative breath symmetry"
    >
      <svg
        viewBox="0 0 640 420"
        className="h-full w-full object-cover"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="relaxWarmMist" x1="0" y1="0" x2="640" y2="420" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--sm-canvas)" />
            <stop offset="100%" stopColor="var(--sm-tint)" />
          </linearGradient>
        </defs>
        <rect width="640" height="420" fill="url(#relaxWarmMist)" />
        <path
          d="M170 360V190C170 107.157 237.157 40 320 40C402.843 40 470 107.157 470 190V360"
          stroke="var(--sm-primary)"
          strokeOpacity="0.32"
          strokeWidth="1.2"
        />
        <path
          d="M206 360V196C206 133.04 257.04 82 320 82C382.96 82 434 133.04 434 196V360"
          stroke="var(--sm-primary)"
          strokeOpacity="0.2"
          strokeWidth="1"
        />
        <ellipse cx="320" cy="296" rx="190" ry="38" stroke="var(--sm-primary)" strokeOpacity="0.24" strokeWidth="1" />
        <ellipse cx="320" cy="296" rx="134" ry="26" stroke="var(--sm-primary)" strokeOpacity="0.38" strokeWidth="1" />
        <ellipse cx="320" cy="296" rx="76" ry="14" stroke="var(--sm-accent)" strokeOpacity="0.65" strokeWidth="1.2" />
        <path
          d="M90 212 C145 162, 195 162, 250 212 C305 262, 355 262, 410 212 C465 162, 515 162, 550 212"
          stroke="var(--sm-primary)"
          strokeOpacity="0.72"
          strokeWidth="1.5"
        />
        <line x1="60" y1="360" x2="580" y2="360" stroke="var(--sm-primary)" strokeOpacity="0.2" strokeWidth="1" />
        <text
          x="52"
          y="64"
          fill="var(--sm-primary)"
          fontSize="11"
          fontFamily="var(--font-body)"
          letterSpacing="0.4"
        >
          RELAXATION &amp; MINDFULNESS SPACE
        </text>
        <text
          x="52"
          y="386"
          fill="var(--sm-ink-2)"
          fontSize="11"
          fontFamily="var(--font-body)"
        >
          STILL-WATER ACOUSTICS · MINDFUL BREATH PACING
        </text>
      </svg>
    </div>
  );
}
