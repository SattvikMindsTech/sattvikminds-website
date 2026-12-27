import {
  AUDIENCE_CLINICIANS_IMAGE,
  AUDIENCE_HOSPITAL_CLINICAL_IMAGE,
  COUNSELLING_CARD_IMAGE,
  FAQ_CONSULTATION_IMAGE,
  HERO_IMAGE,
  MINDORA_CLOSING_SUNSET_IMAGE,
  MINDORA_COLLAGE_CALM_IMAGE,
  SERVICE_CORPORATE_IMAGE,
  SESSION_STEP_IMMERSION_IMAGE,
  SESSION_STEP_INTAKE_IMAGE,
  SESSION_STEP_REFLECT_IMAGE,
  TURNKEY_KIT_IMAGE,
  WHY_VR_IMAGE,
} from './sattvikData';

/* ============================================================================
   NEWLY GENERATED BESPOKE PAGE HERO PHOTOGRAPHY
   ============================================================================ */
export const HEALTHCARE_FACILITIES_HERO_IMAGE =
  '/src/assets/images/healthcare_opd_cabin_hero_1797060620224.jpg';
export const HOME_CTA_CLINICAL_VR_IMAGE =
  '/src/assets/images/home_cta_clinical_vr_bg_1797060622374.jpg';
export const CHAIR_HEADSET_CTA_IMAGE =
  '/src/assets/images/chair_headset_room_cta_1798111206280.jpg';
export const LEARN_VR_TRAINING_IMAGE =
  '/src/assets/images/learn_vr_training_editorial_1797060622661.jpg';
export const PRIVATE_PRACTICE_HERO_IMAGE =
  '/src/assets/images/private_practice_hero_1796983858590.jpg';
export const CORPORATE_WELLNESS_HERO_IMAGE =
  '/src/assets/images/corporate_wellness_hero_1796983858025.jpg';
export const ABOUT_FOUNDER_STUDIO_IMAGE =
  '/src/assets/images/about_founder_studio_1796983858433.jpg';
export const CLINICAL_RESEARCH_HERO_IMAGE =
  '/src/assets/images/clinical_research_hero_1796983859458.jpg';
export const EDITORIAL_BLOGS_HERO_IMAGE =
  '/src/assets/images/editorial_blogs_hero_1796983867979.jpg';

export interface PageKpiItem {
  id: string;
  figure: string;
  label: string;
  detail: string;
  source: string;
}

/* ============================================================================
   1. FOR HEALTHCARE FACILITIES DATA
   ============================================================================ */
export const HEALTHCARE_KPI_STATS: PageKpiItem[] = [
  {
    id: 'opd-setup',
    figure: 'Fast',
    label: 'Between-patient turnaround',
    detail:
      'Standalone wireless headsets sanitize with clinical wipes and launch straight into the next session.',
    source: 'OPD workflow ready',
  },
  {
    id: 'zero-wiring',
    figure: '0 cables',
    label: 'No room renovation needed',
    detail:
      'Operates inside existing psychiatry and psychology consultation cabins without towers, cables, or wall sensors.',
    source: 'Standalone architecture',
  },
  {
    id: 'safe-reset',
    figure: '< 1 sec',
    label: 'Instant Safe-Space reset',
    detail:
      'Clinicians can pause any environment immediately or return the patient to a quiet baseline room in one tap.',
    source: 'Clinician safety controls',
  },
  {
    id: 'clinician-control',
    figure: '100%',
    label: 'Clinician-led live pacing',
    detail:
      'Doctors and psychologists gate every level change, monitor comfort live, and hold a one-tap calm reset.',
    source: 'Safety-first protocol',
  },
];

export interface DepartmentTrack {
  id: string;
  label: string;
  departmentName: string;
  headline: string;
  summary: string;
  workflowFit: string[];
  recommendedModules: string[];
  operationalOutcome: string;
  image: string;
  imageAlt: string;
}

export const HEALTHCARE_DEPARTMENT_TRACKS: DepartmentTrack[] = [
  {
    id: 'psychiatry-opd',
    label: 'Psychiatry OPD',
    departmentName: 'Outpatient Psychiatry & Psychology',
    headline: 'Structured immersive sessions that fit 20–30 minute OPD slots.',
    summary:
      'Run condition-specific VR protocols inside standard OPD cabins, delivering structured exposure and calm within 20–30 minute slots.',
    workflowFit: [
      'Register patients once and track multi-visit exposure progression on a shared clinical dashboard',
      'Combine pharmacotherapy with active, non-pharmacological anxiety and depression protocols',
      'Delegate supervised VR delivery to trained department psychologists under consultant oversight',
    ],
    recommendedModules: [
      'Graded Anxiety & Social Exposure',
      'Depression Behavioural Activation',
      'Calm Relaxation & Breath Pacing',
    ],
    operationalOutcome:
      'Consistent session structure across busy outpatient schedules.',
    image: AUDIENCE_HOSPITAL_CLINICAL_IMAGE,
    imageAlt: 'Sunlit hospital outpatient psychiatry consultation room',
  },
  {
    id: 'inpatient-wards',
    label: 'Inpatient & Step-Down',
    departmentName: 'Inpatient Psychiatry & Stabilization Units',
    headline: 'Calm restorative relaxation spaces for acute wards and pre-discharge rehearsal.',
    summary:
      'Portable wireless headsets bring sunlit relaxation spaces to inpatient wards and rehearse everyday transitions before discharge.',
    workflowFit: [
      'Seated, glasses-friendly headsets move effortlessly between quiet therapy rooms and wards',
      'Non-porous medical-grade cushions wipe clean in under two minutes for hospital infection control',
      'Consent-gated trauma and grounding environments ensure predictable sensory pacing',
    ],
    recommendedModules: [
      'Restorative Nature Relaxation Spaces',
      'Trauma-Informed Grounding Terraces',
      'Pre-Discharge Social Confidence Rooms',
    ],
    operationalOutcome:
      'Adds structured, non-pharmacological calm to inpatient routines without extra facility footprint.',
    image: SESSION_STEP_IMMERSION_IMAGE,
    imageAlt: 'Clinician guiding a seated patient inside a calm hospital therapy room',
  },
  {
    id: 'rehab-deaddiction',
    label: 'Rehab & De-Addiction',
    departmentName: 'Behavioural Health & Addiction Recovery',
    headline: 'Safe cue-reactivity rehearsal and urge down-regulation indoors.',
    summary:
      'Supervised VR cue-coping lets recovering patients practise craving awareness and refusal skills in a safe, reversible indoor setting.',
    workflowFit: [
      'Introduce graded social and everyday triggers only when the patient is clinically ready',
      'Pause mid-cue for urge-surfing coaching and coping skill reinforcement',
      'Switch in one tap to a calm coastal relaxation space whenever arousal climbs too rapidly',
    ],
    recommendedModules: [
      'Substance Cue-Coping Lounges',
      'OCD Supervised ERP Interiors',
      'Mindful Sensory Grounding',
    ],
    operationalOutcome:
      'Turns abstract relapse-prevention talk into repeatable, clinician-supervised skill rehearsal.',
    image: COUNSELLING_CARD_IMAGE,
    imageAlt: 'Quiet counselling space for supervised rehabilitation care',
  },
  {
    id: 'teaching-hospitals',
    label: 'Academic & Training',
    departmentName: 'Medical Colleges & Teaching Hospitals',
    headline: 'Standardised VR environments for academic teaching and clinical training.',
    summary:
      'Standardised intensity tiers and structured session logs built for psychiatry and psychology teaching departments.',
    workflowFit: [
      'Reproducible intensity tiers across social, phobia, relaxation, and activation environments',
      'Structured session logs recording module usage, intensity levels, and clinician notes',
      'Direct onboarding and staff training with the SattvikMinds team in New Delhi',
    ],
    recommendedModules: [
      'Full 8-Module VR Library',
      'Standardised Level Progression Logs',
      'Academic Teaching Guides',
    ],
    operationalOutcome:
      'Supports structured, reproducible training inside Indian teaching hospitals.',
    image: AUDIENCE_CLINICIANS_IMAGE,
    imageAlt: 'Hospital clinicians reviewing standalone VR hardware and session records',
  },
];

/* ============================================================================
   2. FOR PRIVATE PRACTICES DATA
   ============================================================================ */
export const PRIVATE_PRACTICE_KPI_STATS: PageKpiItem[] = [
  {
    id: 'cabin-footprint',
    figure: '1 Chair',
    label: 'Fits any consultation room',
    detail:
      'All protocols are designed for seated therapy inside ordinary 10×10 ft clinics, with no dedicated VR studio required.',
    source: 'Seated clinical design',
  },
  {
    id: 'setup-speed',
    figure: 'Zero-cable',
    label: 'Ready before every visit',
    detail:
      'Power on the standalone headset, open your clinician tablet, and select the patient’s starting level in seconds.',
    source: 'Zero-cable workflow',
  },
  {
    id: 'module-breadth',
    figure: 'Multi-Session',
    label: 'Expanding VR environments',
    detail:
      'Covers anxiety, phobias, stress & tension, OCD, depression, ADHD, addiction (alcohol & smoking), and relaxation, with more VR sessions steadily in development.',
    source: 'Growing VR suite',
  },
  {
    id: 'clinician-control',
    figure: '1 Tap',
    label: 'Live clinician console',
    detail:
      'Every exposure step, pause, and immediate relaxation space return stays directly in the practitioner’s hands.',
    source: 'Real-time session control',
  },
];

export interface ClinicSessionMode {
  id: string;
  label: string;
  duration: string;
  headline: string;
  whenToUse: string;
  clinicianAction: string[];
  patientExperience: string;
  image: string;
  imageAlt: string;
}

export const PRIVATE_PRACTICE_SESSION_MODES: ClinicSessionMode[] = [
  {
    id: 'first-visit',
    label: 'First-visit grounding',
    duration: '10–15 min inside a 50-min consult',
    headline: 'Ease first-session apprehension with a gentle coastal relaxation space.',
    whenToUse:
      'Ideal for anxious or hesitant first-time clients who find direct verbal exploration overwhelming on day one.',
    clinicianAction: [
      'Introduce the lightweight standalone headset after standard clinical intake and screening',
      'Guide 10 minutes of paced visual breathing in a sunlit nature relaxation space while speaking calmly',
      'Use the immediate felt sense of calm to build rapport and plan next visits',
    ],
    patientExperience:
      'Leaves the very first appointment having practiced a concrete regulation skill rather than only recounting distress.',
    image: SESSION_STEP_INTAKE_IMAGE,
    imageAlt: 'Client seated calmly in a private clinic preparing a standalone VR headset',
  },
  {
    id: 'graded-exposure',
    label: 'Graded exposure',
    duration: '20–30 min clinician-paced',
    headline: 'Bring heights, crowds, flights, and domestic ERP cues into your office.',
    whenToUse:
      'Built for social anxiety, public speaking fear, acrophobia, claustrophobia, flight fear, and supervised OCD ERP.',
    clinicianAction: [
      'Select the exact hierarchy level matched to the client’s SUDS comfort score',
      'Increase or dial back crowd density, height, or domestic cues live from your tablet',
      'Pause anytime for cognitive restructuring or trigger a one-tap return to a calm room',
    ],
    patientExperience:
      'Experiences authentic, repeatable exposure steps without the cost, stigma, or unpredictability of public outings.',
    image: TURNKEY_KIT_IMAGE,
    imageAlt: 'Standalone wireless VR headset kit on a clean consultation surface',
  },
  {
    id: 'behavioural-activation',
    label: 'Behavioural activation',
    duration: '15–20 min restorative block',
    headline: 'Support low-energy depression and scattered attention with sensory anchors.',
    whenToUse:
      'Helpful when clients lack momentum for real-world behavioural activation or struggle with everyday focus.',
    clinicianAction: [
      'Choose sunlit botanical courtyards or low-clutter focus rooms tailored to daily energy',
      'Deliver gentle verbal guidance alongside subtle visual breath and attention cues',
      'Review completed environments and comfort notes together before closing the hour',
    ],
    patientExperience:
      'Engages effortlessly with warm visual anchors that make paced breathing and focus practice feel achievable.',
    image: HERO_IMAGE,
    imageAlt: 'Warm sunlit clinical relaxation space for private practice therapy',
  },
  {
    id: 'follow-up-continuity',
    label: 'Progress review',
    duration: '5-min closing debrief',
    headline: 'Turn every session into visible, encouraging clinical momentum.',
    whenToUse:
      'At the close of every session to consolidate learning and map the next visit’s exposure or relaxation goal.',
    clinicianAction: [
      'Review completed levels and session duration on the connected clinician dashboard',
      'Show clients how their tolerance progressed from level 1 to higher tiers across visits',
      'Set clear, collaborative expectations for the next week’s appointment',
    ],
    patientExperience:
      'Sees visible milestones of their own progress, strengthening motivation to complete the full course of care.',
    image: FAQ_CONSULTATION_IMAGE,
    imageAlt: 'Clinician reviewing session progress notes inside a quiet consultation space',
  },
];

/* ============================================================================
   3. FOR CORPORATE WELLNESS DATA
   ============================================================================ */
export const CORPORATE_KPI_STATS: PageKpiItem[] = [
  {
    id: 'session-length',
    figure: '15–20 min',
    label: 'Fits inside a workday break',
    detail:
      'Short, high-impact clinician-led VR Therapy decompression fits between meetings without pulling teams off delivery.',
    source: 'Workday-friendly format',
  },
  {
    id: 'stigma-barrier',
    figure: 'Low-stigma',
    label: 'Approachable first step',
    detail:
      'Employees who hesitate to book traditional counselling readily try a calm, immersive stress-reset station.',
    source: 'High voluntary uptake',
  },
  {
    id: 'facilitator-led',
    figure: 'Psychologist',
    label: 'Clinically led workshops',
    detail:
      'Every corporate workshop is designed and facilitated with practising mental health professionals and never left unsupervised.',
    source: 'Clinical oversight',
  },
  {
    id: 'referral-bridge',
    figure: 'Private',
    label: 'Discreet clinic referral path',
    detail:
      'Employees seeking deeper individual care can privately connect with offering clinics without employer disclosure.',
    source: 'Privacy-first design',
  },
];

export interface CorporateProgrammeFormat {
  id: string;
  label: string;
  cadence: string;
  headline: string;
  idealFor: string;
  whatsIncluded: string[];
  workplaceImpact: string;
  image: string;
  imageAlt: string;
}

export const CORPORATE_PROGRAMME_FORMATS: CorporateProgrammeFormat[] = [
  {
    id: 'decompression-camp',
    label: 'On-site wellness day',
    cadence: 'Half-day or full-day campus event',
    headline: 'Turn a conference room into a calm immersive stress-reset relaxation space.',
    idealFor:
      'Annual mental health weeks, post-release crunch recovery, and high-pressure quarter-end teams (20–120 employees).',
    whatsIncluded: [
      'Multi-headset standalone VR stations brought directly to your office with zero IT setup',
      '15-minute relaxation and breath-pacing sessions led by our trained clinical facilitators',
      '2-minute clinical sanitization between every participant plus glasses-friendly comfort',
    ],
    workplaceImpact:
      'Delivers memorable, hands-on decompression that drives noticeably higher participation than passive webinar talks.',
    image: SERVICE_CORPORATE_IMAGE,
    imageAlt: 'Professionals participating in a calm on-site corporate VR wellness workshop',
  },
  {
    id: 'monthly-burnout',
    label: 'Monthly resilience series',
    cadence: 'Recurring monthly or bi-weekly workshops',
    headline: 'Build practical nervous-system regulation habits across high-output teams.',
    idealFor:
      'Engineering, consulting, healthcare, BPO, and finance teams facing sustained cognitive load and burnout risk.',
    whatsIncluded: [
      'Themed clinical micro-workshops pairing psychoeducation with calm VR breath & tension practice',
      'Focus recovery, evening wind-down, and public-speaking confidence tracks tailored to roles',
      'Anonymised aggregate participation and wellbeing feedback summaries for HR leadership',
    ],
    workplaceImpact:
      'Moves workplace mental health from one-off awareness posters to repeatable monthly stress & tension recovery.',
    image: MINDORA_COLLAGE_CALM_IMAGE,
    imageAlt: 'Calm pause representing recurring workplace stress and tension resilience',
  },
  {
    id: 'campus-lounge',
    label: 'Dedicated calm lounge',
    cadence: 'Ongoing on-site VR wellness pod',
    headline: 'Equip your office wellness room with clinician-curated restorative environments.',
    idealFor:
      'Mid-to-large campuses and co-working hubs seeking an always-available, non-distracting decompression corner.',
    whatsIncluded: [
      'Pre-configured standalone headsets loaded exclusively with calming nature, relaxation, and breath spaces',
      'Simple hygiene kit, quiet seating guidelines, and onboarding for your on-site wellness coordinator',
      'Periodic content updates and optional quarterly psychologist-led group sessions',
    ],
    workplaceImpact:
      'Gives employees a genuinely restorative 12-minute reset away from laptops and smartphone screens.',
    image: SESSION_STEP_REFLECT_IMAGE,
    imageAlt: 'Tranquil coastal relaxation space environment for office decompression lounges',
  },
  {
    id: 'leadership-clinical',
    label: 'Executive & clinical referral',
    cadence: 'Small-group leadership + confidential care path',
    headline: 'Support people managers and offer a discreet bridge to clinical care.',
    idealFor:
      'People leaders navigating burnout conversations alongside confidential support for employees needing clinical therapy.',
    whatsIncluded: [
      'Focused stress-regulation and high-stakes presentation confidence sessions for leadership cohorts',
      'Clear psychoeducation on spotting early distress without crossing managerial boundaries',
      'Confidential self-initiated referral pathway to offering clinics for employees who want deeper care',
    ],
    workplaceImpact:
      'Connects preventative workplace wellbeing with genuine psychiatric and psychological care when needed.',
    image: MINDORA_CLOSING_SUNSET_IMAGE,
    imageAlt: 'Warm peaceful horizon representing balanced leadership and confidential care',
  },
];

/* ============================================================================
   4. ABOUT US DATA
   ============================================================================ */
export const ABOUT_KPI_STATS: PageKpiItem[] = [
  {
    id: 'rd-origin',
    figure: '2022',
    label: 'Early design began',
    detail:
      'Started inside real practice by looking at where traditional relaxation and exposure sessions stalled.',
    source: 'Practice-first roots',
  },
  {
    id: 'founded-year',
    figure: '2023',
    label: 'Founded in New Delhi',
    detail:
      'Established by practising psychologist Abhishek Pandey to unite psychology practice with immersive technology.',
    source: 'New Delhi, India',
  },
  {
    id: 'hospital-sites',
    figure: '3+ Centres',
    label: 'Partner collaborations',
    detail:
      'Collaborating with hospitals and psychiatric clinics including World Brain Centre Hospital, VIMHANS, and RHOPE in New Delhi.',
    source: 'Clinician-shaped',
  },
  {
    id: 'connected-flow',
    figure: '5 Steps',
    label: 'Connected workflow',
    detail:
      'Register, assess, plan, guide the live session, and review progress across follow-up outpatient visits.',
    source: 'Clinician-led workflow',
  },
];

export interface AboutTimelineItem {
  year: string;
  phase: string;
  title: string;
  description: string;
  milestone: string;
}

export const ABOUT_TIMELINE: AboutTimelineItem[] = [
  {
    year: '2022',
    phase: 'Early Design',
    title: 'Starting from the consultation room, not a tech lab',
    description:
      'Psychologist Abhishek Pandey began prototyping calm, seated virtual rooms to help patients sustain engagement between visits.',
    milestone: 'First clinician-controlled VR environment prototypes',
  },
  {
    year: '2023',
    phase: 'Foundation',
    title: 'SattvikMinds founded in New Delhi',
    description:
      'Established in New Delhi to build clinician-led VR Therapy environments on standalone wireless headsets for Indian hospitals, clinics, and workplaces.',
    milestone: 'Core multi-level VR library & wireless architecture',
  },
  {
    year: '2024',
    phase: 'Hospital Collaboration',
    title: 'Shaped alongside psychiatrists and clinicians',
    description:
      'Shaped alongside psychiatrists and clinicians across New Delhi for OPD pacing, glasses comfort, 2-minute hygiene, and calm resets.',
    milestone: 'Clinical advisory & OPD workflow design',
  },
  {
    year: '2025',
    phase: 'OPD & Workplace Rollout',
    title: 'Turnkey standalone VR kits across clinics & institutions',
    description:
      'Standardised wireless kits, two-minute hygiene SOPs, and on-site team training across hospitals, clinics, and public institutions.',
    milestone: 'Multi-session VR library · Physical team onboarding',
  },
  {
    year: '2026',
    phase: 'Expanding Access',
    title: 'Expanding across hospitals, clinics & workplaces',
    description:
      'Partnering with hospitals, psychiatry clinics, rehab centres, and employers across India to expand accessible, clinician-led VR Therapy.',
    milestone: 'Expanding VR library · Hospital & clinic rollouts',
  },
];

/* ============================================================================
   7. INSIGHTS DATA
   ============================================================================ */
export type BlogCategory =
  | 'All'
  | 'Clinical Practice'
  | 'Global Research'
  | 'Clinic Setup'
  | 'Rehab & Recovery'
  | 'Workplace Care';

export interface BlogArticle {
  id: string;
  category: Exclude<BlogCategory, 'All'>;
  readTime: string;
  date: string;
  author: string;
  authorRole: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  keyTakeaways: string[];
  sections: { heading: string; paragraphs: string[] }[];
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  'All',
  'Clinical Practice',
  'Global Research',
  'Clinic Setup',
  'Rehab & Recovery',
  'Workplace Care',
];

export const BLOG_ARTICLES: BlogArticle[] = [
  /* ===================== CLINICAL PRACTICE (3) ===================== */
  {
    id: 'why-patients-drop-out-of-imaginal-exposure',
    category: 'Clinical Practice',
    readTime: '5 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Why patients drop out of imaginal exposure, and how VR helps',
    excerpt:
      'Early attrition rarely reflects low need. It happens when anxious patients are asked to imagine triggers under distress before they can feel controlled progress.',
    image: EDITORIAL_BLOGS_HERO_IMAGE,
    imageAlt:
      'Sunlit clinician desk with clinical journals, tea, and a standalone VR headset',
    featured: true,
    keyTakeaways: [
      'Imaginal exposure places heavy cognitive load on patients already fatigued by anxiety or hypervigilance.',
      'Clinician-paced VR environments replace abstract mental rehearsal with repeatable, controlled exposure inside the room.',
      'Systematic reviews indexed by the APA and NIH report 88.7% course completion in structured outpatient VR programs.',
    ],
    sections: [
      {
        heading: 'Where early sessions lose momentum',
        paragraphs: [
          'Every practising psychiatrist and psychologist recognises the pattern: a patient arrives ready for help, begins talking through a hierarchy, and then quietly misses their next scheduled visits. Most do not stop because the therapy concept is wrong. They stop because holding a vivid fear cue inside their head in a busy clinic feels exhausting and inconsistent.',
          'When distress runs high, asking someone to picture a crowded metro, a balcony, or a social confrontation rarely produces steady, repeatable intensity from one session to the next. Patients who struggle with visual imagery often end up doubting whether they are doing the exercise right at all.',
        ],
      },
      {
        heading: 'Replacing mental guesswork with paced presence',
        paragraphs: [
          'With clinician-led VR Therapy, the therapist controls the exact setting and intensity level directly while sitting beside the patient. Triggers appear cleanly on demand, pause instantly if distress climbs, and step down to a calm relaxation space with a single tap.',
          'Because the clinician sees the same scene context the patient is facing, distress ratings stay anchored to concrete moments rather than vague recall. Adjusting the pace takes seconds instead of rewriting an entire mental script mid-session.',
        ],
      },
      {
        heading: 'Why early progress keeps patients returning',
        paragraphs: [
          'In published APA and NIH reviews, structured VR therapy programs achieve 88.7% completion. When a patient finishes an early appointment having actually sat through a mild trigger and watched their anxiety settle, the next visit feels purposeful rather than intimidating.',
          'Over time, those repeatable in-room wins build steadier confidence between appointments, making real-world practice outside the clinic feel far more manageable.',
        ],
      },
    ],
  },
  {
    id: 'graded-exposure-inside-a-consultation-room',
    category: 'Clinical Practice',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Running graded VRET & ERP inside a standard consultation room',
    excerpt:
      'How clinicians bring repeatable, tiered triggers for anxiety, phobias, and OCD safely inside an ordinary room without leaving the clinic.',
    image: PRIVATE_PRACTICE_HERO_IMAGE,
    imageAlt:
      'Quiet private therapy studio with linen seating and standalone VR headset on a side table',
    keyTakeaways: [
      'Real-world in-vivo exposure is often hard to schedule, repeat consistently, or keep private.',
      'Tiered VR environments let clinicians hold the exact intensity level steady until distress naturally settles.',
      'Instant pause and relaxation transitions keep safety and consent central throughout VRET and ERP sessions.',
    ],
    sections: [
      {
        heading: 'Why real-world logistics limit exposure therapy',
        paragraphs: [
          'Psychiatrists and psychologists already know graded exposure works across phobias, panic, social anxiety, and OCD. What stalls delivery is rarely clinical rationale. It is coordinating real-world access to elevators, crowded markets, flights, or contamination cues within a single consultation slot while protecting patient privacy.',
          'Even when an outing is arranged, real streets and public buildings do not stay predictable. A quiet corridor can suddenly turn noisy, pushing a patient past their comfort window before they have learned to steady their breathing.',
        ],
      },
      {
        heading: 'Precision control over every exposure tier',
        paragraphs: [
          'Inside a wireless VR kit, clinicians can open a low-intensity baseline scene, observe how the patient responds, and advance one step at a time only when readiness is confirmed. There is no guesswork about how loud a crowd will be or how long an elevator pause will last.',
          'For ERP, patients stay with the cue without performing safety behaviours while the therapist coaches cognitive reframing in real time. Each session can pick up at the exact tier where the previous visit ended.',
        ],
      },
      {
        heading: 'Fitting structured exposure into ordinary clinic hours',
        paragraphs: [
          'Because everything runs inside a standard seated consultation room, exposure no longer requires extra travel time or an external assistant. Clinicians keep their usual appointment schedule intact, and patients experience challenging cues in a private setting where pausing is always one calm tap away.',
        ],
      },
    ],
  },
  {
    id: 'pairing-vr-with-cbt-and-clinical-debriefs',
    category: 'Clinical Practice',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Pairing VR sessions with CBT, cognitive reframing, and post-session debriefs',
    excerpt:
      'Virtual reality is an active clinical canvas, not standalone video playback. The lasting therapeutic gain comes from the clinician dialogue wrapped around it.',
    image: SESSION_STEP_IMMERSION_IMAGE,
    imageAlt:
      'Patient wearing a standalone wireless VR headset during a guided therapy session',
    keyTakeaways: [
      'VR creates live emotional context so clinicians can test beliefs in the moment rather than only retrospectively.',
      'Brief pre-session goal setting keeps immersion focused on one manageable step per visit.',
      'Post-session debriefs translate in-headset wins into practical real-world homework.',
    ],
    sections: [
      {
        heading: 'Setting clear goals before the headset goes on',
        paragraphs: [
          'A VR environment works best as the experiential centre of a structured CBT session, never as passive screen time. Before starting, the clinician aligns with the patient on the exact trigger to practise, the automatic thought being tested, and the comfort signal they will use if they want to pause.',
          'Taking two quiet minutes for that framing keeps the patient oriented and gives the immersion a clear therapeutic purpose rather than turning it into a general demonstration.',
        ],
      },
      {
        heading: 'Active coaching during the session',
        paragraphs: [
          'While the patient is inside the scene, the therapist stays actively engaged. They check subjective distress ratings, watch for subtle avoidance such as closing eyes or rushing through prompts, and guide grounding or paced breathing right as arousal rises.',
          'Testing a fearful prediction while the cue is actively in front of the patient gives CBT far stronger emotional traction than discussing last week from memory.',
        ],
      },
      {
        heading: 'Translating session gains into daily routines',
        paragraphs: [
          'After removing the headset, a five- to ten-minute debrief helps the patient name what felt hard, what shifted as they stayed with it, and what actually happened compared with what they expected. Together, clinician and patient turn that moment into one small, realistic step to try before the next appointment.',
        ],
      },
    ],
  },

  /* ===================== GLOBAL RESEARCH (3) ===================== */
  {
    id: 'what-clinical-vr-studies-actually-show',
    category: 'Global Research',
    readTime: '5 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'What clinical VR studies actually show: Oxford, NIMHANS, APA & Stanford in plain English',
    excerpt:
      'A practical summary of what peer-reviewed VR therapy trials demonstrate across phobias, OCD, addiction cues, and acute distress.',
    image: CLINICAL_RESEARCH_HERO_IMAGE,
    imageAlt:
      'Clinicians reviewing international virtual reality publications inside a calm studio',
    keyTakeaways: [
      'Oxford University (The Lancet Psychiatry) reported 68% fear reduction in graded VR phobia exposure.',
      'APA and NIH systematic reviews report 88.7% course completion across structured VR therapy programs.',
      'NIMHANS and Cyberpsychology findings report 97% patient willingness to engage in supervised cue exposure, while Stanford Medicine links guided VR relaxation to ~30% stress reduction.',
    ],
    sections: [
      {
        heading: 'Phobia and anxiety findings across major trials',
        paragraphs: [
          'Clinical VR is no longer an experimental novelty. Across more than two decades of peer-reviewed trials, major academic institutions have examined both outcomes and practical acceptability in outpatient care.',
          'In a University of Oxford randomised trial published in The Lancet Psychiatry, graded VR exposure for fear of heights produced a 68% reduction in fear scores. Across outpatient anxiety and OCD protocols reviewed by the APA and NIH, structured VR programs recorded 88.7% completion rates.',
        ],
      },
      {
        heading: 'Acceptability in addiction care and stress reduction',
        paragraphs: [
          'In de-addiction settings, NIMHANS and Cyberpsychology literature highlights 97% acceptability when patients practise cue-coping inside supervised virtual environments. Patients are often willing to face a rehearsed trigger inside a clinic room when real-world exposure still feels too risky.',
          'Meanwhile, Stanford Medicine findings point to ~30% reductions in acute stress and tension during guided VR relaxation sessions, showing that immersive environments can support both graded exposure and nervous-system down-regulation.',
        ],
      },
      {
        heading: 'What these numbers mean for everyday practice',
        paragraphs: [
          'The consistent thread across every study is clinical supervision. VR does not replace clinical judgement or evidence-based frameworks such as CBT, ERP, or CET. It gives qualified psychiatrists and psychologists a repeatable, engaging environment to deliver those methods more consistently.',
        ],
      },
    ],
  },
  {
    id: 'patient-preference-for-vr-over-in-vivo-exposure',
    category: 'Global Research',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Why 76% of anxious patients choose VR over in-vivo exposure when given the option',
    excerpt:
      'Even effective exposure therapy only works if patients agree to start. Published preference data explains why a controlled virtual first step lowers refusal.',
    image: WHY_VR_IMAGE,
    imageAlt:
      'Calm clinician portrait alongside a lightweight standalone VR headset',
    keyTakeaways: [
      'Garcia-Palacios research in Cyberpsychology & Behavior reported 76% patient preference for VR over direct in-vivo exposure.',
      'Lower refusal rates help clinicians initiate evidence-based exposure earlier in the treatment plan.',
      'Gradual VR rehearsal often serves as a steady first step that prepares patients for real-world practice.',
    ],
    sections: [
      {
        heading: 'The treatment gap starts with willingness to begin',
        paragraphs: [
          'When patients are asked to jump directly into real-world confrontation with their biggest fear, many delay or decline exposure altogether. Research by Garcia-Palacios published in Cyberpsychology & Behavior found that 76% of anxious patients preferred virtual reality exposure over direct in-vivo exposure when offered both choices.',
          'For busy clinicians, that reluctance is familiar. An exposure plan only helps if the patient feels safe enough to actually try the first rung of the ladder.',
        ],
      },
      {
        heading: 'Safety cues help patients stay in the room',
        paragraphs: [
          'Knowing the environment is supervised, repeatable, and instantly pausable changes how approachable therapy feels. There is no risk of running into an acquaintance, no unpredictable traffic or weather, and no pressure to keep going after reaching a chosen comfort limit.',
          'Once fear of starting comes down, clinicians can spend more of the appointment on actual coping work rather than negotiating around avoidance.',
        ],
      },
      {
        heading: 'Moving steadily from virtual practice to real life',
        paragraphs: [
          'VR exposure is not meant to keep patients inside a headset forever. After building initial mastery inside graded virtual levels, stepping into real-world situations becomes a planned, collaborative next stage rather than an overwhelming leap.',
        ],
      },
    ],
  },
  {
    id: 'emotional-engagement-and-focus-in-immersive-care',
    category: 'Global Research',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'What immersive learning studies reveal about attention, retention, and emotional engagement',
    excerpt:
      'Why focused visual and spatial presence helps patients practise attention skills and stay emotionally connected during guided exercises.',
    image: LEARN_VR_TRAINING_IMAGE,
    imageAlt:
      'Clinician demonstrating immersive VR attention and training workflows in a calm room',
    keyTakeaways: [
      'PwC Global VR Study reported 3.75x stronger emotional connection compared with classroom-style instruction.',
      'The same PwC study noted learners were 275% more confident applying skills practised inside immersive settings.',
      'Reducing surrounding visual distraction helps patients concentrate on pacing, cues, and clinician prompts.',
    ],
    sections: [
      {
        heading: 'Why presence beats passive explanation',
        paragraphs: [
          'Verbal coaching alone competes against tired eyes, clinic noise, phone notifications, and wandering thoughts. Findings from the PwC Global VR Study indicate that immersive practice builds 3.75x stronger emotional connection and 275% higher learner confidence compared with conventional instruction.',
          'Even outside clinical rooms, the same human principle applies: people remember and trust skills they have physically practised inside a focused context much better than advice they merely heard explained.',
        ],
      },
      {
        heading: 'Reducing competing distractions inside the room',
        paragraphs: [
          'During attention training, behavioural activation, or guided breathwork, a headset gently narrows the visual field to a single calm or structured setting. Patients stop scanning the room, checking the wall clock, or feeling self-conscious about how they look while doing an exercise.',
          'That quieter sensory frame allows clinicians to deliver shorter, clearer prompts while watching how steadily the patient stays on task.',
        ],
      },
      {
        heading: 'Carrying practiced focus into everyday tasks',
        paragraphs: [
          'When patients repeatedly rehearse redirecting attention, pacing their breath, or staying present despite mild visual clutter, the routine becomes familiar. Between visits, they can recall that exact calm cue faster during work meetings, study blocks, or crowded commutes.',
        ],
      },
    ],
  },

  /* ===================== CLINIC SETUP (3) ===================== */
  {
    id: 'wireless-vr-in-existing-consultation-rooms',
    category: 'Clinic Setup',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Adding wireless VR to an existing consultation room: screening, hygiene & workflow',
    excerpt:
      'How standalone headsets fit onto an ordinary clinic side table without PC towers, wall sensors, or long setup gaps between patients.',
    image: HEALTHCARE_FACILITIES_HERO_IMAGE,
    imageAlt:
      'Clinicians preparing a standalone VR headset inside a bright hospital consultation wing',
    keyTakeaways: [
      'Standalone wireless headsets need no dedicated PC tower, room cables, or renovation.',
      'Non-porous silicone facial interfaces sanitize quickly between sessions using standard clinical wipes.',
      'Built-in glasses spacers, brief suitability screening, and a one-tap relaxation space keep every session calm and controlled.',
    ],
    sections: [
      {
        heading: 'Eliminating setup friction from day one',
        paragraphs: [
          'Even strong clinical tools get abandoned when they take ten minutes to boot, require tangled HDMI cables, or demand a dedicated lab room. Modern clinical VR runs completely standalone on a lightweight wireless headset paired with a simple clinician control tablet.',
          'The entire kit sits neatly on a side table inside an existing consultation room. Teams confirm basic suitability beforehand, seat the patient comfortably with the built-in glasses spacer when needed, and launch the selected module in seconds.',
        ],
      },
      {
        heading: 'Simple hygiene between back-to-back slots',
        paragraphs: [
          'Between patients, staff wipe down the non-porous silicone face cushion and exterior shell using standard clinical disinfectant wipes. There is no porous foam soaking up sweat or makeup, so turnaround stays clean, quick, and predictable even on busy OPD days.',
          'Keeping a small pack of wipes and a charging dock beside the headset makes the routine automatic for reception or clinic assistants.',
        ],
      },
      {
        heading: 'Keeping control and safety simple',
        paragraphs: [
          'During any session, the clinician holds live control to pause, lower intensity, or move straight into a calm relaxation space with one tap. Because patients remain seated throughout, ordinary 10×10 ft rooms work comfortably without rearranging furniture or clearing floor space.',
        ],
      },
    ],
  },
  {
    id: 'patient-suitability-and-comfort-screening',
    category: 'Clinic Setup',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Clinical screening before a VR session: glasses comfort, seated pacing & safety boundaries',
    excerpt:
      'A practical pre-session checklist covering who is a good fit for seated VR therapy, when to defer immersion, and how to introduce the headset calmly.',
    image: SESSION_STEP_INTAKE_IMAGE,
    imageAlt:
      'Clinician conducting a calm pre-session intake check before introducing a VR headset',
    keyTakeaways: [
      'Clinician judgement always decides whether VR is appropriate for a patient on a given visit.',
      'Seated protocols and built-in glasses spacers support comfortable use across ages without room-scale movement.',
      'Explaining the pause signal and one-tap relaxation space before starting lowers first-session hesitation.',
    ],
    sections: [
      {
        heading: 'Clear boundaries protect patients and teams',
        paragraphs: [
          'Good VR workflows begin with straightforward clinical screening. Before starting, clinicians review visual comfort, relevant medical or psychiatric contraindications under their own protocol, and whether the patient feels rested enough for an immersive session that day.',
          'If a patient arrives dizzy, severely fatigued, or hesitant, deferring VR for a future visit is always the right call. Clinical judgement sets the pace every time.',
        ],
      },
      {
        heading: 'Seated comfort and glasses support',
        paragraphs: [
          'All sessions are conducted seated with gentle, steady horizon lines so balance and room size are never unnecessary barriers. Patients who wear prescription spectacles can use the built-in glasses spacer and adjust strap tension at their own pace until the view looks crisp.',
          'For first-time users, checking comfort after the first minute helps catch a loose strap or blurry lens adjustment right away.',
        ],
      },
      {
        heading: 'Building first-minute trust before any trigger appears',
        paragraphs: [
          'Explaining clearly what the patient will see, starting inside a quiet baseline view, and practising the hand raise or verbal signal for a pause removes fear of the unknown. That unhurried two-minute orientation makes subsequent exposure or relaxation sessions far smoother.',
        ],
      },
    ],
  },
  {
    id: 'onboarding-a-clinical-team-without-disrupting-schedules',
    category: 'Clinic Setup',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'How hospital departments and multi-clinician practices onboard VR without slowing daily rosters',
    excerpt:
      'A straightforward rollout sequence covering setup, hands-on clinician orientation, hygiene habits, and ongoing technical support.',
    image: AUDIENCE_CLINICIANS_IMAGE,
    imageAlt:
      'Psychiatry and psychology team reviewing standalone VR workflow together in a hospital setting',
    keyTakeaways: [
      'Hardware arrives ready to use with clear storage, charging, and wipe-down routines.',
      'Short hands-on walkthroughs let clinicians practise pacing and relaxation resets before patient sessions.',
      'Designating one internal coordinator keeps shared headsets charged, clean, and ready across shifts.',
    ],
    sections: [
      {
        heading: 'Adoption fails when tools arrive without orientation',
        paragraphs: [
          'Hospital wings and group clinics rarely struggle with clinical interest in VR. They struggle when devices are dropped off without a practical rollout rhythm. When staff have to guess how to pair a tablet or reset a scene, the headset quietly moves back into a cupboard.',
          'Successful teams schedule one short, practical walkthrough where every clinician tries both the headset view and the live control tablet firsthand before using it with patients.',
        ],
      },
      {
        heading: 'Naming one internal point person',
        paragraphs: [
          'Across multi-clinician OPDs, a simple room protocol covers three essentials: where the kit charges between slots, where clinical wipes stay stocked, and who checks battery levels at the start of morning clinic.',
          'Designating one coordinator, whether a senior psychologist or department nurse, stops small housekeeping gaps from interrupting appointments.',
        ],
      },
      {
        heading: 'Starting with familiar modules first',
        paragraphs: [
          'Rather than trying to deploy every environment in week one, most departments start with two high-frequency tools such as relaxation spaces and basic anxiety exposure. Once the team feels fluent with those, expanding into OCD ERP, addiction cue-coping, or depression activation follows naturally.',
        ],
      },
    ],
  },

  /* ===================== REHAB & RECOVERY (3) ===================== */
  {
    id: 'supervised-cue-exposure-before-discharge',
    category: 'Rehab & Recovery',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Why supervised cue-exposure before discharge matters in de-addiction care',
    excerpt:
      'Structured recovery rooms protect patients during inpatient care. Graded CET in VR helps them rehearse craving control before facing real-world triggers alone.',
    image: COUNSELLING_CARD_IMAGE,
    imageAlt:
      'Calm rehab and de-addiction counselling room prepared for supervised VR therapy',
    keyTakeaways: [
      'Relapse risk often spikes in the first weeks after leaving a protected residential setting.',
      'Cue Exposure Therapy (CET) paired with CBT lets patients practise coping under clinical supervision.',
      'Clinicians can adjust cue intensity smoothly and step back to a relaxation space whenever cravings peak.',
    ],
    sections: [
      {
        heading: 'The gap between a safe ward and everyday life',
        paragraphs: [
          'Residential detox and counselling units succeed because they remove immediate triggers. Yet the moment a patient returns home, familiar social circles, streets, and evenings bring cravings back at full intensity.',
          'Talking through hypothetical coping scripts in a group room helps intellectually, but physical and emotional craving responses often behave very differently when familiar sights and sounds suddenly appear.',
        ],
      },
      {
        heading: 'Rehearsing refusal skills in a safe environment',
        paragraphs: [
          'Supervised VR cue-exposure helps prepare patients for that transition. Under a clinician’s guidance, patients encounter graded triggers within CET and CBT sessions, practise breathing and grounding responses as urges rise, and rehearse refusal strategies repeatedly before discharge.',
          'Because the patient remains safely inside the unit, there is no real-world access to substances if distress climbs unexpectedly.',
        ],
      },
      {
        heading: 'Tailoring discharge plans around observed readiness',
        paragraphs: [
          'Rather than relying only on verbal reassurance that a patient feels ready to go home, teams can pause during a session, review how the patient recovered from a craving spike, and adjust aftercare plans around real coping confidence.',
        ],
      },
    ],
  },
  {
    id: 'tracking-craving-patterns-and-urge-recovery',
    category: 'Rehab & Recovery',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Observing craving spikes and urge recovery inside structured CET sessions',
    excerpt:
      'Moving beyond abstract self-report by watching how patients tolerate triggers, down-regulate, and rebuild confidence across repeated sessions.',
    image: AUDIENCE_HOSPITAL_CLINICAL_IMAGE,
    imageAlt:
      'Clinicians reviewing structured recovery session observations inside a bright unit',
    keyTakeaways: [
      'Patients often misjudge which everyday cues trigger the sharpest urges until they face them safely.',
      'Structured verbal check-ins during VR help teams track both peak urge intensity and recovery speed.',
      'Repeated practice builds tangible evidence for patients that cravings rise, peak, and pass.',
    ],
    sections: [
      {
        heading: 'When self-report misses real triggers',
        paragraphs: [
          'In calm clinic conversations, many recovering patients feel confident they can handle social gatherings or quiet evenings alone. Yet specific visual cues, such as sitting near a familiar bar setting or watching smoking triggers, can spark unexpected tension within seconds.',
          'Observing reactions inside a supervised virtual setting surfaces those blind spots early, while professional support is right beside the patient.',
        ],
      },
      {
        heading: 'Seeing the urge curve rise and settle safely',
        paragraphs: [
          'One of the hardest lessons in early recovery is trusting that a strong craving does not last forever. Inside structured CET sessions, clinicians check urge ratings at steady intervals, guide patients to stay anchored with paced breathing, and watch intensity drop without acting on it.',
          'Over repeated visits, noticing faster recovery times gives patients concrete proof that their coping tools actually hold up under pressure.',
        ],
      },
      {
        heading: 'Sharper aftercare and family guidance',
        paragraphs: [
          'Noting which virtual contexts produced stronger responses gives rehab teams clearer direction before discharge. Follow-up counselling and family guidance can then focus specifically on the everyday situations where extra support will matter most.',
        ],
      },
    ],
  },
  {
    id: 'using-relaxation-spaces-during-early-detox-stabilization',
    category: 'Rehab & Recovery',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Supporting early detox and inpatient stabilization with guided VR relaxation spaces',
    excerpt:
      'Before cue-exposure begins, calm guided environments help restless patients settle sleep tension and build comfort with supervised VR care.',
    image: MINDORA_COLLAGE_CALM_IMAGE,
    imageAlt:
      'Serene natural relaxation imagery reflecting calm guided VR down-regulation',
    keyTakeaways: [
      'Early stabilization calls for nervous-system calm, not immediate trigger exposure.',
      'Stanford Medicine findings link guided VR relaxation to ~30% reductions in acute stress and tension.',
      'Starting with gentle relaxation builds familiarity and trust before graded CET begins.',
    ],
    sections: [
      {
        heading: 'Matching the VR stage to the recovery stage',
        paragraphs: [
          'Introducing high-intensity cues too early in recovery is counterproductive. During initial detox and stabilization, patients often carry heavy physical restlessness, irritability, and sleep tension that make demanding therapy exercises hard to absorb.',
          'At that stage, rehab teams can focus purely on guided down-regulation inside quiet natural relaxation spaces alongside breathwork and routine inpatient care.',
        ],
      },
      {
        heading: 'A predictable pause inside busy wards',
        paragraphs: [
          'Shared inpatient units rarely offer complete visual quiet. Stepping into a ten-minute guided relaxation space gives patients a calm visual break and a structured breathing rhythm. Stanford Medicine findings link guided VR relaxation to ~30% reductions in acute stress and tension.',
        ],
      },
      {
        heading: 'Building trust before graded CET begins',
        paragraphs: [
          'Patients who experience the headset first as a calming, predictable pause are far more receptive when their care team later introduces structured CBT and supervised CET. That staged sequence keeps comfort high and pacing clinically sound throughout recovery.',
        ],
      },
    ],
  },

  /* ===================== WORKPLACE CARE (3) ===================== */
  {
    id: 'why-corporate-wellness-apps-go-unused',
    category: 'Workplace Care',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Why most corporate wellness apps go unused, and what actually resets stress',
    excerpt:
      'Fatigued teams rarely open another mobile notification or webinar link. Experiential, low-stigma VR relaxation offers a reset employees actually attend.',
    image: CORPORATE_WELLNESS_HERO_IMAGE,
    imageAlt:
      'Indian corporate team seated in a sunlit wellness room for a guided VR relaxation session',
    keyTakeaways: [
      'Screen-fatigued employees often tune out passive lunchtime webinars and app reminders.',
      'Guided VR relaxation spaces create immediate visual separation from work alerts and open-office noise.',
      'Optional, discreet referral pathways connect employees who need deeper care to private partner clinics.',
    ],
    sections: [
      {
        heading: 'The fatigue behind low wellness participation',
        paragraphs: [
          'Many HR teams invest thoughtfully in wellness subscriptions and awareness talks, only to see attendance drop sharply after the first month. When employees already spend nine hours staring at laptops and phones, another notification or lunchtime webinar can feel like one more chore on an overloaded calendar.',
          'Low uptake usually reflects screen fatigue and hesitation around speaking up at work, not a lack of stress.',
        ],
      },
      {
        heading: 'Genuine visual separation from the desk',
        paragraphs: [
          'Guided VR relaxation sessions remove the laptop and chat clutter completely. Stepping into a quiet room and entering a calm natural relaxation space gives the nervous system a real pause, without asking employees to discuss personal struggles in front of colleagues or managers.',
          'Short 15- to 20-minute slots fit comfortably between meetings, making it realistic for busy teams to participate during an ordinary workday.',
        ],
      },
      {
        heading: 'Pairing resets with quiet next steps',
        paragraphs: [
          'Preventive stress sessions work best when employees also know where to go if they want deeper support. Sharing a confidential referral option to private partner clinics keeps the workplace boundary clear and respectful.',
        ],
      },
    ],
  },
  {
    id: 'designing-low-stigma-workplace-reset-rooms',
    category: 'Workplace Care',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'Designing low-stigma on-site stress reset rooms for high-pressure teams',
    excerpt:
      'Practical tips for converting a small meeting room into a quiet, hygienic VR relaxation space that employees feel comfortable booking.',
    image: SERVICE_CORPORATE_IMAGE,
    imageAlt:
      'Corporate employees relaxing comfortably inside a quiet office VR wellness session',
    keyTakeaways: [
      'A standard quiet room with supportive seating and wipeable headsets is enough to get started.',
      'Framing the space around focus and recovery invites far broader participation than clinical labels alone.',
      'Simple booking and quick hygiene wipe-downs keep shared workplace sessions smooth.',
    ],
    sections: [
      {
        heading: 'Privacy and room location shape real usage',
        paragraphs: [
          'Employees rarely walk into a wellbeing room sitting behind clear glass in the middle of a busy sales floor. Choosing a quiet corner meeting room with soft lighting, comfortable chairs, and frosted glass or drawn blinds makes stepping away for fifteen minutes feel ordinary and respected.',
        ],
      },
      {
        heading: 'Framing that lowers hesitation',
        paragraphs: [
          'How a room is introduced matters as much as where it sits. Describing it as a focus and recovery space for high-workload days invites broader participation across leadership and junior teams alike, instead of making employees worry about labels.',
        ],
      },
      {
        heading: 'Simple hardware and quick turnaround',
        paragraphs: [
          'Because standalone headsets need no desktop tower or trailing cables, the room stays neat and uncluttered. Stocking clinical disinfectant wipes beside a simple one-page guide and a private booking calendar keeps back-to-back employee slots running smoothly without adding heavy admin work for HR.',
        ],
      },
    ],
  },
  {
    id: 'bridging-workplace-wellbeing-to-private-clinical-care',
    category: 'Workplace Care',
    readTime: '4 min read',
    date: 'Evergreen',
    author: 'SattvikMinds Clinical Team',
    authorRole: 'Clinical Research & Implementation · New Delhi',
    title:
      'From preventive stress resets to confidential partner-clinic referrals',
    excerpt:
      'Preventive workplace programs work best when they know where wellness ends and qualified psychiatric or psychological care begins.',
    image: FAQ_CONSULTATION_IMAGE,
    imageAlt:
      'Confidential clinical consultation representing a private referral pathway',
    keyTakeaways: [
      'Workplace sessions focus on preventive calm and stress down-regulation, never diagnosis or treatment.',
      'Clear confidentiality rules reassure employees that employers never receive individual health details.',
      'Discreet referrals to private partner clinics ensure anyone needing clinical care reaches qualified hands.',
    ],
    sections: [
      {
        heading: 'Respecting the line between wellness and clinical care',
        paragraphs: [
          'On-site VR relaxation helps teams decompress during demanding quarters, yet some employees inevitably carry deeper anxiety, persistent low mood, burnout, or sleep trouble that deserves proper professional evaluation. Responsible workplace programs never blur preventive workshops into diagnosis or treatment.',
          'Keeping that boundary explicit protects employees and avoids putting HR teams in clinical roles they were never trained to hold.',
        ],
      },
      {
        heading: 'Why confidentiality builds real trust',
        paragraphs: [
          'Employees hesitate to ask for help at work when they worry notes or attendance might reach their manager. Stating plainly that individual participation stays private, and that employers only ever see overall anonymous session counts, removes the biggest barrier to reaching out.',
        ],
      },
      {
        heading: 'A discreet pathway to qualified professionals',
        paragraphs: [
          'Offering a quiet, self-directed card or link to connect with a private partner clinic respects employee dignity completely. From that point on, care stays strictly between the individual and the qualified clinician.',
        ],
      },
    ],
  },
];
