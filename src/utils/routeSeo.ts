import { BLOG_ARTICLES } from '../data/pagesData';
import { CLINICAL_ENVIRONMENTS } from '../data/sattvikData';
import type { PageRoute } from '../components/SiteChrome';

export const SITE_ORIGIN = 'https://sattvikminds.com';

interface SeoMeta {
  title: string;
  description: string;
  path: string;
}

const DEFAULT_SEO: SeoMeta = {
  title: 'SattvikMinds | Clinician-Led VR Exposure Therapy',
  description:
    'Standalone wireless VR therapy built alongside practising clinicians for hospitals, private practices, rehab centers, and workplaces across India.',
  path: '/',
};

const ROUTE_SEO_MAP: Partial<Record<PageRoute, SeoMeta>> = {
  home: DEFAULT_SEO,
  specialties: {
    title: 'VR Therapy Modules | SattvikMinds',
    description:
      'Explore clinician-led VR modules across anxiety, phobias, stress & tension, OCD, depression, ADHD, addiction cue-coping, and guided relaxation.',
    path: '/specialties',
  },
  'healthcare-facilities': {
    title: 'For Healthcare Facilities & Hospitals | SattvikMinds',
    description:
      'Standalone wireless VR therapy for psychiatry OPDs, inpatient wards, and teaching hospitals. Zero cables, fast hygiene turnaround, live clinician control.',
    path: '/healthcare-facilities',
  },
  'private-practices': {
    title: 'For Private Practices & Clinics | SattvikMinds',
    description:
      'Run graded VRET, CBT, ERP, and relaxation inside any regular consultation room with a standalone wireless VR kit and live tablet controls.',
    path: '/private-practices',
  },
  'rehab-centers': {
    title: 'For Rehab & De-Addiction Centers | SattvikMinds',
    description:
      'Supervised cue-exposure rehearsal and calming relaxation spaces for inpatient recovery and de-addiction units.',
    path: '/rehab-centers',
  },
  'corporate-wellness': {
    title: 'For Corporate Wellness Teams | SattvikMinds',
    description:
      'Low-stigma guided VR stress-reset sessions designed for modern workplaces, paired with confidential partner-clinic referral paths.',
    path: '/corporate-wellness',
  },
  challenge: {
    title: 'The Challenge: Mental Healthcare Gap in India | SattvikMinds',
    description:
      'Why clinician shortages, avoidance, and early drop-off keep mental healthcare out of reach, and how clinician-led VR supports everyday care.',
    path: '/challenge',
  },
  about: {
    title: 'About Us | SattvikMinds',
    description:
      'Founded by practising psychologist Abhishek Pandey in New Delhi. Learn our journey, clinical design principles, and partner collaborations.',
    path: '/about',
  },
  blogs: {
    title: 'Insights & Clinical VR Guides | SattvikMinds',
    description:
      'Plain-language summaries of peer-reviewed VR trials, clinic setup guides, and practical clinical notes from the SattvikMinds Clinical Team.',
    path: '/insights',
  },
  contact: {
    title: 'Contact Us & Book a Free VR Demo | SattvikMinds',
    description:
      'Schedule a 30-minute live VR walkthrough for your hospital, private clinic, rehab center, or corporate wellness program.',
    path: '/contact',
  },
  admin: {
    title: 'Admin & Metrics Dashboard | SattvikMinds',
    description: 'Internal SattvikMinds leads, insights, and metrics console.',
    path: '/admin',
  },
  'not-found': {
    title: 'Page Not Found | SattvikMinds',
    description: 'The requested page could not be found on SattvikMinds.',
    path: '/404',
  },
};

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(url: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function updateRouteSeo(
  route: PageRoute,
  params?: { specialtyId?: string | null; insightId?: string | null }
) {
  if (typeof document === 'undefined') return;

  let seo: SeoMeta = ROUTE_SEO_MAP[route] ?? DEFAULT_SEO;

  if (route === 'specialty-detail' && params?.specialtyId) {
    const env = CLINICAL_ENVIRONMENTS.find(
      (entry) => entry.id === params.specialtyId
    );
    if (env) {
      seo = {
        title: `${env.condition} VR Therapy Module | SattvikMinds`,
        description: env.summary,
        path: `/specialties/${env.id}`,
      };
    }
  } else if (route === 'insight-detail' && params?.insightId) {
    const article = BLOG_ARTICLES.find(
      (entry) => entry.id === params.insightId
    );
    if (article) {
      seo = {
        title: `${article.title} | SattvikMinds Insights`,
        description: article.excerpt,
        path: `/insights/${article.id}`,
      };
    }
  }

  const canonicalUrl = `${SITE_ORIGIN}${seo.path}`;
  document.title = seo.title;
  setMetaTag('name', 'description', seo.description);
  setMetaTag('property', 'og:title', seo.title);
  setMetaTag('property', 'og:description', seo.description);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('name', 'twitter:title', seo.title);
  setMetaTag('name', 'twitter:description', seo.description);
  setMetaTag(
    'name',
    'robots',
    route === 'admin' || route === 'not-found'
      ? 'noindex, nofollow'
      : 'index, follow'
  );
  setCanonicalLink(canonicalUrl);
}
