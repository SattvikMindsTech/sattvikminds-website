export type SpecialtyFilterCategory =
  | 'all'
  | 'anxiety-mood'
  | 'exposure-erp'
  | 'recovery-focus'
  | 'calm';

export interface SpecialtyChecklistGroup {
  index: '01' | '02' | '03';
  title: string;
  items: string[];
}

export interface SpecialtyMethodPillar {
  index: string;
  title: string;
  description: string;
}

export interface SpecialtyProgressionStep {
  step: string;
  title: string;
  detail: string;
}

export interface SpecialtyOutcomeShift {
  from: string;
  to: string;
}

export interface SpecialtyFaqItem {
  question: string;
  answer: string;
}

export interface SpecialtyProfile {
  id: string;
  index: string;
  name: string;
  shortName: string;
  filterCategory: Exclude<SpecialtyFilterCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  cardSummary: string;
  cardSigns: [string, string, string];
  heroHeadline: string;
  heroSummary: string;
  heroThoughts: [string, string, string];
  overviewFacts: {
    prevalence: string;
    scope: string;
    careNote: string;
  };
  basicsEyebrow: string;
  basicsHeadline: string;
  statFigure: string;
  statLabel: string;
  basicsParagraphs: string[];
  oftenShowsUpAs: string[];
  signsHeadline: string;
  signsGroups: [
    SpecialtyChecklistGroup,
    SpecialtyChecklistGroup,
    SpecialtyChecklistGroup,
  ];
  approachHeadline: string;
  approachIntro: string;
  approachPillars: [
    SpecialtyMethodPillar,
    SpecialtyMethodPillar,
    SpecialtyMethodPillar,
    SpecialtyMethodPillar,
  ];
  progressionStrip: [
    SpecialtyProgressionStep,
    SpecialtyProgressionStep,
    SpecialtyProgressionStep,
    SpecialtyProgressionStep,
  ];
  changesHeadline: string;
  changesIntro: string;
  outcomeShifts: SpecialtyOutcomeShift[];
  faqs: SpecialtyFaqItem[];
  relatedIds: string[];
}

export const SPECIALTY_FILTER_OPTIONS: {
  id: SpecialtyFilterCategory;
  label: string;
}[] = [
  { id: 'all', label: 'All focus areas' },
  { id: 'anxiety-mood', label: 'Mood & Anxiety' },
  { id: 'exposure-erp', label: 'OCD & Phobias' },
  { id: 'recovery-focus', label: 'Recovery & Focus' },
  { id: 'calm', label: 'Rest & Regulation' },
];

export const ADDITIONAL_SUPPORT_TOPICS: string[] = [
  'Social anxiety',
  'Stage & presentation nerves',
  'Panic attacks',
  'Heights & acrophobia',
  'Flight & lift anxiety',
  'OCD contamination fears',
  'OCD symmetry & checking',
  'Workplace burnout',
  'Alcohol dependence urges',
  'Smoking cessation stress',
  'Sleep disturbance',
  'Low energy & withdrawal',
  'Sustained attention',
  'Caregiver fatigue',
  'Exam & performance tension',
];

export const SPECIALTY_PROFILES: SpecialtyProfile[] = [
  {
    id: 'anxiety',
    index: '01',
    name: 'Anxiety & Panic',
    shortName: 'Anxiety',
    filterCategory: 'anxiety-mood',
    categoryLabel: 'Mood & Anxiety',
    tagline: 'Understanding persistent worry, panic responses, and avoidance',
    cardSummary:
      'Racing "what if" loops, social dread, physical restlessness, and a nervous system stuck on high alert.',
    cardSigns: ['Overthinking', 'Social tension', 'Avoidance'],
    heroHeadline: 'When your mind keeps preparing for danger in ordinary moments.',
    heroSummary:
      'Everyone worries before big moments. Anxiety sets in when the body stays locked in alarm long after the moment passes. Read through how it works, common signs, and reach out if you would like to speak with our team.',
    heroThoughts: [
      'What if something goes wrong today?',
      'Everyone around me seems calm except me.',
      'I just want to leave before panic hits.',
    ],
    overviewFacts: {
      prevalence: '1 in 5 adults',
      scope: 'General, social & panic',
      careNote: 'Confidential team inquiry',
    },
    basicsEyebrow: 'First, the basics',
    basicsHeadline: 'What anxiety actually is.',
    statFigure: '1 in 5',
    statLabel:
      'adults experience an anxiety disorder in their lifetime. It is widespread, often misunderstood, and highly responsive to proper care.',
    basicsParagraphs: [
      'Anxiety is your body’s natural protection alarm turning up too loudly and too frequently. Instead of reacting only to genuine emergencies, the alarm fires before routine meetings, social gatherings, or everyday phone calls.',
      'For some people, anxiety arrives in sudden physical waves known as panic attacks. For others, it hums quietly in the background for months until sleep, concentration, and relationships feel worn thin.',
      'Living with anxiety is never a personal flaw or weakness. Understanding how worry, physical sensations, and avoidance reinforce each other is the essential first step toward calmer care.',
    ],
    oftenShowsUpAs: [
      'Generalised worry',
      'Panic attacks',
      'Social anxiety',
      'Health preoccupation',
      'Anticipatory dread',
    ],
    signsHeadline: 'Signs anxiety may be weighing on daily life.',
    signsGroups: [
      {
        index: '01',
        title: 'In your mind',
        items: [
          'Constant "what if" thoughts before ordinary plans',
          'Expecting the worst outcome automatically',
          'Replaying minor conversations for hours',
          'Difficulty keeping attention steady on work',
        ],
      },
      {
        index: '02',
        title: 'In your body',
        items: [
          'Tight chest, fast pulse, or shallow breathing',
          'Stomach knots or nausea under pressure',
          'Muscle tension across jaw and shoulders',
          'Difficulty falling or staying asleep',
        ],
      },
      {
        index: '03',
        title: 'In your day',
        items: [
          'Cancelling social or work plans last minute',
          'Needing frequent reassurance before decisions',
          'Over-preparing excessively for routine tasks',
          'Avoiding crowded spaces, stages, or travel',
        ],
      },
    ],
    approachHeadline: 'Recognised principles of anxiety care.',
    approachIntro:
      'Qualified clinicians combine proven psychological methods tailored to each person’s pace rather than relying on one-size-fits-all advice.',
    approachPillars: [
      {
        index: '01',
        title: 'CBT thought awareness',
        description:
          'Recognise catastrophic thought loops early using CBT and test them gently against realistic evidence.',
      },
      {
        index: '02',
        title: 'Gradual VRET engagement',
        description:
          'Step back slowly toward avoided places or conversations through graded VRET instead of letting fear shrink your routine.',
      },
      {
        index: '03',
        title: 'Tolerance building',
        description:
          'Practise allowing temporary discomfort to rise and fall without immediately fleeing or seeking reassurance.',
      },
      {
        index: '04',
        title: 'Nervous-system regulation',
        description:
          'Learn slow breathing and physical grounding habits that signal safety during heightened moments.',
      },
    ],
    progressionStrip: [
      {
        step: 'Phase 1',
        title: 'Map personal triggers',
        detail: 'Understand specific situations, thoughts, and body cues that spark worry.',
      },
      {
        step: 'Phase 2',
        title: 'Build steady grounding',
        detail: 'Establish practical regulation skills before approaching tough moments.',
      },
      {
        step: 'Phase 3',
        title: 'Practise gradual steps',
        detail: 'Face manageable challenges under professional support and gentle pacing.',
      },
      {
        step: 'Phase 4',
        title: 'Sustain everyday calm',
        detail: 'Carry steadier confidence back into family, travel, and career routines.',
      },
    ],
    changesHeadline: 'From stuck on high alert to moving through life more steadily.',
    changesIntro:
      'Every individual’s timeline differs, yet sustained clinical support consistently opens up everyday breathing room.',
    outcomeShifts: [
      {
        from: 'Lying awake replaying tomorrow’s obligations',
        to: 'Settling to rest without endless mental rehearsals',
      },
      {
        from: 'Turning down invitations or work opportunities out of fear',
        to: 'Saying yes and staying present long enough to enjoy it',
      },
      {
        from: 'Searching every physical sensation for signs of danger',
        to: 'Recognising temporary adrenaline surges without panic',
      },
      {
        from: 'Spending hours double-checking simple messages or tasks',
        to: 'Deciding, sending, and moving forward with greater ease',
      },
    ],
    faqs: [
      {
        question: 'How do I know if worry has crossed into clinical anxiety?',
        answer:
          'If worry feels hard to control, lasts for weeks, disrupts sleep or work, or pushes you to avoid normal places, speaking with a qualified clinician is worthwhile.',
      },
      {
        question: 'Can anxiety improve without harsh sudden challenges?',
        answer:
          'Yes. Evidence-based care works gradually and collaboratively at a pace agreed with a mental health professional.',
      },
      {
        question: 'How can we learn how SattvikMinds supports anxiety care?',
        answer:
          'We share full details about our clinical approach directly in private conversations. Submit your inquiry on our Contact page and our team will connect with you.',
      },
    ],
    relatedIds: ['phobias', 'stress', 'ocd', 'depression'],
  },
  {
    id: 'ocd',
    index: '02',
    name: 'OCD (Obsessive-Compulsive Disorder)',
    shortName: 'OCD',
    filterCategory: 'exposure-erp',
    categoryLabel: 'OCD & Phobias',
    tagline: 'Understanding intrusive doubts, checking, contamination & symmetry loops',
    cardSummary:
      'Distressing intrusive thoughts paired with exhausting washing, checking, or ordering rituals done for brief relief.',
    cardSigns: ['Intrusive thoughts', 'Checking & washing', 'Symmetry urges'],
    heroHeadline: 'When unwanted doubts and rituals quietly take over the clock.',
    heroSummary:
      'Obsessive-Compulsive Disorder traps people in exhausting cycles of fear and checking. Understanding how the loop works helps explain why proper clinical care makes such a meaningful difference.',
    heroThoughts: [
      'What if I missed locking the door?',
      'That feels slightly wrong and needs fixing.',
      'Why does this disturbing thought keep coming back?',
    ],
    overviewFacts: {
      prevalence: '1 in 40 people',
      scope: 'Checking, dirt & symmetry',
      careNote: 'Confidential team inquiry',
    },
    basicsEyebrow: 'First, the basics',
    basicsHeadline: 'What OCD actually is.',
    statFigure: '1 in 40',
    statLabel:
      'adults live with OCD. Often misunderstood as mere neatness, it is actually a distressing condition that responds well to structured care.',
    basicsParagraphs: [
      'OCD is driven by two linked parts: obsessions (unwanted, repetitive thoughts, images, or doubts that cause distress) and compulsions (mental or physical rituals performed repeatedly to lower that discomfort).',
      'Common forms include severe fears around dirt and contamination, intense discomfort unless items sit symmetrically, repetitive lock/stove checking, or endless mental reassurance seeking.',
      'Having frightening or unwanted thoughts does not mean someone desires them. OCD consistently targets the very values and people a person cares about most.',
    ],
    oftenShowsUpAs: [
      'Contamination fears',
      'Symmetry & ordering',
      'Repeated checking',
      'Intrusive thoughts',
      'Mental reviewing',
    ],
    signsHeadline: 'Signs an OCD pattern may be taking hold.',
    signsGroups: [
      {
        index: '01',
        title: 'In your mind',
        items: [
          'Unwanted intrusive thoughts that feel alarming',
          'Strong urge for certainty or "just-right" alignment',
          'Mental reviewing of conversations or events',
          'Fear of accidentally causing harm through carelessness',
        ],
      },
      {
        index: '02',
        title: 'In your body',
        items: [
          'Rising dread until a ritual is completed',
          'Physical restlessness near uneven or smudged objects',
          'Tightness or tension when trying to delay washing',
          'Deep mental and physical exhaustion daily',
        ],
      },
      {
        index: '03',
        title: 'In your day',
        items: [
          'Long handwashing, cleaning, or wiping routines',
          'Re-aligning items repeatedly until distress drops',
          'Checking locks, taps, and switches multiple times',
          'Asking loved ones repeatedly for reassurance',
        ],
      },
    ],
    approachHeadline: 'Recognised principles of OCD recovery.',
    approachIntro:
      'Effective care gently weakens the connection between intrusive distress and compulsive rituals under qualified guidance.',
    approachPillars: [
      {
        index: '01',
        title: 'Exposure & Response Prevention',
        description:
          'Recognised clinical method helping individuals tolerate uncertainty without performing rituals.',
      },
      {
        index: '02',
        title: 'Breaking the relief cycle',
        description:
          'Understand how short-term ritual relief accidentally teaches the brain to fire louder next time.',
      },
      {
        index: '03',
        title: 'Acceptance of thoughts',
        description:
          'Learn to let passing intrusive thoughts come and go without arguing with them or obeying urges.',
      },
      {
        index: '04',
        title: 'Family guidance',
        description:
          'Support loved ones to show warmth without accidentally feeding endless reassurance loops.',
      },
    ],
    progressionStrip: [
      {
        step: 'Phase 1',
        title: 'Identify triggers clearly',
        detail: 'Separate unwanted doubts from personal intent and map key rituals.',
      },
      {
        step: 'Phase 2',
        title: 'Build urge tolerance',
        detail: 'Practise delaying small compulsions with calm breathing and grounding.',
      },
      {
        step: 'Phase 3',
        title: 'Step through hierarchies',
        detail: 'Tackle avoided triggers progressively from mild to firmer uncertainty.',
      },
      {
        step: 'Phase 4',
        title: 'Reclaim lost hours',
        detail: 'Protect daily routines around family, study, and peace of mind.',
      },
    ],
    changesHeadline: 'From hours lost to rituals to trusting yourself again.',
    changesIntro:
      'With patient work, urges become quieter background noise rather than commands you must obey.',
    outcomeShifts: [
      {
        from: 'Checking switches and doors five or ten times before leaving',
        to: 'Locking up once and stepping out on schedule',
      },
      {
        from: 'Exhausting washing or wiping cycles around daily objects',
        to: 'Normal hygiene routines without hours of dread',
      },
      {
        from: 'Asking family repeatedly if everything is safe or clean',
        to: 'Carrying reasonable uncertainty calmly on your own',
      },
      {
        from: 'Feeling controlled by every passing intrusive doubt',
        to: 'Letting thoughts pass while living by your real values',
      },
    ],
    faqs: [
      {
        question: 'Is OCD simply a personality quirk for cleanliness or order?',
        answer:
          'No. OCD causes genuine distress and steals time through unwanted thoughts and rituals people wish they did not have to perform.',
      },
      {
        question: 'Why does standard reassurance stop working after five minutes?',
        answer:
          'Reassurance lowers anxiety momentarily, which reinforces the brain’s expectation of certainty and restarts the loop shortly after.',
      },
      {
        question: 'Interested in how SattvikMinds supports OCD care?',
        answer:
          'Share your details on our Contact page and our clinical team will connect with you privately to walk through our work.',
      },
    ],
    relatedIds: ['anxiety', 'phobias', 'depression', 'stress'],
  },
  {
    id: 'phobias',
    index: '03',
    name: 'Specific Phobias (Heights, Lifts & Flight)',
    shortName: 'Phobias',
    filterCategory: 'exposure-erp',
    categoryLabel: 'OCD & Phobias',
    tagline: 'Understanding intense fear of heights, enclosed spaces, and flying',
    cardSummary:
      'Sudden panic around balconies, elevators, narrow corridors, or flights that restricts everyday freedom.',
    cardSigns: ['Height fear', 'Closed lift dread', 'Flight anxiety'],
    heroHeadline: 'When specific heights, lifts, or flights shrink where you can go.',
    heroSummary:
      'A specific phobia triggers an overwhelming fear response even when you logically know a space is safe. Learning how phobia avoidance works explains why step-by-step care can unlock freedom again.',
    heroThoughts: [
      'What if the elevator stops between floors?',
      'My legs go weak just looking over a balcony.',
      'I cannot board a flight without spiralling.',
    ],
    overviewFacts: {
      prevalence: 'Common lifelong fear',
      scope: 'Heights, lifts & flights',
      careNote: 'Confidential team inquiry',
    },
    basicsEyebrow: 'First, the basics',
    basicsHeadline: 'What specific phobias actually are.',
    statFigure: '1 in 10',
    statLabel:
      'people experience a specific phobia strong enough to cause avoidance of work travel, high buildings, or medical settings.',
    basicsParagraphs: [
      'Unlike broad daily worry, a specific phobia attaches intensely to a defined object or situation, most commonly heights (acrophobia), tight enclosed spaces like lifts (claustrophobia), or air travel (aviophobia).',
      'Because turning away or taking the stairs stops the fear instantly, the nervous system stays convinced that the lift or balcony itself caused the danger.',
      'Over years, this quiet avoidance begins dictating office jobs, family travel, hospital visits, and social gatherings.',
    ],
    oftenShowsUpAs: [
      'Acrophobia (Heights)',
      'Claustrophobia (Lifts)',
      'Aviophobia (Flying)',
      'Glass bridges & terraces',
      'Tunnel & corridor unease',
    ],
    signsHeadline: 'Signs a specific fear is narrowing your choices.',
    signsGroups: [
      {
        index: '01',
        title: 'In your mind',
        items: [
          'Instant worst-case images near ledges or doors',
          'Checking nearest exits immediately upon arrival',
          'Dreading scheduled flights or high meetings weeks ahead',
          'Feeling frustrated because logically you know it is safe',
        ],
      },
      {
        index: '02',
        title: 'In your body',
        items: [
          'Dizziness or wobbly knees near glass railings',
          'Sweaty palms and racing pulse inside closed lifts',
          'Shortness of breath at boarding gates or takeoffs',
          'Stiff physical bracing until you reach ground level',
        ],
      },
      {
        index: '03',
        title: 'In your day',
        items: [
          'Climbing six or eight flights of stairs to skip lifts',
          'Turning down promotions or travel opportunities',
          'Avoiding high-floor homes, hotels, or viewpoints',
          'Taking long road journeys solely to avoid flying',
        ],
      },
    ],
    approachHeadline: 'VRET & CBT principles in phobia care.',
    approachIntro:
      'Specific phobias respond among the best of all anxiety conditions when approached systematically through graded VRET and CBT.',
    approachPillars: [
      {
        index: '01',
        title: 'Graded fear ladders',
        description:
          'Break overwhelming situations into small, sequential steps rather than facing everything at once.',
      },
      {
        index: '02',
        title: 'Calm response pairing',
        description:
          'Maintain steady breath and body relaxation long enough for natural habituation to occur.',
      },
      {
        index: '03',
        title: 'Checking catastrophic myths',
        description:
          'Examine exaggerated predictions about losing balance or running out of air inside safe structures.',
      },
      {
        index: '04',
        title: 'Steady repetition',
        description:
          'Repeat comfortable steps until the brain learns the situation requires zero emergency response.',
      },
    ],
    progressionStrip: [
      {
        step: 'Phase 1',
        title: 'Understand fear triggers',
        detail: 'Pinpoint exact height, enclosure, or travel elements sparking panic.',
      },
      {
        step: 'Phase 2',
        title: 'Establish calm anchoring',
        detail: 'Build steady balance and slow exhale habits before small exposures.',
      },
      {
        step: 'Phase 3',
        title: 'Climb steps gradually',
        detail: 'Work systematically through low, moderate, and higher discomfort points.',
      },
      {
        step: 'Phase 4',
        title: 'Expand real mobility',
        detail: 'Carry comfort into everyday lifts, high floors, and air travel.',
      },
    ],
    changesHeadline: 'From planning life around avoidance to moving freely.',
    changesIntro:
      'Steady progress replaces sudden panic surges with predictable, manageable confidence.',
    outcomeShifts: [
      {
        from: 'Walking multiple floors up stairs to dodge a lift',
        to: 'Taking elevators routinely without dread',
      },
      {
        from: 'Declining work travel or family visits due to flights',
        to: 'Boarding and travelling steadily',
      },
      {
        from: 'Freezing near open balconies or high corridors',
        to: 'Moving calmly past open views and railings',
      },
      {
        from: 'Feeling embarrassed by sudden panic reactions',
        to: 'Understanding fear signals and settling them smoothly',
      },
    ],
    faqs: [
      {
        question: 'Why do phobias persist even when I know a lift or plane is safe?',
        answer:
          'Avoidance stops fear rapidly in the short term, which prevents the brain’s emotional alarm from updating its safety learning.',
      },
      {
        question: 'Are specific phobias genuinely treatable in adults?',
        answer:
          'Yes. Even decades-long fears of heights, enclosed lifts, or flying show strong recovery rates with graded exposure work.',
      },
      {
        question: 'How can I learn how SattvikMinds supports phobia care?',
        answer:
          'Reach out through our Contact page and our team will connect directly to discuss your clinic or personal inquiry.',
      },
    ],
    relatedIds: ['anxiety', 'ocd', 'stress', 'relaxation'],
  },
  {
    id: 'depression',
    index: '04',
    name: 'Depression & Low Mood',
    shortName: 'Depression',
    filterCategory: 'anxiety-mood',
    categoryLabel: 'Mood & Anxiety',
    tagline: 'Understanding persistent low mood, numbness, and loss of momentum',
    cardSummary:
      'Persistent emotional heaviness, fatigue, and withdrawal where even basic routines feel distant.',
    cardSigns: ['Persistent low mood', 'Drain on energy', 'Pulling away'],
    heroHeadline: 'When everyday life starts feeling heavy, flat, and far away.',
    heroSummary:
      'Depression drains colour, energy, and drive from the activities people normally enjoy. Learning its true patterns helps remove misplaced self-blame and opens the path to steady support.',
    heroThoughts: [
      'Why cannot I just shake this off?',
      'Everyone else handles simple things easily.',
      'Even replying to messages feels exhausting.',
    ],
    overviewFacts: {
      prevalence: '1 in 6 people',
      scope: 'Mood, energy & drive',
      careNote: 'Confidential team inquiry',
    },
    basicsEyebrow: 'First, the basics',
    basicsHeadline: 'What depression actually is.',
    statFigure: '1 in 6',
    statLabel:
      'people experience a depressive episode at some point in life. It is a genuine health condition, not laziness or weakness.',
    basicsParagraphs: [
      'Depression goes far beyond ordinary grief or having a tough week. It affects sleep, appetite, concentration, motivation, and how vividly the world feels rewarding.',
      'People often expect depression to look solely like sadness, yet frequently it shows up as numbness, irritability, chronic tiredness, and quietly pulling away from friends.',
      'Reaching out feels hardest precisely when energy is lowest, which is why gentle, non-judgemental understanding from family and clinicians matters deeply.',
    ],
    oftenShowsUpAs: [
      'Persistent sadness',
      'Emotional numbness',
      'Low morning energy',
      'Social withdrawal',
      'Harsh self-criticism',
    ],
    signsHeadline: 'Signs persistent low mood may need care.',
    signsGroups: [
      {
        index: '01',
        title: 'In your mind',
        items: [
          'Unrelenting harsh self-criticism or guilt',
          'Feeling empty, flat, or indifferent to things once loved',
          'Slow decision-making even over small choices',
          'Persistent sense that effort will not matter',
        ],
      },
      {
        index: '02',
        title: 'In your body',
        items: [
          'Waking tired regardless of sleep length',
          'Sleeping far more or far less than usual',
          'Noticeable shifts in appetite or weight',
          'Heavy physical sluggishness throughout the day',
        ],
      },
      {
        index: '03',
        title: 'In your day',
        items: [
          'Leaving phone messages unanswered for days',
          'Stepping back from hobbies and exercise',
          'Falling behind at study or workplace tasks',
          'Struggling just to initiate morning routines',
        ],
      },
    ],
    approachHeadline: 'Recognised principles of depression recovery.',
    approachIntro:
      'Compassionate clinical care blends realistic momentum with medical or psychological therapy tailored to daily capacity.',
    approachPillars: [
      {
        index: '01',
        title: 'Behavioural activation',
        description:
          'Rebuild gentle, meaningful engagement step by step rather than waiting endlessly for motivation first.',
      },
      {
        index: '02',
        title: 'Reframing harsh self-talk',
        description:
          'Recognise depressed thinking biases and build kinder, fairer everyday self-appraisal.',
      },
      {
        index: '03',
        title: 'Daily rhythm stabilisation',
        description:
          'Restore light exposure, sleep consistency, movement, and gentle social connection gradually.',
      },
      {
        index: '04',
        title: 'Qualified medical collaboration',
        description:
          'Integrate psychotherapy and psychiatric assessment thoughtfully whenever indicated.',
      },
    ],
    progressionStrip: [
      {
        step: 'Phase 1',
        title: 'Lower self-blame',
        detail: 'Name low mood clearly as a treatable health state, not a flaw.',
      },
      {
        step: 'Phase 2',
        title: 'Gentle baseline routine',
        detail: 'Anchor small predictable anchors for mornings, light, and rest.',
      },
      {
        step: 'Phase 3',
        title: 'Reintroduce small joys',
        detail: 'Test tiny low-pressure activities to rebuild emotional responsiveness.',
      },
      {
        step: 'Phase 4',
        title: 'Sustain supportive ties',
        detail: 'Protect ongoing check-ins and balanced pace against relapse.',
      },
    ],
    changesHeadline: 'From feeling frozen in heaviness to noticing small sparks return.',
    changesIntro:
      'Recovery unfolds in modest, meaningful steps that gradually lift weight from daily living.',
    outcomeShifts: [
      {
        from: 'Spending mornings stuck in bed overwhelmed by the day',
        to: 'Rising with one clear, manageable step planned',
      },
      {
        from: 'Dodging friends and family messages out of exhaustion',
        to: 'Reconnecting gently without pressure to perform',
      },
      {
        from: 'Feeling flat or numb through routine weeks',
        to: 'Noticing real moments of interest and warmth returning',
      },
      {
        from: 'Calling yourself broken or lazy every evening',
        to: 'Treating recovery calmly with realistic patience',
      },
    ],
    faqs: [
      {
        question: 'How is clinical depression different from passing sadness?',
        answer:
          'Ordinary low moods fade as circumstances shift. Clinical depression lingers for two weeks or longer and noticeably disrupts sleep, drive, and functioning.',
      },
      {
        question: 'What if someone feels too drained even to start care?',
        answer:
          'Good clinicians adapt directly to low energy levels and begin with small, unhurried conversations rather than heavy demands.',
      },
      {
        question: 'How can I inquire about SattvikMinds’ work in this area?',
        answer:
          'Reach out via our Contact page with your questions, and our team will respond directly. For urgent distress, call Tele-MANAS at 14416 anytime.',
      },
    ],
    relatedIds: ['anxiety', 'stress', 'relaxation', 'adhd'],
  },
  {
    id: 'stress',
    index: '05',
    name: 'Stress, Burnout & Tension',
    shortName: 'Stress & Tension',
    filterCategory: 'anxiety-mood',
    categoryLabel: 'Mood & Anxiety',
    tagline: 'Understanding chronic overload, workplace exhaustion, and body tension',
    cardSummary:
      'Sustained pressure where rest stops feeling restorative and irritability or brain fog take over.',
    cardSigns: ['Chronic overload', 'Shallow breathing', 'Evening fatigue'],
    heroHeadline: 'When sustained demand runs ahead of recovery.',
    heroSummary:
      'Modern work and caregiving rarely leave space to decompress properly. When high output goes unchecked for months, chronic tension settles quietly into focus, mood, and physical health.',
    heroThoughts: [
      'Just let me get through this week first.',
      'My shoulders never feel relaxed anymore.',
      'Even on weekends my mind cannot switch off.',
    ],
    overviewFacts: {
      prevalence: '3 in 5 workers',
      scope: 'Burnout & chronic tension',
      careNote: 'Confidential team inquiry',
    },
    basicsEyebrow: 'First, the basics',
    basicsHeadline: 'What chronic stress and burnout actually look like.',
    statFigure: '3 in 5',
    statLabel:
      'working adults report ongoing stress or burnout signs, driven by constant alerts and insufficient genuine recovery.',
    basicsParagraphs: [
      'Short deadlines activate useful focus. Chronic stress sets in when work overload, caregiving demands, or constant digital interruption leave zero window for the nervous system to return to baseline.',
      'Burnout rarely hits overnight. It builds quietly until emotional detachment, brain fog, morning exhaustion, and short patience start feeling normal.',
      'True stress recovery is not indulgence: it is restoring the basic physiological balance required for clear decisions and sustained health.',
    ],
    oftenShowsUpAs: [
      'Workplace burnout',
      'Tension headaches',
      'Caregiver fatigue',
      'Evening restlessness',
      'Perfectionism pressure',
    ],
    signsHeadline: 'Signs stress has outpaced your recovery window.',
    signsGroups: [
      {
        index: '01',
        title: 'In your mind',
        items: [
          'Mental fog and slower recall during conversations',
          'Growing cynicism or detachment from work you valued',
          'Inability to stop rehearsing task lists late at night',
          'Feeling ineffective despite working longer hours',
        ],
      },
      {
        index: '02',
        title: 'In your body',
        items: [
          'Persistent neck stiffness, jaw clenching, or headaches',
          'Wired-but-tired restlessness at bedtime',
          'Shallow chest breathing throughout work hours',
          'Lowered immunity or frequent stomach discomfort',
        ],
      },
      {
        index: '03',
        title: 'In your day',
        items: [
          'Eating meals quickly beside open screens',
          'Snapping at family members after long shifts',
          'Working or checking messages late into weekends',
          'Dropping exercise, rest, or enjoyable hobbies first',
        ],
      },
    ],
    approachHeadline: 'Recognised principles of stress recovery.',
    approachIntro:
      'Sustainable relief restores nervous-system downtime alongside practical personal boundaries.',
    approachPillars: [
      {
        index: '01',
        title: 'Completing the stress cycle',
        description:
          'Give the body deliberate cues of stillness through paced breathing, movement, and quiet visual rest.',
      },
      {
        index: '02',
        title: 'Boundary awareness',
        description:
          'Identify commitments draining energy without clear value and protect realistic downtime.',
      },
      {
        index: '03',
        title: 'Restorative transitions',
        description:
          'Build deliberate transition breaks between intense shifts and personal family hours.',
      },
      {
        index: '04',
        title: 'Early warning checks',
        description:
          'Spot tension in shoulders, sleep, or impatience early before exhaustion sets in.',
      },
    ],
    progressionStrip: [
      {
        step: 'Phase 1',
        title: 'Notice overload signals',
        detail: 'Recognise physical and mental tension habits often normalised daily.',
      },
      {
        step: 'Phase 2',
        title: 'Interrupt digital noise',
        detail: 'Carve small distraction-free recovery blocks that genuinely calm arousal.',
      },
      {
        step: 'Phase 3',
        title: 'Reset work boundaries',
        detail: 'Separate essential responsibilities from chronic over-extension.',
      },
      {
        step: 'Phase 4',
        title: 'Protect lasting energy',
        detail: 'Keep sustainable weekly rhythm across careers and personal life.',
      },
    ],
    changesHeadline: 'From running on empty to protecting real recovery.',
    changesIntro:
      'Consistent down-regulation restores both sharper daytime clarity and calmer evenings.',
    outcomeShifts: [
      {
        from: 'Dreading Monday mornings already by Sunday afternoon',
        to: 'Starting workweeks with clearer energy and steadier mood',
      },
      {
        from: 'Scrolling or answering emails past midnight out of habit',
        to: 'Disconnecting cleanly and sleeping more soundly',
      },
      {
        from: 'Saying yes automatically until resentment builds',
        to: 'Setting realistic limits calmly without guilt',
      },
      {
        from: 'Spending weekends solely catching up from exhaustion',
        to: 'Having genuine energy left for life outside work',
      },
    ],
    faqs: [
      {
        question: 'Can burnout turn into deeper anxiety or low mood if ignored?',
        answer:
          'Yes. Prolonged unrecovered stress gradually erodes emotional resilience, sleep quality, and mood stability over time.',
      },
      {
        question: 'Do people need weeks off work to begin recovering from tension?',
        answer:
          'Not always. Consistent daily down-regulation habits and firmer boundaries create measurable relief even within active schedules.',
      },
      {
        question: 'How do workplaces or clinics connect with SattvikMinds?',
        answer:
          'Submit a short note on our Contact page and our team will share details privately on how we support stress and workplace wellbeing.',
      },
    ],
    relatedIds: ['relaxation', 'anxiety', 'depression', 'adhd'],
  },
  {
    id: 'substance-abuse',
    index: '06',
    name: 'Addiction Support (Alcohol & Smoking)',
    shortName: 'Addiction Support',
    filterCategory: 'recovery-focus',
    categoryLabel: 'Recovery & Focus',
    tagline: 'Understanding craving triggers, habit loops, and relapse prevention',
    cardSummary:
      'Strong urge spikes around social evenings, stress breaks, and familiar cues challenging recovery.',
    cardSigns: ['Craving spikes', 'Social trigger cues', 'Habit relapse risk'],
    heroHeadline: 'Understanding why cravings strike hardest in familiar places.',
    heroSummary:
      'Stopping alcohol or smoking involves far more than willpower alone. Environmental cues, social pressure, and stress habits wire strong urges that call for thoughtful, structured recovery support.',
    heroThoughts: [
      'Just one cigarette will settle my nerves.',
      'How do I turn down friends without awkwardness?',
      'The craving arrives before I even notice.',
    ],
    overviewFacts: {
      prevalence: 'Cue-driven urges',
      scope: 'Alcohol & smoking support',
      careNote: 'Confidential team inquiry',
    },
    basicsEyebrow: 'First, the basics',
    basicsHeadline: 'Why craving cues challenge early recovery.',
    statFigure: 'Cue loops',
    statLabel:
      'everyday places, evenings, and stress breaks trigger strong automatic urges long after physical withdrawal eases.',
    basicsParagraphs: [
      'Substance dependence rewires attention and reward circuits around specific times of day, social company, or uncomfortable emotions.',
      'Even after someone clears physical withdrawal safely under medical care, walking past familiar social lounges or tense work breaks can ignite sudden craving spikes.',
      'Recognising these trigger loops without shame allows clinicians and individuals to prepare steady, practical coping responses in advance.',
    ],
    oftenShowsUpAs: [
      'Alcohol craving triggers',
      'Smoking break impulses',
      'Social peer pressure',
      'Stress-relief habit loops',
      'Post-detox vulnerability',
    ],
    signsHeadline: 'Signs habit urges are overpowering intentions.',
    signsGroups: [
      {
        index: '01',
        title: 'In your mind',
        items: [
          'Sudden bargaining thoughts ("just once will not matter")',
          'Remembering only brief relief while forgetting consequences',
          'Worrying about awkwardness in social settings',
          'Feeling confident until evening or weekend routines arrive',
        ],
      },
      {
        index: '02',
        title: 'In your body',
        items: [
          'Sharp restlessness around smoking breaks or evening hours',
          'Physical agitation when refusing familiar habits',
          'Tension headaches or irritability during cravings',
          'Automatic hand-to-mouth or reaching impulses',
        ],
      },
      {
        index: '03',
        title: 'In your day',
        items: [
          'Struggling with unstructured downtime after work',
          'Avoiding recovery check-ins after a minor setback',
          'Relying on alcohol or tobacco whenever conflict arises',
          'Feeling stuck repeating quit-and-restart cycles',
        ],
      },
    ],
    approachHeadline: 'CET & CBT principles in craving management.',
    approachIntro:
      'Lasting recovery pairs medical oversight with Cue Exposure Therapy (CET) and CBT readiness for high-risk moments.',
    approachPillars: [
      {
        index: '01',
        title: 'Trigger mapping',
        description:
          'Identify emotional states, social settings, and daily hours most likely to spark intense cravings.',
      },
      {
        index: '02',
        title: 'Urge surfing',
        description:
          'Learn to observe cravings like temporary waves that crest and fall naturally within minutes if not fed.',
      },
      {
        index: '03',
        title: 'Confident refusal skills',
        description:
          'Prepare natural, firm responses ahead of social gatherings so boundaries hold smoothly.',
      },
      {
        index: '04',
        title: 'Grounding alternatives',
        description:
          'Replace automatic substance stress relief with reliable nervous-system down-regulation habits.',
      },
    ],
    progressionStrip: [
      {
        step: 'Phase 1',
        title: 'Recognise personal cues',
        detail: 'Pinpoint exact social and stress triggers behind habitual urges.',
      },
      {
        step: 'Phase 2',
        title: 'Notice early body signs',
        detail: 'Catch agitation early before automatic habits take over.',
      },
      {
        step: 'Phase 3',
        title: 'Ride out urge peaks',
        detail: 'Practise calm grounding and clear social refusal responses.',
      },
      {
        step: 'Phase 4',
        title: 'Protect steady recovery',
        detail: 'Maintain ongoing clinical or rehab follow-up support.',
      },
    ],
    changesHeadline: 'From automatic habit loops to steadier self-control.',
    changesIntro:
      'Structured support turns sudden craving vulnerability into manageable moments you know how to navigate.',
    outcomeShifts: [
      {
        from: 'Giving in within minutes of a stressful work break',
        to: 'Stepping back, breathing steadily, and letting the urge pass',
      },
      {
        from: 'Feeling cornered when peers offer drinks',
        to: 'Saying no calmly with practiced ease',
      },
      {
        from: 'Believing cravings stay unbearable unless satisfied',
        to: 'Trusting that urge intensity fades within minutes',
      },
      {
        from: 'Hiding setbacks out of guilt or shame',
        to: 'Staying connected with supportive clinical guidance',
      },
    ],
    faqs: [
      {
        question: 'Why do cravings return strongly even weeks after quitting?',
        answer:
          'Conditioned brain associations tied to familiar places, friends, or evenings often remain active until new coping experiences replace them.',
      },
      {
        question: 'Does a brief slip mean recovery has failed completely?',
        answer:
          'No. Recovery is rarely linear; clinicians treat setbacks as important signals about unmet triggers rather than failure.',
      },
      {
        question: 'How can rehabilitation teams or individuals contact SattvikMinds?',
        answer:
          'Use our Contact page to request a confidential conversation about how SattvikMinds supports recovery work.',
      },
    ],
    relatedIds: ['stress', 'anxiety', 'relaxation', 'depression'],
  },
  {
    id: 'adhd',
    index: '07',
    name: 'ADHD & Attention Regulation',
    shortName: 'ADHD',
    filterCategory: 'recovery-focus',
    categoryLabel: 'Recovery & Focus',
    tagline: 'Understanding focus drift, distractibility, and executive overwhelm',
    cardSummary:
      'Scattered attention, unfinished tasks, and mental overload in busy study or office environments.',
    cardSigns: ['Focus drift', 'Background overload', 'Task overwhelm'],
    heroHeadline: 'When your brain holds ten tabs open and none feel easy to finish.',
    heroSummary:
      'Attention-Deficit/Hyperactivity Disorder is not a lack of effort or intelligence. Understanding how executive attention works replaces daily self-criticism with practical systems.',
    heroThoughts: [
      'Why did I lose focus two minutes into reading?',
      'Every hallway sound pulls my attention away.',
      'I started five tasks and finished none.',
    ],
    overviewFacts: {
      prevalence: '1 in 25 adults',
      scope: 'Focus & executive pacing',
      careNote: 'Confidential team inquiry',
    },
    basicsEyebrow: 'First, the basics',
    basicsHeadline: 'What ADHD actually is.',
    statFigure: '1 in 25',
    statLabel:
      'adults live with ADHD, alongside countless students whose focus struggles are often mistaken for carelessness.',
    basicsParagraphs: [
      'ADHD affects how the brain filters competing sights and sounds, initiates routine tasks, tracks time ("time blindness"), and regulates shifting impulses.',
      'In quiet isolation, someone might feel focused enough, yet the moment real workplace movement, background chatter, or multi-step deadlines appear, attention fragments quickly.',
      'People with ADHD are frequently inventive and energetic; they thrive when environments and clinical support match how their minds actually work.',
    ],
    oftenShowsUpAs: [
      'Sustained attention drift',
      'Sensory distractibility',
      'Time estimation trouble',
      'Mental restlessness',
      'Task initiation freeze',
    ],
    signsHeadline: 'Signs attention challenges may reflect ADHD.',
    signsGroups: [
      {
        index: '01',
        title: 'In your mind',
        items: [
          'Losing track mid-conversation or mid-page',
          'Generating rapid ideas while struggling to finish one',
          'Harsh internal guilt over small forgotten details',
          'Mental shutdown when instructions feel multi-step',
        ],
      },
      {
        index: '02',
        title: 'In your body',
        items: [
          'Restless fidgeting or urge to pace during focus',
          'Sudden fatigue after pushing through dull work',
          'Racing thoughts making bedtime settling slow',
          'Heightened sensitivity to nearby noise or motion',
        ],
      },
      {
        index: '03',
        title: 'In your day',
        items: [
          'Leaving projects half-finished across desks',
          'Consistently underestimating how long tasks take',
          'Starting urgent work only at deadline spikes',
          'Misplacing keys, notes, or daily essentials often',
        ],
      },
    ],
    approachHeadline: 'CBT & attention training in ADHD support.',
    approachIntro:
      'Practical care pairs medical evaluation with CBT focus pacing, graded distractor control, and friction-reducing habits.',
    approachPillars: [
      {
        index: '01',
        title: 'Distraction awareness',
        description:
          'Recognise which sensory interruptions derail focus quickest and practise calm re-anchoring.',
      },
      {
        index: '02',
        title: 'Chunked focus pacing',
        description:
          'Replace exhausting marathon work plans with brief, achievable sprints and clean transitions.',
      },
      {
        index: '03',
        title: 'Externalised structure',
        description:
          'Use visible steps and clutter-free zones rather than relying purely on strained memory.',
      },
      {
        index: '04',
        title: 'Shame reduction',
        description:
          'Unlearn years of calling yourself careless and adapt care to real executive strengths.',
      },
    ],
    progressionStrip: [
      {
        step: 'Phase 1',
        title: 'Map distraction pulls',
        detail: 'Spot when background noise, visuals, or multi-step overload break flow.',
      },
      {
        step: 'Phase 2',
        title: 'Establish clear baseline',
        detail: 'Experience steady, uncluttered single-task focus without panic.',
      },
      {
        step: 'Phase 3',
        title: 'Practise re-centering',
        detail: 'Build smooth habits to notice drift and bring attention back calmly.',
      },
      {
        step: 'Phase 4',
        title: 'Stabilise work habits',
        detail: 'Apply reliable pacing across school, exams, and office days.',
      },
    ],
    changesHeadline: 'From scattered guilt to systems that fit your mind.',
    changesIntro:
      'Working with how your brain processes input turns daily chaos into predictable momentum.',
    outcomeShifts: [
      {
        from: 'Losing thirty minutes whenever minor room noise begins',
        to: 'Noticing the pull and returning smoothly to work',
      },
      {
        from: 'Procrastinating huge tasks until midnight stress',
        to: 'Starting small clear intervals much earlier in the day',
      },
      {
        from: 'Blaming yourself for being disorganised or lazy',
        to: 'Using structured support aligned with real focus needs',
      },
      {
        from: 'Leaving ten projects half-done every week',
        to: 'Seeing key commitments cleanly through to finish',
      },
    ],
    faqs: [
      {
        question: 'Can ADHD go unnoticed until university or adult work life?',
        answer:
          'Very commonly. Structured school schedules often mask executive struggles until adult independence increases.',
      },
      {
        question: 'Is ADHD purely about physical hyperactivity in children?',
        answer:
          'No. Many adolescents and adults experience predominantly inattentive symptoms, internal restlessness, and executive overwhelm.',
      },
      {
        question: 'Interested in discussing how SattvikMinds supports attention care?',
        answer:
          'Send us a message via our Contact page and our team will share details directly with you or your clinic.',
      },
    ],
    relatedIds: ['stress', 'anxiety', 'depression', 'relaxation'],
  },
  {
    id: 'relaxation',
    index: '08',
    name: 'Rest, Sleep & Relaxation',
    shortName: 'Sleep & Relaxation',
    filterCategory: 'calm',
    categoryLabel: 'Rest & Regulation',
    tagline: 'Understanding autonomic arousal, breath pacing, and evening wind-down',
    cardSummary:
      'Difficulty slowing racing evenings, calming down after tense days, or settling into deep rest.',
    cardSigns: ['Restless wind-down', 'Tense breathing', 'Light sleep'],
    heroHeadline: 'When slowing down feels harder than staying busy.',
    heroSummary:
      'Many people spend whole days wound tight and struggle to shift into genuine calm even when work finally stops. Understanding how the body down-regulates makes steady rest far more achievable.',
    heroThoughts: [
      'I am exhausted, yet my head will not settle.',
      'Closing my eyes only makes worries louder.',
      'I just need ten minutes of quiet relief.',
    ],
    overviewFacts: {
      prevalence: 'Everyday need',
      scope: 'Calm & sleep readiness',
      careNote: 'Confidential team inquiry',
    },
    basicsEyebrow: 'First, the basics',
    basicsHeadline: 'Why genuine relaxation does not always happen automatically.',
    statFigure: '4-6',
    statLabel:
      'paced exhale breathing signals the nervous system directly to ease physical heart rate and muscular bracing.',
    basicsParagraphs: [
      'Relaxation is not simply collapsing onto a couch while scrolling alerts. True physiological recovery shifts the nervous system out of daytime vigilance into restorative rest.',
      'For individuals dealing with anxiety, chronic pain, high-pressure shifts, or intense clinical appointments, asking the mind to "just calm down" without gentle sensory support rarely works.',
      'Deliberate breath cadence, quiet visual focus, and unhurried transition spaces help both clinicians and everyday adults build reliable calm on demand.',
    ],
    oftenShowsUpAs: [
      'Difficulty winding down',
      'Light restless sleep',
      'Pre-session tension',
      'Post-shift overload',
      'Shallow chest breathing',
    ],
    signsHeadline: 'Signs your body needs structured calm support.',
    signsGroups: [
      {
        index: '01',
        title: 'In your mind',
        items: [
          'Mental noise getting louder the moment lights dim',
          'Feeling too wired to read or rest comfortably',
          'Dreading quiet silence because worries rush in',
          'Carrying unfinished conversations straight to bed',
        ],
      },
      {
        index: '02',
        title: 'In your body',
        items: [
          'Clenched shoulders or raised posture even sitting',
          'Rapid shallow breathing high in the chest',
          'Waking multiple times feeling unrefreshed',
          'Tight jaw or eye strain after screen-heavy hours',
        ],
      },
      {
        index: '03',
        title: 'In your day',
        items: [
          'Relying on late caffeine or scrolling to stay numb',
          'Arriving at clinical visits already guarded and tense',
          'Finding audio meditation tracks hard to focus on',
          'Rarely experiencing genuine mental stillness',
        ],
      },
    ],
    approachHeadline: 'Recognised principles of nervous-system calming.',
    approachIntro:
      'Structured regulation pairs simple physical breath cues with quiet environments free from everyday distraction.',
    approachPillars: [
      {
        index: '01',
        title: 'Longer exhale pacing',
        description:
          'Slightly extending exhale duration gently engages natural calming parasympathetic pathways.',
      },
      {
        index: '02',
        title: 'Sensory clutter removal',
        description:
          'Step away cleanly from notifications, fluorescent light, and noisy rooms during wind-down.',
      },
      {
        index: '03',
        title: 'Progressive release',
        description:
          'Notice and soften held tension step by step across shoulders, face, and hands.',
      },
      {
        index: '04',
        title: 'Consistent transition cues',
        description:
          'Pair a repeatable calm ritual before sleep or between demanding clinical tasks.',
      },
    ],
    progressionStrip: [
      {
        step: 'Step 1',
        title: 'Step away cleanly',
        detail: 'Pause incoming alerts and sit or rest comfortably.',
      },
      {
        step: 'Step 2',
        title: 'Soften visual focus',
        detail: 'Rest attention gently rather than forcing a blank mind.',
      },
      {
        step: 'Step 3',
        title: 'Follow slow cadence',
        detail: 'Practise unhurried 4-second inhales and 6-second exhales.',
      },
      {
        step: 'Step 4',
        title: 'Carry stillness onward',
        detail: 'Transition calmly into better sleep or clearer focus.',
      },
    ],
    changesHeadline: 'From wired exhaustion to reliable everyday calm.',
    changesIntro:
      'Small consistent wind-down rituals steadily teach the body how to settle cleanly.',
    outcomeShifts: [
      {
        from: 'Tossing restlessly for hours after intense shifts',
        to: 'Easing smoothly into calmer evening readiness',
      },
      {
        from: 'Finding silence uncomfortable or distraction-prone',
        to: 'Settling attention gently with paced breathing cues',
      },
      {
        from: 'Carrying stress spikes straight into family evenings',
        to: 'Down-regulating cleanly within short quiet breaks',
      },
      {
        from: 'Feeling tense throughout routine weeks',
        to: 'Knowing reliable skills to reset anytime tension climbs',
      },
    ],
    faqs: [
      {
        question: 'Why does trying hard to force sleep or calm backfire?',
        answer:
          'Monitoring yourself intensely activates alertness. Gentle sensory grounding and slow breath release help far better than forcing stillness.',
      },
      {
        question: 'Is calm regulation useful alongside medical care for mood or anxiety?',
        answer:
          'Yes. Steady nervous-system regulation strengthens overall readiness and emotional balance across most care plans.',
      },
      {
        question: 'Want to learn how SattvikMinds integrates calm care?',
        answer:
          'Visit our Contact page to reach out directly, and our team will gladly walk you through our approach in conversation.',
      },
    ],
    relatedIds: ['stress', 'anxiety', 'depression', 'substance-abuse'],
  },
];

export function getSpecialtyProfileById(
  id: string | null | undefined
): SpecialtyProfile {
  return (
    SPECIALTY_PROFILES.find((item) => item.id === id) ?? SPECIALTY_PROFILES[0]
  );
}
