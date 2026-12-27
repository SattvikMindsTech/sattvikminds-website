import type { PageKpiItem } from './pagesData';
import {
  AUDIENCE_CLINICIANS_IMAGE,
  CLINICAL_FAQS,
  COUNSELLING_CARD_IMAGE,
  FAQ_CONSULTATION_IMAGE,
  SERVICES_BOOKING_FAQS,
  SESSION_STEP_IMMERSION_IMAGE,
  SESSION_STEP_INTAKE_IMAGE,
  SESSION_STEP_REFLECT_IMAGE,
  TURNKEY_KIT_IMAGE,
} from './sattvikData';

export const REHAB_CENTERS_HERO_IMAGE =
  '/src/assets/images/rehab_centers_hero_1796986202868.jpg';
export const STAFF_TRAINING_HERO_IMAGE =
  '/src/assets/images/staff_training_hero_1796986202373.jpg';
export const FAQS_SAFETY_HERO_IMAGE =
  '/src/assets/images/faqs_safety_hero_1796986205111.jpg';

/* ============================================================================
   1. FOR REHAB & DE-ADDICTION CENTERS DATA
   ============================================================================ */
export const REHAB_KPI_STATS: PageKpiItem[] = [
  {
    id: 'rehab-cue',
    figure: '100%',
    label: 'Clinician-gated trigger cues',
    detail:
      'Every social or everyday craving cue is introduced and paused manually by the addiction counsellor or psychologist.',
    source: 'Controlled cue-coping',
  },
  {
    id: 'rehab-reset',
    figure: '1 Tap',
    label: 'Instant relaxation space',
    detail:
      'Transition immediately from cue rehearsal into a still coastal or cedar relaxation space whenever urge intensity peaks.',
    source: 'Urge down-regulation',
  },
  {
    id: 'rehab-setting',
    figure: 'IPD & OPD',
    label: 'Ward and outpatient ready',
    detail:
      'Portable standalone headsets move seamlessly between residential recovery rooms and outpatient follow-up cabins.',
    source: 'Zero room wiring',
  },
  {
    id: 'rehab-hygiene',
    figure: '< 2 min',
    label: 'Clinical wipe turnaround',
    detail:
      'Non-porous facial interfaces sanitize cleanly between group-ward or individual recovery appointments.',
    source: 'Infection-control ready',
  },
];

export interface RehabRecoveryStage {
  id: string;
  label: string;
  phaseTitle: string;
  headline: string;
  clinicalGoal: string;
  therapistSteps: string[];
  recoveryOutcome: string;
  image: string;
  imageAlt: string;
}

export const REHAB_RECOVERY_STAGES: RehabRecoveryStage[] = [
  {
    id: 'stabilisation',
    label: 'Early stabilisation',
    phaseTitle: 'Post-Detox Grounding & Emotional Regulation',
    headline: 'Calm autonomic restlessness during the earliest weeks of recovery.',
    clinicalGoal:
      'Patients transitioning out of acute detox often experience intense agitation, sleep disruption, and racing thoughts that make traditional talk counselling difficult.',
    therapistSteps: [
      'Begin with 10–15 minutes of seated visual breath pacing inside sunlit nature relaxation spaces',
      'Use clinician voice guidance to reinforce somatic grounding without overwhelming sensory input',
      'Build a reliable felt anchor of calm before introducing any trigger-focused work',
    ],
    recoveryOutcome:
      'Establishes a non-pharmacological calming routine patients look forward to attending each day.',
    image: SESSION_STEP_REFLECT_IMAGE,
    imageAlt: 'Calm coastal relaxation space representing early recovery stabilisation',
  },
  {
    id: 'cue-coping',
    label: 'Cue-coping rehearsal',
    phaseTitle: 'Supervised Cue-Reactivity & Urge Surfing',
    headline: 'Practise sitting through real-world cravings inside a completely safe room.',
    clinicalGoal:
      'Relapse rarely happens in abstract lectures. It happens when familiar evening lounges, social circles, or stress routines trigger automatic urges.',
    therapistSteps: [
      'Introduce graded social and everyday environmental cues only after clinical readiness screening',
      'Pause mid-scene to coach urge-surfing, breathing resets, and refusal dialogue live',
      'Dial intensity down or invoke the one-tap Safe-Space relaxation space whenever distress spikes',
    ],
    recoveryOutcome:
      'Transforms relapse prevention from theoretical discussion into rehearsed, repeatable coping mastery.',
    image: COUNSELLING_CARD_IMAGE,
    imageAlt: 'Quiet clinical lounge for supervised cue-coping and behavioural recovery',
  },
  {
    id: 'co-occurring',
    label: 'Co-occurring care',
    phaseTitle: 'Dual-Diagnosis Anxiety & Depression Support',
    headline: 'Address the underlying anxiety, tension, and low mood that fuel addiction cycles.',
    clinicalGoal:
      'Many individuals entering alcohol or smoking recovery programmes also manage persistent social anxiety, daily stress & tension, or depressive withdrawal.',
    therapistSteps: [
      'Pair behavioural recovery with gentle depression activation courtyards and social anxiety tiers',
      'Use calm relaxation spaces whenever alcohol or smoking cravings feel heightened',
      'Track session comfort and module progression across multidisciplinary care reviews',
    ],
    recoveryOutcome:
      'Supports holistic dual-diagnosis recovery within one unified clinician-led therapy solution.',
    image: SESSION_STEP_IMMERSION_IMAGE,
    imageAlt: 'Clinician guiding a patient through calm seated VR care',
  },
  {
    id: 'aftercare',
    label: 'Pre-discharge & aftercare',
    phaseTitle: 'Real-World Re-Entry & Outpatient Continuity',
    headline: 'Rehearse high-risk everyday transitions before returning home.',
    clinicalGoal:
      'The first 90 days after residential discharge carry the highest relapse vulnerability as patients return to familiar workplaces and social settings.',
    therapistSteps: [
      'Run structured stress-trigger and social-confidence rehearsals during pre-discharge planning',
      'Continue brief 20-minute booster sessions during weekly outpatient follow-ups',
      'Review progression logs together so recovering patients see measurable emotional resilience',
    ],
    recoveryOutcome:
      'Strengthens confidence at discharge and keeps outpatient aftercare engaging and structured.',
    image: SESSION_STEP_INTAKE_IMAGE,
    imageAlt: 'Seated recovery participant preparing a standalone VR headset for outpatient continuity',
  },
];

export const REHAB_OPERATIONAL_PILLARS = [
  {
    index: '01',
    title: 'Zero unsupervised exposure, ever',
    detail:
      'Cue-coping modules stay strictly clinician-gated. Patients never enter trigger scenes without a therapist pacing every step.',
  },
  {
    index: '02',
    title: 'Residential campuses & OPD clinics',
    detail:
      'Wireless standalone kits move cleanly across counselling cabins, inpatient rooms, and step-down lounges.',
  },
  {
    index: '03',
    title: 'Unified multidisciplinary continuity',
    detail:
      'Psychiatrists, counsellors, and psychologists share one session progression log to coordinate recovery.',
  },
];

/* ============================================================================
   2. STAFF TRAINING & ONBOARDING DATA (PHYSICAL HANDS-ON TRAINING)
   ============================================================================ */
export const TRAINING_KPI_STATS: PageKpiItem[] = [
  {
    id: 'train-physical',
    figure: 'In-Person',
    label: 'Hands-on physical training',
    detail:
      'Our clinical team conducts live, physical on-site training with your headsets and clinician tablets, rather than handing over recorded PDFs.',
    source: 'Practical mastery',
  },
  {
    id: 'train-day1',
    figure: '1 Day',
    label: 'Core clinical readiness',
    detail:
      'Psychiatrists, psychologists, and OPD staff practise full mock sessions until setup, pacing, and resets feel effortless.',
    source: 'Fast adoption',
  },
  {
    id: 'train-roles',
    figure: '3 Tracks',
    label: 'Tailored by clinical role',
    detail:
      'Focused modules for prescribing consultants, session-leading psychologists, and nursing or OPD support staff.',
    source: 'Team alignment',
  },
  {
    id: 'train-ongoing',
    figure: 'Ongoing',
    label: 'Refresher & direct support',
    detail:
      'Continuous technical assistance, new-hire orientation support, and clinical check-ins from our New Delhi team.',
    source: 'Long-term partner',
  },
];

export interface TrainingModuleItem {
  id: string;
  label: string;
  duration: string;
  headline: string;
  focusSummary: string;
  handsOnDrills: string[];
  readinessCheck: string;
  image: string;
  imageAlt: string;
}

export const TRAINING_CURRICULUM_MODULES: TrainingModuleItem[] = [
  {
    id: 'hardware-hygiene',
    label: '01 · Hardware & hygiene',
    duration: '60-min physical workshop',
    headline: 'Master standalone setup, glasses fit, and 2-minute OPD sanitization.',
    focusSummary:
      'Every team member physically handles the headset, strap balance, spectacle spacer, clinician control tablet, and charging station until setup feels effortless before any visit.',
    handsOnDrills: [
      'Fitting seated patients comfortably, including spectacle wearers and older adults',
      'Executing the 4-step clinical disinfectant wipe protocol on non-porous face cushions',
      'Pairing the standalone headset with the clinician control tablet and verifying battery readiness',
    ],
    readinessCheck:
      'Staff complete a full back-to-back turnaround drill in under 2 minutes with zero troubleshooting hesitation.',
    image: FAQS_SAFETY_HERO_IMAGE,
    imageAlt: 'Clinician demonstrating standalone VR headset sanitization and preparation',
  },
  {
    id: 'screening-safety',
    label: '02 · Screening & safety',
    duration: '45-min clinical briefing',
    headline: 'Apply clear pre-session clinical screening and contraindication checks.',
    focusSummary:
      'Grounded in psychiatric governance, this module establishes who is ready for VR Therapy today, how to introduce the headset calmly, and when to defer to standard care.',
    handsOnDrills: [
      'Running the brief pre-VR suitability checklist (seizure history, vestibular comfort, acute distress)',
      'Setting clear patient expectations and consent before placing the headset',
      'Practising unhurried seated re-orientation and comfort check-ins after headset removal',
    ],
    readinessCheck:
      'Clinicians can explain VR Therapy safety in plain, reassuring language to both patients and accompanying family members.',
    image: FAQ_CONSULTATION_IMAGE,
    imageAlt: 'Clinician conducting an unhurried pre-session screening inside a consultation room',
  },
  {
    id: 'live-pacing',
    label: '03 · Live level pacing',
    duration: '90-min supervised roleplay',
    headline: 'Control multi-level exposure cues and one-tap calm resets in real time.',
    focusSummary:
      'Clinicians take turns wearing the headset and operating the tablet, experiencing firsthand how smooth level transitions and instant Safe-Space resets feel from the patient’s seat.',
    handsOnDrills: [
      'Selecting starting tiers across anxiety, phobias, OCD ERP, depression activation, and stress & tension relief',
      'Stepping audience density, elevation, or ambient sound up and down live while holding verbal dialogue',
      'Triggering the instant one-tap relaxation space reset and guiding paced breathing',
    ],
    readinessCheck:
      'Every psychologist confidently leads a full 15-minute simulated session without breaking practitioner rapport.',
    image: STAFF_TRAINING_HERO_IMAGE,
    imageAlt: 'Clinical trainer physically demonstrating VR headset and tablet pacing to psychiatrists and psychologists',
  },
  {
    id: 'dashboard-continuity',
    label: '04 · Review & follow-up',
    duration: '45-min workflow integration',
    headline: 'Log session milestones and integrate VR Therapy into weekly care plans.',
    focusSummary:
      'Connects standalone VR sessions cleanly into your hospital OPD or private clinic continuity so consultants and therapists stay aligned across multi-visit treatment courses.',
    handsOnDrills: [
      'Registering patients quickly and assigning multi-session therapy plans on the dashboard',
      'Recording comfort notes, peak tolerated levels, and next-visit goals in under 60 seconds',
      'Coordinating consultant oversight when psychologists or trained staff deliver repeat sessions',
    ],
    readinessCheck:
      'Departments finish day one with a documented clinic workflow tailored to their exact consultation schedule.',
    image: AUDIENCE_CLINICIANS_IMAGE,
    imageAlt: 'Hospital clinicians reviewing unified VR session progress inside a psychiatry department',
  },
];

export const TRAINING_ROLE_TRACKS = [
  {
    index: '01',
    role: 'Psychiatrists & Medical Directors',
    summary:
      'Focused on clinical indications, screening boundaries, pharmacotherapy integration, and multi-visit outcome review.',
    takeaway: 'Confident clinical oversight & prescribing clarity',
  },
  {
    index: '02',
    role: 'Clinical Psychologists & Counsellors',
    summary:
      'Deep hands-on practice in live level calibration, CBT/ERP integration, trauma-informed grounding, verbal pacing, and post-session debriefing.',
    takeaway: 'Effortless live delivery inside 30–50 min sessions',
  },
  {
    index: '03',
    role: 'OPD Nurses & Support Coordinators',
    summary:
      'Practical physical training on headset charging, 2-minute clinical hygiene turnaround, patient seating, glasses spacers, and room readiness.',
    takeaway: 'Predictable turnaround across busy OPD hours',
  },
];

/* ============================================================================
   3. FAQS & CLINICAL SAFETY DATA
   ============================================================================ */
export const SAFETY_KPI_STATS: PageKpiItem[] = [
  {
    id: 'safe-clinician',
    figure: '100%',
    label: 'Clinician supervision',
    detail:
      'SattvikMinds supports qualified psychiatric and psychological care and is never meant for unsupervised self-treatment.',
    source: 'Clinical governance',
  },
  {
    id: 'safe-hygiene',
    figure: '< 2 min',
    label: 'Between-visit sanitization',
    detail:
      'Wipeable non-porous PU/silicone face cushions clean thoroughly with clinical disinfectant wipes.',
    source: 'Hospital hygiene SOP',
  },
  {
    id: 'safe-comfort',
    figure: 'Seated',
    label: 'Fixed-horizon comfort',
    detail:
      'All scenes are seated with stable horizons and built-in spectacle spacers to minimise visual strain.',
    source: 'Motion-comfort design',
  },
  {
    id: 'safe-reset',
    figure: '< 1 sec',
    label: 'Instant Safe-Space reset',
    detail:
      'One clinician tap returns any environment immediately to a quiet, neutral baseline room.',
    source: 'Immediate patient agency',
  },
];

export type FaqCategory =
  | 'All'
  | 'Clinical Scope'
  | 'Hardware & Hygiene'
  | 'VR Modules'
  | 'Rollout & Booking';

export interface CategorisedFaq {
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  'All',
  'Clinical Scope',
  'Hardware & Hygiene',
  'VR Modules',
  'Rollout & Booking',
];

export const ALL_CATEGORISED_FAQS: CategorisedFaq[] = [
  {
    category: 'Clinical Scope',
    question: CLINICAL_FAQS[0].question,
    answer: CLINICAL_FAQS[0].answer,
  },
  {
    category: 'VR Modules',
    question: CLINICAL_FAQS[1].question,
    answer: CLINICAL_FAQS[1].answer,
  },
  {
    category: 'Hardware & Hygiene',
    question: CLINICAL_FAQS[2].question,
    answer: CLINICAL_FAQS[2].answer,
  },
  {
    category: 'Hardware & Hygiene',
    question: CLINICAL_FAQS[3].question,
    answer: CLINICAL_FAQS[3].answer,
  },
  {
    category: 'Rollout & Booking',
    question: SERVICES_BOOKING_FAQS[0].question,
    answer: SERVICES_BOOKING_FAQS[0].answer,
  },
  {
    category: 'Rollout & Booking',
    question: SERVICES_BOOKING_FAQS[1].question,
    answer: SERVICES_BOOKING_FAQS[1].answer,
  },
  {
    category: 'Clinical Scope',
    question: 'Who should NOT use VR sessions (contraindications)?',
    answer:
      'Clinicians screen every patient before their first VR session. VR Therapy is generally deferred for individuals with unmanaged photosensitive epilepsy, acute active psychosis or severe dissociation, severe uncompensated vestibular/balance disorders, or whenever a patient expresses discomfort.',
  },
  {
    category: 'Clinical Scope',
    question: 'What happens if a patient feels anxious or uncomfortable mid-session?',
    answer:
      'Patients stay in continuous verbal contact with their clinician throughout. At any second, the clinician can pause the scene, lower trigger intensity, tap the one-tap Safe-Space neutral room, or simply help the patient lift off the lightweight headset.',
  },
  {
    category: 'Hardware & Hygiene',
    question: 'Can patients wear their regular prescription eyeglasses inside the headset?',
    answer:
      'Yes. Every standalone headset ships with a clinical spectacle spacer and soft non-porous cushion designed specifically to accommodate everyday eyeglasses comfortably while seated.',
  },
  {
    category: 'Rollout & Booking',
    question: 'Does SattvikMinds provide physical training for our hospital or clinic staff?',
    answer:
      'Yes. Every deployment includes hands-on physical training for psychiatrists, psychologists, and OPD support staff covering hardware setup, 2-minute hygiene turnaround, patient screening, live level pacing, and dashboard tracking.',
  },
];

export const HYGIENE_PROTOCOL_STEPS = [
  {
    step: '01',
    title: 'Wipe facial interface & strap',
    detail:
      'Clean the non-porous PU/silicone face cushion and rear headpad thoroughly with alcohol-free clinical disinfectant wipes.',
  },
  {
    step: '02',
    title: 'Inspect optical lenses',
    detail:
      'Use a clean dry microfiber cloth on lenses if needed. Never apply harsh chemical sprays directly onto optical glass.',
  },
  {
    step: '03',
    title: 'Confirm glasses spacer & comfort',
    detail:
      'Verify the spectacle spacer is properly seated and adjust the top strap gently once the next patient is comfortably seated.',
  },
  {
    step: '04',
    title: 'Allow brief dry & launch',
    detail:
      'After 30–60 seconds of air-drying, power on directly into the calm baseline room. Total turnaround stays under two minutes.',
  },
];

export const SCREENING_CHECKLIST_ITEMS = [
  'Confirm qualified psychiatrist or clinical psychologist supervision for the planned session.',
  'Screen for photosensitive seizure history, acute psychosis, severe dissociation, or severe vertigo/vestibular sensitivity.',
  'Review eyeglasses fit and ensure comfortable upright seating with clear personal space around the chair.',
  'Explain live clinician control and the patient’s right to pause or remove the headset at any moment.',
  'Conclude every immersive session with a calm 2–3 minute seated verbal re-orientation before standing.',
];

export const SAFETY_KIT_IMAGE = TURNKEY_KIT_IMAGE;
