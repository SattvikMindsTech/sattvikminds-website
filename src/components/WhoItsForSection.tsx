import { useMemo } from 'react';
import { WHO_ITS_FOR_CARDS } from '../data/sattvikData';
import type { InquiryIntent } from './ConsultationAndWaitlist';
import type { PageRoute } from './SiteChrome';
import {
  WhoItsForVariantsPreview,
  type WhoAudienceCardItem,
} from './WhoItsForVariants';

const EDITORIAL_COPY_BY_ID: Record<
  string,
  {
    settingLabel: string;
    editorialHeadline: string;
    editorialLead: string;
    editorialPoints: readonly [string, string, string];
  }
> = {
  hospitals: {
    settingLabel: 'OPD & Inpatient Care',
    editorialHeadline: 'Consistent VR care across every OPD.',
    editorialLead:
      'Give your psychiatry and psychology teams one shared protocol for exposure and behavioral therapy, without dedicating a new room or burdening hospital IT.',
    editorialPoints: [
      'Shared easily across multiple clinicians',
      'Runs inside standard OPD cabins',
      'Session records tracked across follow-ups',
    ],
  },
  clinics: {
    settingLabel: 'Independent Clinics',
    editorialHeadline: 'Keep tough cases moving forward.',
    editorialLead:
      'Handle stubborn phobias, OCD, and social anxiety directly from your consultation chair, with full live control over every trigger inside a 30 minute slot.',
    editorialPoints: [
      'Zero cables, external PCs, or room setup',
      '2 minute hygiene reset between patients',
      'Glasses-friendly standalone headset',
    ],
  },
  'rehab-centers': {
    settingLabel: 'Behavioural Recovery',
    editorialHeadline: 'Build trigger resistance before discharge.',
    editorialLead:
      'Relapse starts when patients meet real-world cues outside the ward. Let them rehearse alcohol, smoking, and social triggers safely under supervision first.',
    editorialPoints: [
      'Graded Cue Exposure Therapy (CET)',
      'One-tap calm reset when cravings spike',
      'Clear progress logged across recovery milestones',
    ],
  },
  'wellness-centers': {
    settingLabel: 'Workplace Mental Health',
    editorialHeadline: 'Wellness sessions employees actually attend.',
    editorialLead:
      'Replace ignored wellness apps with guided 15 minute VR decompression stations that run in any quiet meeting room with zero stigma.',
    editorialPoints: [
      'Turnkey on-site setup in any quiet room',
      '15 to 20 minute guided stress resets',
      'Private clinic referral path for deeper care',
    ],
  },
};

const DETAIL_ROUTE_BY_ID: Record<string, PageRoute> = {
  hospitals: 'healthcare-facilities',
  clinics: 'private-practices',
  'rehab-centers': 'rehab-centers',
  'wellness-centers': 'corporate-wellness',
};

const SESSION_PREVIEW_BY_ID: Record<
  string,
  { sessionImage: string; sessionImageAlt: string }
> = {
  hospitals: {
    sessionImage: '/src/assets/images/env_anxiety_pavilion_1796193376030.jpg',
    sessionImageAlt:
      'Calm coastal glass pavilion inside the VR headset used alongside hospital OPD sessions',
  },
  clinics: {
    sessionImage: '/src/assets/images/env_phobia_skybridge_1796193374719.jpg',
    sessionImageAlt:
      'Graded elevated glass skybridge environment inside the headset paced from a private practice room',
  },
  'rehab-centers': {
    sessionImage: '/src/assets/images/env_depression_courtyard_1796290013238.jpg',
    sessionImageAlt:
      'Quiet sunlit botanical courtyard grounding space inside the headset for recovery support',
  },
  'wellness-centers': {
    sessionImage: '/src/assets/images/env_stress_cedar_1796193373247.jpg',
    sessionImageAlt:
      'Tranquil Himalayan deodar cedar clearing inside the headset for workplace decompression',
  },
};

interface WhoItsForSectionProps {
  onNavigate: (
    route: PageRoute,
    options?: { vrArea?: string | null; sectionId?: string | null }
  ) => void;
  onSelectContactAction: (
    intent: InquiryIntent,
    topic?: string | null,
    role?: string | null
  ) => void;
  hideIntro?: boolean;
  bgClass?: string;
}

export function WhoItsForSection({
  onNavigate,
  onSelectContactAction,
  hideIntro = false,
  bgClass = 'bg-site-surface',
}: WhoItsForSectionProps) {
  const cards = useMemo<WhoAudienceCardItem[]>(
    () =>
      WHO_ITS_FOR_CARDS.map((card) => {
        const editorial = EDITORIAL_COPY_BY_ID[card.id];
        const sessionPreview = SESSION_PREVIEW_BY_ID[card.id];
        return {
          id: card.id,
          index: card.index,
          title: card.title,
          subtitle: card.subtitle,
          settingLabel: editorial?.settingLabel ?? card.subtitle,
          editorialHeadline: editorial?.editorialHeadline ?? card.title,
          editorialLead: editorial?.editorialLead ?? card.description,
          editorialPoints: editorial?.editorialPoints ?? [
            card.highlights[0] ?? '',
            card.highlights[1] ?? '',
            card.highlights[2] ?? '',
          ],
          intent: card.intent,
          topic: card.topic,
          role: card.role,
          image: card.image,
          imageAlt: card.imageAlt,
          sessionImage: sessionPreview?.sessionImage ?? card.image,
          sessionImageAlt: sessionPreview?.sessionImageAlt ?? card.imageAlt,
          detailRoute: DETAIL_ROUTE_BY_ID[card.id] ?? 'healthcare-facilities',
        };
      }),
    []
  );

  return (
    <section
      id="who-its-for"
      aria-label="Who SattvikMinds is built for"
      className={`relative z-10 scroll-mt-24 ${bgClass} pt-2 pb-14 text-site-ink sm:pb-18 lg:pb-20`}
    >
      {!hideIntro && (
        <div className="mx-auto w-full max-w-[1260px] px-5 pt-2 pb-8 sm:px-8 sm:pb-10">
          <h2 className="font-display text-[clamp(2.15rem,4vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-site-ink text-balance">
            Wherever care happens,
            <br />
            <em className="font-editorial italic font-medium tracking-[-0.01em] text-site-primary">
              SattvikMinds fits right in.
            </em>
          </h2>
        </div>
      )}

      <WhoItsForVariantsPreview
        cards={cards}
        onNavigate={onNavigate}
        onSelectContactAction={onSelectContactAction}
      />
    </section>
  );
}
