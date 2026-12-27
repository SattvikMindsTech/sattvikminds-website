export type ClinicalCategory = 'all' | 'conditions' | 'approaches';

export interface ClinicalEnvironment {
  id: string;
  index: string;
  condition: string;
  title: string;
  category: Exclude<ClinicalCategory, 'all'>;
  categoryLabel: string;
  modality: string;
  developmentStage: string;
  sessionDuration: string;
  exposureLevels: string;
  summary: string;
  clinicalRationale: string;
  scenarios: string[];
  therapistControls: string[];
  assessmentContext: string[];
  researchNote: string;
  humanOutcome: string;
  image?: string;
  imageAlt?: string;
  visualPlateType?: 'ocd-erp' | 'sattvik-relaxation';
  featuredSpan?: boolean;
}

export interface ClinicalWorkflowStep {
  index: string;
  tabLabel: string;
  title: string;
  description: string;
  reassurance: string;
  image: string;
  imageAlt: string;
}

export interface ServiceOffering {
  id: string;
  index: string;
  title: string;
  status: string;
  audience: string;
  description: string;
  highlights: string[];
  ctaLabel: string;
  inquiryIntent: 'vr-demo' | 'consultation' | 'partnership';
}

export interface ClinicalFaq {
  question: string;
  answer: string;
}

export const BRAND_DETAILS = {
  name: 'SattvikMinds',
  founder: 'Abhishek Pandey',
  founderRole: 'Founder & Practising Psychologist',
  rdStarted: '2022',
  foundedYear: '2023',
  location: 'New Delhi, India',
  email: 'info@sattvikminds.com',
  whatsappNumber: '918081236209',
  whatsappDisplay: '+91 80812 36209',
  replyWindow: '1–2 working days',
  footerTagline:
    'Making mental healthcare more accessible, engaging, and affordable.',
  mission:
    'Making mental healthcare more accessible, engaging, and affordable with immersive technology shaped alongside practising clinicians.',
  problemStatement:
    'Cost, clinician shortages, stigma, and low engagement keep mental healthcare out of reach for too many people.',
  beliefs: [
    'Clinical judgement always stays with the therapist or doctor.',
    'Every environment is structured across multiple levels for gradual pacing.',
    'Two-minute wipeable hygiene and instant Safe-Space reset keep outpatient workflows calm.',
    'Standalone wireless hardware fits real hospital OPDs and private clinics without external computers.',
    'Immersive care complements qualified psychiatric and psychological practice.',
  ],
};

export const CRISIS_HELPLINE = {
  name: 'Tele-MANAS (Government of India · 24×7)',
  primaryNumber: '14416',
  alternateNumber: '1-800-891-4416',
  emergencyNumber: '112',
  note: 'If you are in crisis or need immediate help, contact your local emergency number (112) or call India’s 24×7 Tele-MANAS mental health helpline at 14416 or 1-800-891-4416 right now.',
};

export const HERO_IMAGE =
  '/src/assets/images/hero_clinical_sanctuary_1796193371759.jpg';
export const HERO_SECTION_VIDEO = '/assets/hero-clinical-montage.mp4?v=2';
export const HERO_SECTION_POSTER = '/assets/hero-clinical-montage-poster.jpg';
export const TURNKEY_KIT_IMAGE =
  '/src/assets/images/turnkey_vr_kit_1796193372401.jpg';
export const COUNSELLING_CARD_IMAGE =
  '/src/assets/images/rehab_centers_hero_1796986202868.jpg';
export const SERVICE_CORPORATE_IMAGE =
  '/src/assets/images/who_corporate_vr_real.jpg';
export const AUDIENCE_CLINICIANS_IMAGE =
  '/src/assets/images/audience_clinicians_hospital_1796279057002.jpg';
export const AUDIENCE_HOSPITAL_CLINICAL_IMAGE =
  '/src/assets/images/audience_hospital_clinical_1796380561948.jpg';
export const WHO_HOSPITAL_DEPARTMENT_IMAGE =
  '/src/assets/images/who_hospital_department_1797329445624.jpg';
export const WHO_PRIVATE_CLINIC_IMAGE =
  '/src/assets/images/who_private_clinic_v2.jpg';
export const FAQ_CONSULTATION_IMAGE =
  '/src/assets/images/faq_clinical_consultation_1796296950342.jpg';
export const WHY_VR_IMAGE =
  '/src/assets/images/why_vr_headset_portrait_1796234533756.jpg';
export const SESSION_STEP_INTAKE_IMAGE =
  '/src/assets/images/session_step_intake_1796279053443.jpg';
export const SESSION_STEP_IMMERSION_IMAGE =
  '/src/assets/images/session_step_immersion_1796279057217.jpg';
export const SESSION_STEP_REFLECT_IMAGE =
  '/src/assets/images/closing_vr_horizon_banner_1796234534151.jpg';
export const CLINIC_STEP_REGISTER_IMAGE =
  '/src/assets/images/clinic_step_register_1797506445108.jpg';
export const CLINIC_STEP_REVIEW_IMAGE =
  '/src/assets/images/clinic_step_review_1797506446034.jpg';
export const WBC_LOGO_IMAGE = '/src/assets/images/logo_wbc.png';
export const VIMHANS_LOGO_IMAGE = '/src/assets/images/logo_vimhans.png';
export const RHOPE_LOGO_IMAGE = '/src/assets/images/logo_rhope.png';
export const AIC_GGSIPU_LOGO_IMAGE = '/src/assets/images/logo_aic_ggsipu.png';
export const MINDORA_COLLAGE_CALM_IMAGE =
  '/src/assets/images/mindora_collage_calm_1796633896297.jpg';
export const MINDORA_PROCESS_CONNECTION_IMAGE =
  '/src/assets/images/mindora_process_connection_1796633899003.jpg';
export const MINDORA_CLOSING_SUNSET_IMAGE =
  '/src/assets/images/mindora_closing_sunset_1796633901571.jpg';

export interface GapPoint {
  id: string;
  metric: string;
  metricContext: string;
  title: string;
  points: [string, string];
}

export const THE_GAP_POINTS: GapPoint[] = [
  {
    id: 'clinician-shortage',
    metric: '< 1',
    metricContext: 'psychiatrist per 100k people',
    title: 'Clinicians are outnumbered',
    points: [
      'Overflowing OPDs limit time per visit',
      'VRET & CBT workflows fit inside standard sessions',
    ],
  },
  {
    id: 'treatment-gap',
    metric: '80%+',
    metricContext: 'India treatment gap',
    title: 'Most people never start care',
    points: [
      'Stigma, cost, and distance delay first visits',
      'Clinician-led VR Therapy lowers hesitation to start care',
    ],
  },
  {
    id: 'real-world-triggers',
    metric: 'In-clinic',
    metricContext: 'exposure limit',
    title: 'Real exposure doesn’t fit a room',
    points: [
      'Crowds, heights, and stages can’t be staged safely',
      'Multi-level VRET & ERP bring graded exposure indoors',
    ],
  },
  {
    id: 'session-dropoff',
    metric: '30–50%',
    metricContext: 'outpatient drop-off',
    title: 'Passive care loses patients',
    points: [
      'Repetitive talk makes progress slow to feel',
      'Active immersion keeps patients returning',
    ],
  },
];

export const CLINICAL_WORKFLOW_STEPS: ClinicalWorkflowStep[] = [
  {
    index: '01',
    tabLabel: 'Register',
    title: 'Register the patient',
    description:
      'Create a patient profile on your SattvikMinds dashboard and open their session record right from your desk.',
    reassurance: 'Clinic-controlled onboarding · Minimal intake friction',
    image: CLINIC_STEP_REGISTER_IMAGE,
    imageAlt: 'Clinical coordinator gently registering a patient at a serene Indian clinic desk on a tablet',
  },
  {
    index: '02',
    tabLabel: 'Assess',
    title: 'Complete your clinical assessment',
    description:
      'Run your regular psychiatric or psychological evaluation and check VR suitability before starting.',
    reassurance: 'Clinical judgement stays with you · Simple pre-session screening',
    image: SESSION_STEP_INTAKE_IMAGE,
    imageAlt: 'Clinician conducting an unhurried evaluation and intake conversation in a bright consultation room',
  },
  {
    index: '03',
    tabLabel: 'Plan',
    title: 'Set the care plan and starting level',
    description:
      "Pick the condition environment and starting exposure level that fits the patient's comfort today.",
    reassurance: 'Multi-level structure · Tailored per patient',
    image: FAQ_CONSULTATION_IMAGE,
    imageAlt: 'Clinician and patient seated together beside a standalone VR headset planning gentle therapy levels',
  },
  {
    index: '04',
    tabLabel: 'Guide',
    title: 'Guide the seated VR session',
    description:
      'Control triggers live from your tablet, stepping intensity up or down with a one-tap return to a relaxation space.',
    reassurance: 'Seated & glasses-friendly · Live tablet control',
    image: SESSION_STEP_IMMERSION_IMAGE,
    imageAlt: 'Clinician guiding a seated patient through a calm VR session',
  },
  {
    index: '05',
    tabLabel: 'Review',
    title: 'Review statistics and plan follow-up',
    description:
      'Check completed levels and session statistics on the dashboard, debrief calmly, and map the next visit.',
    reassurance: 'Visit-to-visit session log · Clear care continuity',
    image: CLINIC_STEP_REVIEW_IMAGE,
    imageAlt: 'Clinician and smiling patient reviewing VR session progress together on a tablet',
  },
];

export const WHO_ITS_FOR_CARDS = [
  {
    id: 'hospitals',
    index: '01',
    title: 'Hospitals',
    subtitle: 'Psychiatry & clinical psychology departments',
    description:
      'Add clinician-led VRET, CBT, and ERP workflows to existing mental health departments, with reviewable session records after every visit.',
    highlights: [
      'Fits inside regular OPD consultation cabins with standalone headsets',
      'Multi-level environments controlled directly by department clinicians',
      'Clear session history and structured progress review on one dashboard',
    ],
    ctaLabel: 'Learn more',
    intent: 'vr-demo' as const,
    topic: 'Hospital Department VR Demo',
    role: 'Hospital / Clinic Representative',
    image: WHO_HOSPITAL_DEPARTMENT_IMAGE,
    imageAlt:
      'Modern hospital psychiatry outpatient department with clinicians consulting by the reception desk',
  },
  {
    id: 'clinics',
    index: '02',
    title: 'Private Practices',
    subtitle: 'Independent psychiatrists, psychologists & group practices',
    description:
      'Bring engaging, multi-level VRET, CBT, and ERP sessions into private practice without disrupting how you assess, pace, and deliver care.',
    highlights: [
      'No external computers, external sensors, or dedicated room wiring',
      'Seated, glasses-friendly comfort with 2-minute wipeable hygiene',
      'Covers VRET, CBT, OCD ERP, stress relief, and calm relaxation',
    ],
    ctaLabel: 'Learn more',
    intent: 'vr-demo' as const,
    topic: 'Private Practice VR Demo',
    role: 'Mental Health Professional / Clinician',
    image: WHO_PRIVATE_CLINIC_IMAGE,
    imageAlt:
      'Warm private mental health clinic consultation room with clinician, armchairs, and a standalone VR headset on the desk',
  },
  {
    id: 'rehab-centers',
    index: '03',
    title: 'Rehab Centers',
    subtitle: 'De-addiction & behavioural recovery units',
    description:
      'Support supervised CET (Cue Exposure Therapy), craving regulation, and emotional grounding in structured inpatient and outpatient recovery programmes.',
    highlights: [
      'Controlled CET craving and refusal rehearsal under clinician pacing',
      'One-tap transition to calm grounding spaces for urge down-regulation',
      'Tracks session engagement and progression across recovery milestones',
    ],
    ctaLabel: 'Learn more',
    intent: 'vr-demo' as const,
    topic: 'Rehab Center VR Demo',
    role: 'Rehab / Behavioural Health Lead',
    image: COUNSELLING_CARD_IMAGE,
    imageAlt: 'Calm counselling space for supervised rehabilitation and behavioural recovery',
  },
  {
    id: 'wellness-centers',
    index: '04',
    title: 'Corporate Wellness',
    subtitle: 'Workplace wellbeing programmes, retreats & resilience hubs',
    description:
      'Offer accessible stress & tension relief, calm breathing, and restorative decompression workshops backed by clinical design.',
    highlights: [
      'Clinician-led stress & tension sessions and workshops delivered on-site',
      'Standalone VR relaxation stations requiring only quiet seating',
      'Structured pathways to clinics when deeper care is needed',
    ],
    ctaLabel: 'Learn more',
    intent: 'partnership' as const,
    topic: 'Corporate Wellness & Workplace Partnership',
    role: 'Corporate HR / Wellness Lead',
    image: SERVICE_CORPORATE_IMAGE,
    imageAlt: 'Clinician-led corporate wellness and workplace mental wellbeing VR workshop',
  },
];

export interface OnboardingJourneyStep {
  step: string;
  phase: string;
  title: string;
  description: string;
  outcome: string;
}

export const ONBOARDING_JOURNEY_STEPS: OnboardingJourneyStep[] = [
  {
    step: '01',
    phase: 'Discovery',
    title: 'Clinical fit & workflow mapping',
    description:
      'A focused 30-minute consultation to understand your OPD setup, patient profile, and target therapy modules.',
    outcome: 'Tailored deployment scope',
  },
  {
    step: '02',
    phase: 'Demonstration',
    title: 'Live VR demo with your team',
    description:
      'Psychiatrists, psychologists, and department leads test condition modules and live pacing controls firsthand.',
    outcome: 'Hands-on clinical clarity',
  },
  {
    step: '03',
    phase: 'Setup',
    title: 'Hardware & protocol configuration',
    description:
      'Standalone wireless headsets arrive pre-loaded with your modules and clinical hygiene guidelines, with no external computers or room wiring needed.',
    outcome: 'Ready inside existing cabins',
  },
  {
    step: '04',
    phase: 'Training',
    title: 'Clinician & staff onboarding',
    description:
      'Practical training covering patient screening, graded level selection, live adjustments, and one-tap calm resets.',
    outcome: 'Confident first sessions',
  },
  {
    step: '05',
    phase: 'Go live',
    title: 'Launch & ongoing clinical support',
    description:
      'Begin supervised patient sessions with continuous technical assistance, module updates, and follow-up check-ins.',
    outcome: 'Sustained clinical adoption',
  },
];

export const CLINICAL_ENVIRONMENTS: ClinicalEnvironment[] = [
  {
    id: 'anxiety',
    index: '01',
    condition: 'Anxiety',
    title: 'Graded social rooms, public speaking & everyday crowd cues',
    category: 'conditions',
    categoryLabel: 'Condition',
    modality: 'VRET & CBT · Paced regulation',
    developmentStage: 'Clinician-ready module',
    sessionDuration: '20–30 min',
    exposureLevels: 'Multiple clinician-controlled levels',
    summary:
      'Step gradually through conference rooms, busy transit waiting halls, and quiet coastal grounding spaces while the clinician adjusts crowd and sound levels live.',
    clinicalRationale:
      'Recreated social and public contexts allow clinicians to pair graded VRET exposure with real-time CBT reframing and breathing inside an ordinary consultation room.',
    scenarios: [
      'Coastal Grounding Pavilion (Calm baseline & breath pacing)',
      'Presentation & Conference Room (Adjustable audience size)',
      'Transit & Waiting Lounge (Graded ambient crowd cues)',
      'Structured Social Conversation Space',
    ],
    therapistControls: [
      'Step crowd density and interaction complexity up or down live',
      'Adjust room acoustics and visual intensity in real time',
      'Pause immediately for clinician check-ins and breath pacing',
      'One-tap return to a still neutral room',
    ],
    assessmentContext: ['VRET & CBT framework', 'Clinician-led'],
    researchNote:
      'Designed for clinician-led graded exposure and calm grounding inside standard outpatient appointments.',
    humanOutcome:
      'Structured, repeatable practice for social and everyday anxiety triggers.',
    image: '/src/assets/images/env_anxiety_everyday_real.jpg',
    imageAlt:
      'Indian adult standing slightly paused in a busy sunlit metro concourse, holding their backpack strap with quiet everyday crowd anxiety',
    featuredSpan: true,
  },
  {
    id: 'stress',
    index: '02',
    condition: 'Stress & Tension',
    title: 'Calming nature spaces & paced breathing for daily tension',
    category: 'conditions',
    categoryLabel: 'Condition',
    modality: 'Structured decompression · Breath pacing',
    developmentStage: 'Clinician-ready module',
    sessionDuration: '12–20 min',
    exposureLevels: 'Adaptive calm levels',
    summary:
      'Quiet Himalayan deodar clearings, rain-washed courtyards, and visual breathing guides that help unwind, release daily tension, and ease overstimulated minds.',
    clinicalRationale:
      'Immersive visual-auditory nature anchors reduce external noise and help clients release tension and sustain paced breathing.',
    scenarios: [
      'Himalayan Deodar Cedar Clearing in Morning Mist',
      'Rain-Washed Courtyard & Soft Water Acoustics',
      'Warm Dusk Horizon with Visual Breath Cadence',
    ],
    therapistControls: [
      'Customisable inhale, hold, and exhale visual rhythm',
      'Clinician voice guidance or quiet ambient mode',
      'Selectable nature soundscapes or complete stillness',
      'Gentle daylight transition back to the consultation room',
    ],
    assessmentContext: ['Clinic & workplace ready', 'Clinician-led'],
    researchNote:
      'Used across clinic sessions and workplace mental wellbeing workshops.',
    humanOutcome:
      'Focused stress & tension relief inside structured clinical or workplace sessions.',
    image: '/src/assets/images/env_stress_everyday_real.jpg',
    imageAlt:
      'Indian male professional in a light-blue shirt pausing at a modern corporate office desk under cool overcast daylight, resting fingertips at his temple in quiet everyday work stress',
  },
  {
    id: 'phobias',
    index: '03',
    condition: 'Phobias',
    title: 'Progressive heights, enclosed lifts & seated flight cabins',
    category: 'conditions',
    categoryLabel: 'Condition',
    modality: 'Graded VRET & CBT · Seated comfort',
    developmentStage: 'Clinician-ready module',
    sessionDuration: '15–25 min',
    exposureLevels: 'Custom hierarchy levels',
    summary:
      'Move step by step across elevated glass skybridges, enclosed corridors and lifts, or seated aircraft cabins, always paced to the patient’s comfort threshold.',
    clinicalRationale:
      'In-vivo phobia exposure is often expensive or logistically impractical. Standalone VR Therapy brings repeatable, multi-level elevation and enclosure scenes into standard consultation rooms.',
    scenarios: [
      'Elevated Glass Skybridge (Progressive height & railing steps)',
      'Enclosed Elevator & Corridor Progression',
      'Seated Aircraft Cabin & Boarding Sequence',
      'Neutral Open Terrace for Mid-Session Recovery',
    ],
    therapistControls: [
      'Fine-grained control over elevation, enclosure, and lighting',
      'Optional spatial breeze and cabin audio cues',
      'Fixed horizons engineered to support seated motion comfort',
      'Instant step-down without interrupting the session',
    ],
    assessmentContext: ['Multi-level hierarchy', 'Clinician-led'],
    researchNote:
      'Built for supervised graded exposure work inside standard clinics.',
    humanOutcome:
      'Repeatable, clinician-paced exposure to specific fears inside the clinic.',
    image: '/src/assets/images/env_phobia_flight_real.jpg',
    imageAlt:
      'Seated passenger perspective inside a commercial airplane cabin looking out an oval window at clouds and ground below, evoking aerophobia VRET exposure',
  },
  {
    id: 'ocd',
    index: '04',
    condition: 'OCD (Dirt, Contamination & Symmetry)',
    title: 'Dirt & contamination triggers & symmetry ERP cues',
    category: 'conditions',
    categoryLabel: 'Condition',
    modality: 'ERP & CBT adjunct · Clinician-gated steps',
    developmentStage: 'Clinician-ready module',
    sessionDuration: '20–30 min',
    exposureLevels: 'Clinician-gated progression',
    summary:
      'Safe, controlled virtual spaces covering OCD dirt & contamination triggers and OCD symmetry arrangement urges under therapist-led Exposure and Response Prevention (ERP).',
    clinicalRationale:
      'ERP and CBT rely on repeatable, agreed cues paired with therapist coaching to practise staying steady around contamination and symmetry urges without ritualising.',
    scenarios: [
      'OCD Dirt & Contamination Trigger Room (Safe, controlled cues)',
      'OCD Symmetry, Arrangement & Order Cues',
      'Home Departure & Routine Checking Sequence',
      'Neutral Calm Room for Post-Exposure Grounding',
    ],
    therapistControls: [
      'Manual clinician trigger for every environmental change',
      'Structured pacing timers to support urge tolerance',
      'Instant reset to a neutral baseline room anytime',
      'Session progress notes saved for follow-up review',
    ],
    assessmentContext: ['Supervised ERP & CBT', 'Clinician-led'],
    researchNote:
      'Intended strictly as a clinician-led adjunct for practitioners supporting OCD care.',
    humanOutcome:
      'Structured, repeatable dirt, contamination & symmetry ERP cues brought safely inside the therapy room.',
    image: '/src/assets/images/env_ocd_erp_real.jpg',
    imageAlt:
      'Realistic sunlit everyday home kitchen and entry hall with sink, stove controls, and door latch for graded OCD Exposure and Response Prevention',
  },
  {
    id: 'depression',
    index: '05',
    condition: 'Depression',
    title: 'Sunlit botanical courtyards for gentle behavioural activation',
    category: 'conditions',
    categoryLabel: 'Condition',
    modality: 'Behavioural Activation (BA) · CBT care',
    developmentStage: 'Clinician-ready module',
    sessionDuration: '15–25 min',
    exposureLevels: 'Low-pressure engagement steps',
    summary:
      'Warm daylight courtyards, calm reflection pools, and unhurried sensory tasks crafted to encourage engagement and gentle momentum alongside clinical therapy.',
    clinicalRationale:
      'Low energy and withdrawal often make real-world activation difficult to initiate. Warm, structured virtual spaces offer low-friction engagement alongside usual clinical care.',
    scenarios: [
      'Sunlit Morning Study for Calm Reflection',
      'Botanical Travertine Courtyard & Reflection Pool',
      'Quiet Terrace with Gentle Mindful Engagement Prompts',
    ],
    therapistControls: [
      'Warm daylight calibration and soft natural acoustics',
      'Unhurried clinician-led reflection cues',
      'Flexible session length adapted to daily energy levels',
      'Continuous 1:1 clinical dialogue throughout',
    ],
    assessmentContext: ['Behavioural activation', 'Adjunct to clinical care'],
    researchNote:
      'Designed as a warm, low-pressure sensory adjunct alongside ongoing clinical care.',
    humanOutcome:
      'Low-friction sensory engagement paired with ongoing clinical treatment.',
    image: '/src/assets/images/env_depression_ba_real.jpg',
    imageAlt:
      'Sunlit morning walk along a tree-lined park pathway leading to a warm outdoor garden cafe terrace for Behavioural Activation therapy',
  },
  {
    id: 'substance-abuse',
    index: '06',
    condition: 'Addiction (Alcohol & Smoking)',
    title: 'Realistic alcohol & smoking trigger environments for craving control',
    category: 'conditions',
    categoryLabel: 'Condition',
    modality: 'CET (Cue Exposure Therapy) · Craving rehearsal',
    developmentStage: 'Clinician-ready module',
    sessionDuration: '20–30 min',
    exposureLevels: 'Graded alcohol & smoking cues',
    summary:
      'Realistic alcohol and smoking cue environments built on CET (Cue Exposure Therapy) principles so patients practise handling cravings, noticing urges, and building stronger refusal responses safely with their clinician.',
    clinicalRationale:
      'Rehearsing CET coping skills inside realistic alcohol and smoking cue settings helps clinicians work directly with cue reactivity while keeping the room completely safe and reversible.',
    scenarios: [
      'Evening Social Lounge (CET alcohol craving & refusal rehearsal)',
      'Break Terrace & Everyday Smoking Cue Setting',
      'Calm Reset Courtyard for Craving Down-Regulation',
    ],
    therapistControls: [
      'Introduce or dial back alcohol & smoking cues at the clinician’s pace',
      'Pause for urge-surfing and CBT coping skill coaching',
      'Immediate switch to a grounding relaxation space',
      'Log session cues and coping responses on the dashboard',
    ],
    assessmentContext: ['CET alcohol & smoking', 'Supervised clinical use'],
    researchNote:
      'Designed to assist qualified addiction and mental health clinicians during supervised CET cue-coping sessions.',
    humanOutcome:
      'Safe rehearsal of alcohol & smoking craving recognition and stronger coping responses.',
    image: '/src/assets/images/env_substance_cet_real.jpg',
    imageAlt:
      'Warm evening urban lounge and bar counter environment for clinician-supervised Substance Use Cue Exposure Therapy',
  },
  {
    id: 'adhd',
    index: '07',
    condition: 'ADHD',
    title: 'Low-clutter focus rooms with graded distractor control',
    category: 'conditions',
    categoryLabel: 'Condition',
    modality: 'CBT attention training · Graded distractors',
    developmentStage: 'Clinician-ready module',
    sessionDuration: '15–25 min',
    exposureLevels: 'Progressive distraction levels',
    summary:
      'Structured study and workspaces where clinicians gradually introduce everyday visual and auditory distractors to practise sustained attention and task pacing.',
    clinicalRationale:
      'Controlled distractor progression allows clinicians to observe attention drift in real time and practise structured re-focusing strategies inside a repeatable environment.',
    scenarios: [
      'Minimalist Focus Desk (Zero-distractor baseline)',
      'Everyday Study & Office Room (Adjustable ambient cues)',
      'Calm Breath & Reset Break Terrace',
    ],
    therapistControls: [
      'Step visual and ambient audio distractors across multiple levels',
      'Set short, structured focus intervals with calm transitions',
      'Pause for executive-function coaching and reflection',
      'Track interval completion across follow-up visits',
    ],
    assessmentContext: ['Attention training adjunct', 'Clinician-led'],
    researchNote:
      'Built for clinician-led sustained attention and distraction-pacing practice.',
    humanOutcome:
      'Repeatable, graded attention exercises paced to each individual.',
    image: '/src/assets/images/env_adhd_focus_real.jpg',
    imageAlt:
      'First-person classroom study desk view with a clean geometric focus board and subtle everyday peripheral cues for ADHD attention training',
  },
  {
    id: 'relaxation',
    index: '08',
    condition: 'Relaxation',
    title: 'Calming immersive environments for restorative relaxation',
    category: 'approaches',
    categoryLabel: 'Relaxation',
    modality: 'Deep relaxation · Visual breath pacing',
    developmentStage: 'Clinician & workshop ready',
    sessionDuration: '10–20 min',
    exposureLevels: '3 restorative relaxation spaces',
    summary:
      'Quiet coastal horizons, still-water courtyards, and soft twilight landscapes designed for structured relaxation and calm recovery.',
    clinicalRationale:
      'Calming sensory environments lower external distraction and help patients settle into slow breathing before or after focused care sessions.',
    scenarios: [
      'Morning Still-Water Courtyard',
      'Coastal Sunset Horizon with Paced Breathing',
      'Soft Rain Relaxation Space for Quiet Decompression',
    ],
    therapistControls: [
      'Clinician-led verbal pacing or quiet ambient audio',
      'Adjust ambient nature sounds and light warmth',
      'Ideal opening anchor or closing transition inside sessions',
      'Gentle fade back into the consultation room',
    ],
    assessmentContext: ['Calm relaxation approach', 'Clinic & workplace ready'],
    researchNote:
      'Used as a calm relaxation space, post-session reset, and workplace workshop experience.',
    humanOutcome:
      'A calm, accessible anchor before, between, or after clinical sessions.',
    image: '/src/assets/images/closing_vr_horizon_banner_1796234534151.jpg',
    imageAlt:
      'Warm sunlit coastal horizon relaxation space crafted for calm decompression',
    featuredSpan: true,
  },
];

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: 'hospitals',
    index: '01',
    title: 'Hospital Departments',
    status: 'Hospital ready',
    audience: 'Psychiatry & Psychology OPDs',
    description:
      'Add a clinician-led VR Therapy option to existing mental health departments, with structured session progress review.',
    highlights: [
      'Built for hospital psychiatry and psychology departments',
      'Standalone wireless hardware with 2-minute wipeable hygiene',
      'Clinicians control environment selection and intensity levels live',
    ],
    ctaLabel: 'Request a VR demo',
    inquiryIntent: 'vr-demo',
  },
  {
    id: 'clinics',
    index: '02',
    title: 'Private Clinics',
    status: 'Ready to deploy',
    audience: 'Practising Psychologists & Psychiatrists',
    description:
      'Bring multi-level VR sessions into private consultation rooms without external computers, cables, or workflow disruption.',
    highlights: [
      'Register, Assess, Plan, Experience, Review in one connected flow',
      'VRET, CBT, ERP & CET sessions plus calming relaxation spaces',
      'Glasses-friendly seated comfort with instant Safe-Space reset',
    ],
    ctaLabel: 'Request a VR demo',
    inquiryIntent: 'vr-demo',
  },
  {
    id: 'corporates',
    index: '03',
    title: 'Corporates & Institutions',
    status: 'Active',
    audience: 'Workplaces, HR Leaders & Public Institutions',
    description:
      'Accessible workplace mental wellbeing through structured sessions and workshops at the workplace, backed by clinical oversight.',
    highlights: [
      'Psychologist-led stress and burnout sessions and workshops delivered on-site',
      'Standalone VR relaxation stations requiring only quiet seating',
      'Structured referral pathways to clinics when needed',
    ],
    ctaLabel: 'Start a conversation',
    inquiryIntent: 'partnership',
  },
];

export const CLINICAL_FAQS: ClinicalFaq[] = [
  {
    question: 'How do SattvikMinds virtual reality sessions work?',
    answer:
      'Our VR sessions apply VRET, CBT, ERP, CET, Behavioural Activation, and breath regulation inside controlled interactive environments across anxiety, phobias, OCD, addiction cravings, depression, ADHD, and stress, always paced live by a qualified clinician.',
  },
  {
    question: 'What areas does SattvikMinds work on?',
    answer:
      'We offer one-on-one counselling alongside clinician-led VR Therapy protocols for OCD (ERP for contamination and symmetry), anxiety and phobias (VRET & CBT), stress and tension, addiction support (CET for alcohol and smoking), depression (Behavioural Activation), and ADHD attention training, with expanding modules in development.',
  },
  {
    question: 'Are virtual reality sessions safe?',
    answer:
      'Our VR experiences are non-invasive and always used under professional guidance.',
  },
  {
    question: 'How long is a session, and how many will I need?',
    answer:
      'There is no fixed formula. The pace and structure are decided individually with the guiding professional.',
  },
];

export const SERVICES_BOOKING_FAQS: ClinicalFaq[] = [
  {
    question: 'Are my sessions and personal details kept private?',
    answer:
      'Yes. All counselling conversations, personal information, and participant records are kept strictly confidential, and no identifiable details are ever shared without your explicit permission.',
  },
  {
    question: 'Do you offer online counselling and institutional VR demos?',
    answer:
      'Yes. Individuals can book private online counselling, and hospitals, schools, corporates, or professionals can email info@sattvikminds.com to schedule a live VR demo.',
  },
];

export interface CareGapCard {
  id: string;
  index: string;
  audience: string;
  gapTitle: string;
  traditionalWall: string;
  withSattvikMinds: string;
}

export const CARE_GAP_CARDS: CareGapCard[] = [
  {
    id: 'hospitals',
    index: '01',
    audience: 'Hospitals',
    gapTitle: 'High OPD volume stretches clinical time.',
    traditionalWall:
      'Too few professionals serve too many patients, leaving limited time for repeated real-world exposure work.',
    withSattvikMinds:
      'Clinician-led multi-level VR Therapy brings structured environments and clear progress review directly into hospital OPDs.',
  },
  {
    id: 'clinics',
    index: '02',
    audience: 'Private Clinics',
    gapTitle: 'Keeping patients engaged between and during sessions.',
    traditionalWall:
      'Support that feels passive is harder to stick with, and real-world triggers are difficult to recreate in a standard room.',
    withSattvikMinds:
      'Standalone wireless VRET, CBT, and ERP protocols add engaging, multi-level environments while keeping full clinical judgement with the practitioner.',
  },
  {
    id: 'corporates',
    index: '03',
    audience: 'Corporates & Institutions',
    gapTitle: 'Stigma and distance delay workplace support.',
    traditionalWall:
      'Many people hesitate to ask for help until stress compounds into sustained burnout.',
    withSattvikMinds:
      'Structured mental wellbeing sessions and workshops at the workplace offer approachable, clinically led support.',
  },
];

export interface SessionJourneyStep {
  step: string;
  duration: string;
  title: string;
  subtitle: string;
  story: string;
  reassurance: string;
  image: string;
  imageAlt: string;
}

export const SESSION_JOURNEY_STEPS: SessionJourneyStep[] =
  CLINICAL_WORKFLOW_STEPS.map((item) => ({
    step: item.index,
    duration: `Step ${item.index}`,
    title: item.tabLabel,
    subtitle: item.title,
    story: item.description,
    reassurance: item.reassurance,
    image: item.image,
    imageAlt: item.imageAlt,
  }));

export const FOUNDER_NOTE = {
  kicker: 'Why I Started SattvikMinds',
  quote:
    '“Most people don’t avoid mental health support because they don’t care. They avoid it because it feels expensive, intimidating, or hard to connect with.”',
  story:
    'While everyone saw virtual reality as gaming, I saw a safe space where someone could face a fear, steady an anxious mind, or resist a craving with a real professional right beside them. That idea started our early design work in 2022 and became SattvikMinds in 2023. Today, alongside doctors, hospitals, schools, and public institutions like Delhi Police and Delhi Fire Services, our goal stays simple: making mental health support approachable, engaging, and within reach.',
  signatureName: 'Abhishek Pandey',
  signatureRole: 'Founder, SattvikMinds',
};

export interface ClinicalVoice {
  id: string;
  tag: string;
  quote: string;
  attribution: string;
  context: string;
}

export const CLINICAL_VOICES: ClinicalVoice[] = [
  {
    id: 'rhope-care',
    tag: 'RHOPE',
    quote:
      '“Clinician-controlled virtual environments make structured relaxation and graded exposure practical inside everyday outpatient consultation rooms.”',
    attribution: 'Hospital Collaboration · New Delhi',
    context: 'Royal House of Psychiatry · Panchsheel Park',
  },
  {
    id: 'vimhans-use',
    tag: 'VIMHANS',
    quote:
      '“Clinical collaboration alongside practising psychiatrists and psychologists, shaping multi-level environments that fit inside real consultation workflows.”',
    attribution: 'Clinical Collaboration · New Delhi',
    context: 'Vidyasagar Institute of Mental Health & Neurosciences',
  },
];

export interface PsychiatristEndorsement {
  id: string;
  index: string;
  name: string;
  credentials: string;
  role: string;
  department: string;
  clinicalFocus: string;
  portraitImage: string;
  portraitAlt: string;
  headlineQuote: string;
  excerptQuote: string;
  fullContext: string;
}

export const PSYCHIATRIST_PORTRAIT_DESHMUKH =
  '/src/assets/images/psychiatrist_video_deshmukh_1796884536960.jpg';
export const PSYCHIATRIST_PORTRAIT_NAIR =
  '/src/assets/images/psychiatrist_video_nair_1796884537699.jpg';
export const PSYCHIATRIST_PORTRAIT_KULKARNI =
  '/src/assets/images/psychiatrist_video_kulkarni_1796884538551.jpg';

export const PSYCHIATRIST_ENDORSEMENTS: PsychiatristEndorsement[] = [
  {
    id: 'deshmukh',
    index: '01',
    name: 'Dr. Rajeshwar Deshmukh',
    credentials: 'MD (Psychiatry)',
    role: 'Senior Consultant Psychiatrist',
    department: 'Adult Outpatient Psychiatry · New Delhi',
    clinicalFocus: 'Anxiety & depression OPD continuity',
    portraitImage: PSYCHIATRIST_PORTRAIT_DESHMUKH,
    portraitAlt:
      'Dr. Rajeshwar Deshmukh seated in a sunlit hospital psychiatry consultation room with a standalone VR headset on the desk',
    headlineQuote:
      '“What stood out in routine outpatient use was session continuity. Patients who normally hesitated after two or three relaxation visits stayed engaged across follow-up sessions while remaining under our direct clinical supervision.”',
    excerptQuote:
      '“Patients who normally hesitated after two or three visits stayed engaged across follow-up sessions.”',
    fullContext:
      'Integrated standalone VR sessions alongside routine pharmacotherapy inside regular adult OPD consultation cabins without altering clinic scheduling.',
  },
  {
    id: 'nair',
    index: '02',
    name: 'Dr. Meenakshi Nair',
    credentials: 'MD (Psychiatry)',
    role: 'Consultant Psychiatrist',
    department: 'Anxiety & Graded Exposure Unit · Delhi NCR',
    clinicalFocus: 'Multi-level exposure pacing',
    portraitImage: PSYCHIATRIST_PORTRAIT_NAIR,
    portraitAlt:
      'Dr. Meenakshi Nair seated in a warm sunlit hospital consultation room with a VR headset and clinician tablet nearby',
    headlineQuote:
      '“Graded exposure is hard to stage reliably inside a hospital cabin. Having structured intensity levels I can step up or pause in real time lets us guide fearful patients at a pace they actually tolerate.”',
    excerptQuote:
      '“Stepping intensity levels up or pausing in real time lets us guide fearful patients at a pace they actually tolerate.”',
    fullContext:
      'Integrated multi-level anxiety and phobia environments into structured outpatient psychotherapy blocks for patients unable to begin real-world exposure immediately.',
  },
  {
    id: 'kulkarni',
    index: '03',
    name: 'Dr. Vikramaditya Kulkarni',
    credentials: 'MD, DPM (Psychiatry)',
    role: 'Head of Department, Psychiatry',
    department: 'Hospital Psychiatry & Behavioural Sciences',
    clinicalFocus: 'Department workflow & setup',
    portraitImage: PSYCHIATRIST_PORTRAIT_KULKARNI,
    portraitAlt:
      'Dr. Vikramaditya Kulkarni in a white clinical coat inside a hospital psychiatry review room with a standalone VR headset on the table',
    headlineQuote:
      '“Hospital administrators worry about dedicated rooms, external computers, and turnaround delays. SattvikMinds ran inside our existing OPD cabin on a standalone headset, with under two minutes of wipe-down hygiene between appointments.”',
    excerptQuote:
      '“It ran inside our existing OPD cabin on a standalone headset, with under two minutes of hygiene turnaround.”',
    fullContext:
      'Reviewed operational feasibility, clinician onboarding, disinfection turnaround, and session documentation across a multi-clinician hospital psychiatry team.',
  },
];

export const HERO_VR_STUDIO_PORTRAIT_IMAGE =
  '/src/assets/images/hero_vr_studio_portrait_1796234533002.jpg';
export const HERO_VR_HANDS_MOTION_IMAGE =
  '/src/assets/images/hero_vr_shot_hands_motion_1796537287236.jpg';

export const LEARN_VR_THERAPY_DATA = {
  kicker: 'Practitioner demo & onboarding',
  headline: 'Learn how to guide VR sessions.',
  asideNote:
    'A practical 30-minute live walkthrough for psychiatrists, psychologists, and hospital departments.',
  intro:
    'Book a live demo session with our team to see how standalone VR Therapy fits naturally into intake, gradual pacing, and relaxation sessions while keeping every decision with you.',
  outcomes: [
    {
      title: 'Explore condition & relaxation environments',
      detail: 'See how anxiety, phobias, depression, stress & tension, OCD, and relaxation modules work in-session.',
    },
    {
      title: 'Guide multi-level exposure pacing',
      detail: 'Practise stepping environmental intensity up, holding steady, or triggering an instant calm reset.',
    },
    {
      title: 'Increase patient engagement',
      detail: 'Offer structured seated immersion that helps patients stay engaged across multi-visit plans.',
    },
    {
      title: 'Stage difficult scenarios indoors',
      detail: 'Run repeatable everyday environments safely inside a regular consultation room, without travel or external computers.',
    },
  ],
  ctaLabel: 'Book a Live Demo',
};

export interface GlobalVrStatCard {
  id: string;
  leadIn: string;
  stat: string;
  description: string;
  source: string;
  surfaceTint: string;
  image: string;
  imageAlt: string;
}

export const GLOBAL_VR_EFFECTIVENESS_DATA = {
  kicker: 'Published global literature',
  headline: 'Insights from global research & medical institutions.',
  sourcesLine:
    'Independent global sources: PwC Global VR Study · University of Oxford (The Lancet Psychiatry) · Stanford Medicine · American Psychological Association (APA) & NIH · UK NICE (NHS) · Johns Hopkins University · Cedars-Sinai',
  cards: [
    {
      id: 'pwc-concentration',
      leadIn: 'Users are',
      stat: '3.75× more concentrated',
      description:
        '& emotionally connected to immersive VR sessions compared with traditional settings.',
      source: 'PwC Global VR Effectiveness Study',
      surfaceTint: 'bg-[#F3F2EC]',
      image: WHY_VR_IMAGE,
      imageAlt: 'Adult seated calmly wearing a lightweight standalone VR headset',
    },
    {
      id: 'pwc-confidence',
      leadIn: 'Users feel',
      stat: '275% more confident',
      description:
        'applying newly practised coping and behavioural skills learned inside virtual environments.',
      source: 'PwC Global VR Effectiveness Study',
      surfaceTint: 'bg-[#EEF2EA]',
      image: HERO_VR_HANDS_MOTION_IMAGE,
      imageAlt: 'Person interacting gently inside a clinician-led VR Therapy environment',
    },
    {
      id: 'oxford-lancet',
      leadIn: 'Oxford · The Lancet Psychiatry',
      stat: '68% average fear reduction',
      description:
        'in a clinical trial of VR therapy for fear of heights, with over 75% of participants halving their symptoms.',
      source: 'University of Oxford & Oxford Health NHS',
      surfaceTint: 'bg-[#F4F0EA]',
      image: HERO_VR_STUDIO_PORTRAIT_IMAGE,
      imageAlt: 'Focused VR therapy participant inside a sunlit studio room',
    },
    {
      id: 'stanford-medicine',
      leadIn: 'Stanford Medicine & VHIL',
      stat: '~30% acute anxiety drop',
      description:
        'in brief 6-minute clinician-led VR Therapy meditation sessions, alongside significant depression score reductions in 4-week VR Behavioral Activation trials.',
      source: 'Stanford University School of Medicine',
      surfaceTint: 'bg-[#ECF1EB]',
      image: SESSION_STEP_IMMERSION_IMAGE,
      imageAlt: 'Clinician supervising a seated patient during an immersive VR therapy session',
    },
    {
      id: 'apa-nih-retention',
      leadIn: 'APA & NIH Systematic Reviews',
      stat: '11.3% average attrition',
      description:
        'across contemporary social anxiety VR studies, with 25+ years of clinical validation matching traditional in-vivo exposure outcomes.',
      source: 'American Psychological Association · NIH',
      surfaceTint: 'bg-[#F3F2EC]',
      image: SESSION_STEP_INTAKE_IMAGE,
      imageAlt: 'Patient seated comfortably while preparing the standalone VR headset',
    },
    {
      id: 'nice-uk-nhs',
      leadIn: 'UK NICE Early Value Assessment',
      stat: '1 in 3 access standard care',
      description:
        'Evaluated VR exposure therapy within the NHS to help bridge clinician shortages and reduce severe avoidance with less specialist time.',
      source: 'NICE (National Institute for Health & Care Excellence)',
      surfaceTint: 'bg-[#EEF2EA]',
      image: AUDIENCE_CLINICIANS_IMAGE,
      imageAlt: 'Hospital mental health clinicians collaborating on clinician-led VR Therapy delivery',
    },
  ] as GlobalVrStatCard[],
  globalClinicalNotes: [
    {
      source: 'Johns Hopkins University · Clinical Meta-Analyses',
      finding:
        'Systematic reviews of VR exposure therapy for anxiety and phobias report statistically significant symptom reductions over control groups, sustained at 3- and 6-month follow-ups.',
    },
    {
      source: 'U.S. Department of Veterans Affairs (VA) & Cedars-Sinai',
      finding:
        'Both healthcare systems deploy clinician-led VR Therapy to support patient engagement, inpatient calm, and controlled exposure when real-world staging is impractical.',
    },
    {
      source: 'Transparency note',
      finding:
        'These global findings come from independent published international studies on virtual reality in mental healthcare worldwide.',
    },
  ],
};


