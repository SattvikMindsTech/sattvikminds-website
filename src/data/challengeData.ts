export const CHALLENGE_HERO_CLINIC_IMAGE =
  '/src/assets/images/challenge_hero_clinic_1796982437960.jpg';
export const CHALLENGE_OPD_WORKLOAD_IMAGE =
  '/src/assets/images/challenge_opd_workload_1796982437754.jpg';
export const CHALLENGE_EXPOSURE_GAP_IMAGE =
  '/src/assets/images/challenge_exposure_gap_1796982437551.jpg';
export const CHALLENGE_PATIENT_ENGAGEMENT_IMAGE =
  '/src/assets/images/challenge_patient_engagement_1796982439119.jpg';
export const CHALLENGE_VR_FUTURE_IMAGE =
  '/src/assets/images/challenge_vr_future_1796982440627.jpg';

export interface ChallengeHeadlineStat {
  id: string;
  figure: string;
  label: string;
  detail: string;
  source: string;
}

export const CHALLENGE_HEADLINE_STATS: ChallengeHeadlineStat[] = [
  {
    id: 'global-scale',
    figure: '970M+',
    label: 'People living with a mental disorder globally',
    detail: 'Roughly 1 in 8 people worldwide, led by anxiety (301M) and depressive disorders (280M).',
    source: 'WHO World Mental Health Report',
  },
  {
    id: 'india-gap',
    figure: '80–85%',
    label: 'Mental healthcare treatment gap in India',
    detail: 'Over four out of five individuals needing structured psychological support never receive it.',
    source: 'NIMHANS National Mental Health Survey',
  },
  {
    id: 'workforce-ratio',
    figure: '0.75',
    label: 'Psychiatrists per 100,000 people in India',
    detail: 'Compared against the WHO recommended benchmark of 3.0+ specialists per 100,000 population.',
    source: 'WHO & Indian Journal of Psychiatry',
  },
  {
    id: 'economic-cost',
    figure: '$1T / yr',
    label: 'Global annual productivity loss',
    detail: 'Approximately 12 billion working days are lost each year to depression and anxiety alone.',
    source: 'WHO & Lancet Commission',
  },
];

export type CrisisLensId = 'global' | 'india' | 'system';

export interface CrisisMetricBar {
  id: string;
  title: string;
  stat: string;
  fillPercent: number;
  explanation: string;
  source: string;
}

export interface CrisisLens {
  id: CrisisLensId;
  label: string;
  headline: string;
  summary: string;
  keyTakeaway: string;
  metrics: CrisisMetricBar[];
}

export const CRISIS_LENSES: CrisisLens[] = [
  {
    id: 'global',
    label: 'Global reality',
    headline: 'Hiring alone cannot close a billion-person care deficit.',
    summary:
      'Waitlists and staffing costs keep rising worldwide. Scaling 1-on-1 talk therapy alone would cost over $2.5 trillion a year.',
    keyTakeaway:
      '71% of people with severe mental health conditions globally receive no specialist care.',
    metrics: [
      {
        id: 'g-untreated',
        title: 'Severe conditions without specialist care',
        stat: '71%',
        fillPercent: 71,
        explanation:
          'Even where clinics exist, distance, cost, and stigma stop care from starting.',
        source: 'WHO Mental Health Atlas',
      },
      {
        id: 'g-anxiety-depression',
        title: 'Share driven by anxiety & depression',
        stat: '60%+',
        fillPercent: 62,
        explanation:
          'Over 600M people face anxiety or depression yearly, both well suited to structured exposure.',
        source: 'WHO / Global Burden of Disease',
      },
      {
        id: 'g-surge',
        title: 'Post-2020 rise in mental health referrals',
        stat: '+38%',
        fillPercent: 48,
        explanation:
          'Outpatient demand is outpacing clinician training pipelines worldwide.',
        source: 'WHO / NHS & Global Clinical Reports',
      },
      {
        id: 'g-cost',
        title: 'Cost to scale talk therapy alone per year',
        stat: '$2.5T+',
        fillPercent: 92,
        explanation:
          'Verbal 1-on-1 care alone cannot keep up without tools that make each session count more.',
        source: 'Global Mental Health Economics Estimates',
      },
    ],
  },
  {
    id: 'india',
    label: 'India context',
    headline: '150M+ Indians need care, while specialists stay outnumbered.',
    summary:
      'Most psychiatrists are concentrated in metro hubs, leaving busy schedules little time for structured exposure.',
    keyTakeaway:
      'Closing India’s 80%+ gap means multiplying impact inside the clinics and hospitals we already have.',
    metrics: [
      {
        id: 'in-gap',
        title: 'Mental health treatment gap in India',
        stat: '83%',
        fillPercent: 83,
        explanation:
          '70 to 92% of people with common or severe conditions receive no structured care.',
        source: 'NIMHANS National Mental Health Survey',
      },
      {
        id: 'in-workforce',
        title: 'Psychiatrists vs WHO benchmark (3.0 / 100k)',
        stat: '25% of target',
        fillPercent: 25,
        explanation:
          'At ~0.75 psychiatrists per 100k people, specialists carry heavy daily queues.',
        source: 'MoHFW / WHO Workforce Data',
      },
      {
        id: 'in-dropout',
        title: 'Early dropout in outpatient therapy',
        stat: '30–50%',
        fillPercent: 46,
        explanation:
          'Many patients stop after 2 to 3 visits due to stigma, travel, or slow perceived progress.',
        source: 'Outpatient Psychiatry Literature',
      },
      {
        id: 'in-youth',
        title: 'Conditions beginning before age 24',
        stat: '75%',
        fillPercent: 75,
        explanation:
          'Younger adults and students engage faster with active, guided practice than passive talk.',
        source: 'WHO & Lancet Psychiatry',
      },
    ],
  },
  {
    id: 'system',
    label: 'Room bottlenecks',
    headline: 'Inside the consultation room, three walls stall progress.',
    summary:
      'Regular cabins were never built for real-world exposure. Short slots and hard-to-stage triggers slow recovery down.',
    keyTakeaway:
      'Better outcomes require moving from abstract talk to safe, repeatable practice inside normal slots.',
    metrics: [
      {
        id: 'sys-opd-window',
        title: 'Typical busy hospital follow-up slot',
        stat: '10–15 min',
        fillPercent: 28,
        explanation:
          'Too short for traditional outings or multi-step relaxation without ready tools.',
        source: 'Tertiary Hospital OPD Audits',
      },
      {
        id: 'sys-imaginal',
        title: 'Patients struggling with imaginal exposure',
        stat: '~40%',
        fillPercent: 40,
        explanation:
          'Anxious patients often avoid or drift mentally when asked to only imagine triggers.',
        source: 'Cognitive Behavioural Therapy Literature',
      },
      {
        id: 'sys-in-vivo',
        title: 'Real triggers practical to stage in-clinic',
        stat: '< 15%',
        fillPercent: 15,
        explanation:
          'Flights, heights, crowds, lifts, and social stages cannot be safely controlled on demand.',
        source: 'Clinical Exposure Practice Reviews',
      },
      {
        id: 'sys-vr-attrition',
        title: 'Average dropout in clinician-led VR Therapy',
        stat: '11.3%',
        fillPercent: 11,
        explanation:
          'APA and NIH reviews report far lower dropout in guided VR than typical outpatient care.',
        source: 'APA & NIH Systematic Reviews',
      },
    ],
  },
];

export interface BottleneckStory {
  id: string;
  index: string;
  kicker: string;
  title: string;
  lead: string;
  clinicalReality: string;
  whyTraditionalStalls: string;
  vrShift: string;
  statHighlight: string;
  statCaption: string;
  image: string;
  imageAlt: string;
}

export const BOTTLENECK_STORIES: BottleneckStory[] = [
  {
    id: 'opd-compression',
    index: '01',
    kicker: 'Workforce & OPD pressure',
    title: 'Specialists are stretched thin across overflowing schedules.',
    lead: 'When one psychiatrist or clinical psychologist serves dozens of patients a day, time becomes the scarcest clinical resource.',
    clinicalReality:
      'Standard outpatient appointments barely leave room for symptom review and medication adjustment, pushing structured behavioural skills, graded exposure, and calm relaxation to the margins.',
    whyTraditionalStalls:
      'Waitlists grow while clinicians repeat baseline psychoeducation and relaxation scripts visit after visit.',
    vrShift:
      'Standalone wireless VR Therapy runs inside existing cabins without cables, delivering structured sessions under 100% clinician control.',
    statHighlight: '< 1 per 100k',
    statCaption: 'Psychiatrists available across India',
    image: CHALLENGE_OPD_WORKLOAD_IMAGE,
    imageAlt:
      'Indian psychiatrist reviewing clinical notes at a sunlit hospital desk',
  },
  {
    id: 'exposure-wall',
    index: '02',
    kicker: 'The in-clinic exposure wall',
    title: 'Real-world triggers do not fit inside four clinic walls.',
    lead: 'Graded exposure is widely established in outpatient care for anxiety, phobias, and OCD, yet staging it in real life is logistically broken.',
    clinicalReality:
      'Clinicians cannot accompany every patient onto an elevated flyover, into a packed transit terminal, aboard a flight, or onto a public speaking stage, nor can they dial crowd noise down mid-session.',
    whyTraditionalStalls:
      'Imaginal exposure relies on vivid visualization under stress, which breaks down as soon as avoidance kicks in.',
    vrShift:
      'Multi-level VR Therapy brings controlled, repeatable triggers into a seated room with live intensity pacing and a one-tap calm reset.',
    statHighlight: '8 modules',
    statCaption: 'Multi-level VR environments controlled live',
    image: CHALLENGE_EXPOSURE_GAP_IMAGE,
    imageAlt:
      'Quiet clinic room window overlooking a bustling metropolitan highway and city skyline',
  },
  {
    id: 'engagement-dropoff',
    index: '03',
    kicker: 'Passive care & patient drop-off',
    title: 'When therapy feels abstract, patients stop returning.',
    lead: 'Mental health recovery depends on continuity, yet 30% to 50% of outpatient psychotherapy clients discontinue before completing a full course.',
    clinicalReality:
      'Between social stigma, emotional exhaustion, and repetitive verbal check-ins, many patients struggle to feel tangible momentum in the first few visits.',
    whyTraditionalStalls:
      'Early discontinuation interrupts skill consolidation, leaving families frustrated and symptoms recurring.',
    vrShift:
      'Active immersion makes progress tangible. International APA and NIH outpatient reviews report just 11.3% average attrition alongside strong patient acceptance.',
    statHighlight: '11.3%',
    statCaption: 'Average VR attrition (APA & NIH reviews)',
    image: CHALLENGE_PATIENT_ENGAGEMENT_IMAGE,
    imageAlt:
      'Young Indian adult seated calmly wearing a lightweight standalone VR headset inside a sunlit clinic',
  },
];

export interface ClinicalComparisonScenario {
  id: string;
  label: string;
  clinicalContext: string;
  traditionalWalls: string[];
  vrBreakthroughs: string[];
  evidenceAnchor: {
    metric: string;
    detail: string;
    source: string;
  };
}

export const CLINICAL_COMPARISON_SCENARIOS: ClinicalComparisonScenario[] = [
  {
    id: 'anxiety-phobias',
    label: 'Anxiety & Phobias',
    clinicalContext:
      'Patients avoiding public spaces, heights, presentations, or enclosed transit.',
    traditionalWalls: [
      'Real-world outings require travel time, unpredictable crowds, and safety risks.',
      'Pure imaginal exposure breaks down when anxious minds avoid vivid mental imagery.',
      'Difficult to repeat the exact same trigger level cleanly across consecutive visits.',
    ],
    vrBreakthroughs: [
      'Multi-level virtual rooms recreate social crowds, heights, lifts, and stages safely indoors.',
      'Clinicians adjust crowd density, acoustics, and lighting live to match patient tolerance.',
      'One-tap relaxation space return builds trust without ending the session prematurely.',
    ],
    evidenceAnchor: {
      metric: '68% average fear reduction',
      detail:
        'University of Oxford clinical trial in The Lancet Psychiatry reported marked symptom relief with clinician-led VR Therapy exposure.',
      source: 'University of Oxford · The Lancet Psychiatry',
    },
  },
  {
    id: 'depression-activation',
    label: 'Depression & Withdrawal',
    clinicalContext:
      'Low energy, cognitive fatigue, and high hesitation to re-engage with everyday routines.',
    traditionalWalls: [
      'High friction to complete behavioural homework alone between weekly appointments.',
      'Passive seated talk can feel repetitive when mood and concentration are depleted.',
      'High early dropout before patients feel meaningful emotional lift.',
    ],
    vrBreakthroughs: [
      'Sunlit restorative courtyards and low-pressure sensory tasks support gentle behavioural activation.',
      'Immersive visual anchors quiet external noise and sustain attention during clinical sessions.',
      'Session progress dashboard keeps patient and clinician aligned across follow-ups.',
    ],
    evidenceAnchor: {
      metric: '~30% acute distress drop',
      detail:
        'Stanford Medicine and VHIL research demonstrates measurable distress relief and stronger engagement in clinician-led VR Therapy behavioural activation.',
      source: 'Stanford Medicine & VHIL',
    },
  },
  {
    id: 'ocd-addiction',
    label: 'OCD (ERP) & Addiction (CET)',
    clinicalContext:
      'Supervised Exposure & Response Prevention (ERP) and Cue Exposure Therapy (CET) for alcohol or smoking craving rehearsal.',
    traditionalWalls: [
      'Domestic contamination, arrangement, and routine triggers are hard to stage consistently in an office.',
      'Real-world alcohol and smoking trigger settings carry high relapse risk during early sessions.',
      'Transitioning rapidly from heightened urge back to calm grounding can take most of a visit.',
    ],
    vrBreakthroughs: [
      'Clinician-gated everyday interiors introduce repeatable ERP cues only on explicit confirmation.',
      'Realistic CET alcohol and smoking cue rooms let patients practise craving control safely.',
      'Every visual and audio shift stays 100% under the clinician’s manual control.',
    ],
    evidenceAnchor: {
      metric: 'Sustained 3- & 6-month gains',
      detail:
        'Systematic clinical meta-analyses report durable symptom reductions for structured VRET, ERP, and CET protocols.',
      source: 'Johns Hopkins University & APA / NIH Reviews',
    },
  },
  {
    id: 'opd-throughput',
    label: 'Hospital OPD & Clinics',
    clinicalContext:
      'Integrating standalone VR sessions without renovating rooms or hiring IT teams.',
    traditionalWalls: [
      'Legacy VR systems required heavy computers, tangled cables, wall sensors, and dedicated rooms.',
      'Long device setup and hygiene turnaround disrupt tightly booked hospital OPD slots.',
      'Clinicians lack unified tracking of completed exposure levels across multi-clinician teams.',
    ],
    vrBreakthroughs: [
      'Standalone wireless headsets run inside existing consultation cabins with zero cables.',
      'Non-porous clinical face cushions sanitize in under 2 minutes between seated visits.',
      'One clinician console connects registration, live pacing, and visit-by-visit review.',
    ],
    evidenceAnchor: {
      metric: 'Zero-cable setup · Wipe-clean hygiene',
      detail:
        'Engineered for standalone use inside existing consultation cabins without external computers or wall sensors.',
      source: 'Standalone Clinical Architecture',
    },
  },
];

export const CHALLENGE_PARADIGM_SHIFTS = [
  {
    figure: '3.75×',
    title: 'Deeper session focus',
    detail: 'Blocks distractions far better than passive formats (PwC Global VR Study).',
  },
  {
    figure: '88.7%',
    title: 'Course completion',
    detail: 'Average completion reported in APA and NIH guided VR reviews.',
  },
  {
    figure: '100%',
    title: 'Clinician-controlled pacing',
    detail: 'Every scene, trigger level, and calm reset stays in your hands.',
  },
  {
    figure: '0 cables',
    title: 'Ready in regular rooms',
    detail: 'Standalone wireless kit with no external PCs or room wiring.',
  },
];
