import { motion } from 'framer-motion';

/* ============================================================================
   1. CARE GAP DOT-MATRIX / MINI DATA VISUAL (Home & Challenge)
   ============================================================================ */
export function CareGapDotMatrixSvg({
  filled = 8,
  total = 10,
  label,
}: {
  filled?: number;
  total?: number;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 148 16"
      fill="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="h-3.5 w-[132px]"
    >
      {Array.from({ length: total }).map((_, idx) => {
        const isHighlighted = idx < filled;
        return (
          <circle
            key={idx}
            cx={8 + idx * 14.5}
            cy={8}
            r={4.2}
            fill={isHighlighted ? 'var(--sm-primary)' : 'var(--sm-border-strong)'}
          />
        );
      })}
    </svg>
  );
}


/* ============================================================================
   4. 5-STEP CONNECTED HORIZONTAL ONBOARDING RAIL (Home, Hospitals, Training)
   ============================================================================ */
export function OnboardingStepTrackSvg({ stepsCount = 5 }: { stepsCount?: number }) {
  const width = 1000;
  const startX = 95;
  const endX = 905;
  const span = (endX - startX) / Math.max(1, stepsCount - 1);

  return (
    <div aria-hidden="true" className="hidden lg:block -mb-2 px-6">
      <svg viewBox={`0 0 ${width} 28`} fill="none" className="h-7 w-full">
        <line
          x1={startX}
          y1="14"
          x2={endX}
          y2="14"
          stroke="var(--sm-border-strong)"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <line
          x1={startX}
          y1="14"
          x2={endX}
          y2="14"
          stroke="var(--sm-accent)"
          strokeWidth="1.5"
          opacity="0.38"
        />
        {Array.from({ length: stepsCount }).map((_, idx) => {
          const cx = startX + idx * span;
          return (
            <g key={idx}>
              <circle cx={cx} cy="14" r="7" fill="var(--sm-surface)" stroke="var(--sm-accent)" strokeWidth="1.4" />
              <circle cx={cx} cy="14" r="2.8" fill="var(--sm-accent)" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
   5. HOSPITAL WORKFLOW SCHEMATIC (For Healthcare Facilities)
   ============================================================================ */
export function HospitalWorkflowLoopSvg({
  unitLabel,
  activeNode = null,
  onSelectNode,
}: {
  unitLabel: string;
  activeNode?: number | null;
  onSelectNode?: (nodeIdx: number) => void;
}) {
  const nodes = [
    {
      idx: 0,
      x: 2,
      code: '01 · CLINICIAN TABLET',
      title: 'Paces level & safe reset',
    },
    {
      idx: 1,
      x: 217,
      code: '02 · STANDALONE VR',
      title: 'Cable-free & offline',
    },
    {
      idx: 2,
      x: 432,
      code: '03 · SEATED CARE',
      title: '2-min wipe turnaround',
    },
  ];

  return (
    <svg
      viewBox="0 0 600 80"
      fill="none"
      role="img"
      aria-label={`Clinician tablet controls wireless headset for seated patient inside ${unitLabel}`}
      className="h-auto w-full"
    >
      {/* Arrow 1 */}
      <path d="M174 40 H210" stroke="var(--sm-primary)" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M206 35 L213 40 L206 45" stroke="var(--sm-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Arrow 2 */}
      <path d="M389 40 H425" stroke="var(--sm-primary)" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M421 35 L428 40 L421 45" stroke="var(--sm-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

      {nodes.map((node) => {
        const isHighlighted = activeNode === node.idx;
        const isDefaultMiddle = activeNode === null && node.idx === 1;
        const fill = isHighlighted
          ? 'var(--sm-primary)'
          : isDefaultMiddle
            ? 'var(--sm-surface)'
            : '#FFFFFF';
        const stroke = isHighlighted
          ? 'var(--sm-accent)'
          : isDefaultMiddle
            ? 'var(--sm-tint-border)'
            : 'var(--sm-border-strong)';
        const codeColor = isHighlighted ? 'var(--sm-accent-spark)' : 'var(--sm-accent)';
        const titleColor = isHighlighted ? '#FFFFFF' : 'var(--sm-primary)';

        return (
          <g
            key={node.idx}
            onClick={onSelectNode ? () => onSelectNode(node.idx) : undefined}
            className={onSelectNode ? 'cursor-pointer' : undefined}
          >
            <rect
              x={node.x}
              y="12"
              width="166"
              height="56"
              rx="14"
              fill={fill}
              stroke={stroke}
              strokeWidth={isHighlighted ? '2' : '1.2'}
            />
            <text
              x={node.x + 14}
              y="35"
              fontSize="10"
              fontWeight="600"
              fill={codeColor}
            >
              {node.code}
            </text>
            <text
              x={node.x + 14}
              y="53"
              fontSize="12"
              fontWeight="500"
              fill={titleColor}
            >
              {node.title}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ============================================================================
   6. 50-MINUTE PRIVATE PRACTICE SESSION TIMELINE SVG (Private Practices)
   ============================================================================ */
export function SessionTimeline50MinSvg({
  modeId,
  activeSegment = 1,
  onSelectSegment,
}: {
  modeId: string;
  activeSegment?: 0 | 1 | 2;
  onSelectSegment?: (segment: 0 | 1 | 2) => void;
}) {
  // Tailored time slices across the 50-minute therapy hour
  const configs: Record<
    string,
    { p1: string; p2: string; p3: string; w1: number; w2: number }
  > = {
    intake: {
      p1: '0–15m Clinical Check-in',
      p2: '15–30m Clinician-Led VR Therapy',
      p3: '30–50m Formulate & Debrief',
      w1: 165,
      w2: 185,
    },
    exposure: {
      p1: '0–10m SUDs Baseline',
      p2: '10–35m Graded VR Exposure',
      p3: '35–50m Grounding & Plan',
      w1: 130,
      w2: 265,
    },
    grounding: {
      p1: '0–12m Talk Review',
      p2: '12–28m Relaxation Reset',
      p3: '28–50m Skills Integration',
      w1: 145,
      w2: 190,
    },
    followup: {
      p1: '0–10m Progress Check',
      p2: '10–30m Next VR Level',
      p3: '30–50m Homework & Notes',
      w1: 130,
      w2: 215,
    },
  };

  const cfg = configs[modeId] ?? configs.exposure;
  const totalW = 560;
  const w3 = totalW - cfg.w1 - cfg.w2 - 12;

  const segments: Array<{
    idx: 0 | 1 | 2;
    x: number;
    w: number;
    label: string;
    baseFill: string;
    baseText: string;
  }> = [
    {
      idx: 0,
      x: 2,
      w: cfg.w1,
      label: cfg.p1,
      baseFill: 'var(--sm-accent-soft)',
      baseText: 'var(--sm-primary)',
    },
    {
      idx: 1,
      x: cfg.w1 + 8,
      w: cfg.w2,
      label: cfg.p2,
      baseFill: 'var(--sm-surface)',
      baseText: 'var(--sm-primary)',
    },
    {
      idx: 2,
      x: cfg.w1 + cfg.w2 + 14,
      w: w3,
      label: cfg.p3,
      baseFill: '#FFFFFF',
      baseText: 'var(--sm-primary)',
    },
  ];

  return (
    <svg
      viewBox="0 0 568 62"
      fill="none"
      role="img"
      aria-label={`50-minute consultation timeline: ${cfg.p1}, ${cfg.p2}, ${cfg.p3}`}
      className="h-auto w-full"
    >
      <text x="2" y="13" fontSize="10.5" fontWeight="600" fill="var(--sm-accent)">
        50-MINUTE CONSULTATION HOUR · CLICK ANY SEGMENT TO INSPECT
      </text>
      {segments.map((seg) => {
        const isSelected = activeSegment === seg.idx;
        const fill = isSelected
          ? seg.idx === 1
            ? 'var(--sm-accent)'
            : 'var(--sm-primary)'
          : seg.baseFill;
        const textFill = isSelected ? '#FFFFFF' : seg.baseText;

        return (
          <g
            key={seg.idx}
            onClick={onSelectSegment ? () => onSelectSegment(seg.idx) : undefined}
            className={onSelectSegment ? 'cursor-pointer' : undefined}
          >
            <rect
              x={seg.x}
              y="22"
              width={seg.w}
              height="32"
              rx="9"
              fill={fill}
              stroke={isSelected ? 'var(--sm-accent-spark)' : 'var(--sm-border-strong)'}
              strokeWidth={isSelected ? '1.6' : '1'}
            />
            <text
              x={seg.x + 10}
              y="42"
              fontSize="11"
              fontWeight={isSelected ? '600' : '500'}
              fill={textFill}
            >
              {seg.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ============================================================================
   7. CORPORATE PRIVACY FIREWALL & DISCREET BRIDGE DIAGRAMS (Corporate Wellness)
   ============================================================================ */
export function PrivacyFirewallDiagramSvg({
  activeRole = 'employee',
}: {
  activeRole?: 'employee' | 'hr';
}) {
  const empActive = activeRole === 'employee';
  const hrActive = activeRole === 'hr';

  return (
    <svg
      viewBox="0 0 500 112"
      fill="none"
      role="img"
      aria-label="Privacy firewall showing employee VR sessions stay strictly private while HR only receives anonymised aggregate counts"
      className="h-auto w-full"
    >
      {/* Employee Session */}
      <rect
        x="4"
        y="16"
        width="142"
        height="78"
        rx="14"
        fill={empActive ? 'var(--sm-surface)' : '#FFFFFF'}
        stroke={empActive ? 'var(--sm-accent)' : 'var(--sm-border-strong)'}
        strokeWidth={empActive ? '2' : '1.3'}
      />
      <text x="18" y="42" fontSize="10" fontWeight="600" fill="var(--sm-accent)">EMPLOYEE</text>
      <text x="18" y="61" fontSize="12.5" fontWeight="600" fill="var(--sm-primary)">Private VR Session</text>
      <text x="18" y="78" fontSize="10.5" fill="var(--sm-ink-muted)">Zero personal profiling</text>

      {/* Arrow into Firewall */}
      <path d="M146 55 H196" stroke="var(--sm-primary)" strokeWidth="1.5" />

      {/* Shield Firewall */}
      <rect x="200" y="8" width="102" height="94" rx="16" fill="var(--sm-primary)" />
      <path
        d="M251 24l14 5.5v9.5c0 9-5.8 15.6-14 18.8-8.2-3.2-14-9.8-14-18.8v-9.5L251 24Z"
        stroke="var(--sm-accent-spark)"
        strokeWidth="1.7"
        fill="rgba(74,222,128,0.14)"
      />
      <path d="M245.5 41l3.5 3.5 7-7.5" stroke="var(--sm-accent-spark)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <text x="251" y="76" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">
        PRIVACY WALL
      </text>
      <text x="251" y="90" textAnchor="middle" fontSize="9.5" fill={hrActive ? 'var(--sm-accent-spark)' : 'var(--sm-dark-muted)'}>
        IDs stripped
      </text>

      {/* Arrow out to HR */}
      <path d="M302 55 H352" stroke="var(--sm-primary)" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* HR Aggregate Report */}
      <rect x="356" y="16" width="140" height="78" rx="14" fill="var(--sm-surface)" stroke="var(--sm-tint-border)" strokeWidth="1.3" />
      <text x="370" y="42" fontSize="10" fontWeight="600" fill="var(--sm-accent)">HR LEADERSHIP</text>
      <text x="370" y="61" fontSize="12.5" fontWeight="600" fill="var(--sm-primary)">Aggregate Only</text>
      <text x="370" y="78" fontSize="10.5" fill="var(--sm-ink-muted)">Attendance &amp; calm score</text>
    </svg>
  );
}

export function ClinicalReferralBridgeSvg() {
  return (
    <svg
      viewBox="0 0 500 100"
      fill="none"
      role="img"
      aria-label="Confidential bridge from workplace VR session to independent clinical care"
      className="h-auto w-full"
    >
      <rect x="4" y="18" width="140" height="64" rx="14" fill="#FFFFFF" stroke="var(--sm-border-strong)" strokeWidth="1.3" />
      <text x="18" y="42" fontSize="10" fontWeight="600" fill="var(--sm-accent)">WORKSHOP</text>
      <text x="18" y="61" fontSize="12" fontWeight="600" fill="var(--sm-primary)">Participant Opt-In</text>

      {/* Curved Bridge Arc */}
      <path d="M148 50 Q250 12 350 50" stroke="var(--sm-primary)" strokeWidth="1.8" strokeDasharray="4 3" />
      <circle cx="250" cy="31" r="14" fill="var(--sm-primary)" />
      <path d="M245 31h10M251 27l4 4-4 4" stroke="var(--sm-accent-spark)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <text x="250" y="64" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--sm-accent)">
        100% Independent &amp; Private
      </text>

      <rect x="356" y="18" width="140" height="64" rx="14" fill="#FFFFFF" stroke="var(--sm-border-strong)" strokeWidth="1.3" />
      <text x="370" y="42" fontSize="10" fontWeight="600" fill="var(--sm-accent)">CLINICAL CARE</text>
      <text x="370" y="61" fontSize="12" fontWeight="600" fill="var(--sm-primary)">Clinic Care</text>
    </svg>
  );
}

/* ============================================================================
   8. REHAB 4-STAGE RECOVERY PROGRESSION ARC (Rehab Centers Page)
   ============================================================================ */
export function RehabProgressionArcSvg({
  stages,
  activeStageId,
  onSelect,
}: {
  stages: { id: string; label: string }[];
  activeStageId: string;
  onSelect: (id: string) => void;
}) {
  const activeIdx = Math.max(
    0,
    stages.findIndex((s) => s.id === activeStageId)
  );
  const xs = [90, 290, 490, 690];
  const ys = [64, 42, 30, 18];

  return (
    <div className="mt-6 overflow-x-auto">
      <svg
        viewBox="0 0 780 96"
        fill="none"
        role="img"
        aria-label="Four-stage behavioural recovery progression curve"
        className="h-auto min-w-[540px] w-full"
      >
        <path
          d="M90 64 C170 60 215 48 290 42 C370 36 420 34 490 30 C560 26 620 22 690 18"
          stroke="var(--sm-border-strong)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d={`M90 64 ${xs
            .slice(1, activeIdx + 1)
            .map((x, idx) => `L${x} ${ys[idx + 1]}`)
            .join(' ')}`}
          stroke="var(--sm-accent)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {stages.slice(0, 4).map((stage, idx) => {
          const isCurrent = idx === activeIdx;
          const isDone = idx <= activeIdx;
          return (
            <g
              key={stage.id}
              onClick={() => onSelect(stage.id)}
              className="cursor-pointer"
            >
              <circle
                cx={xs[idx]}
                cy={ys[idx]}
                r={isCurrent ? 11 : 7.5}
                fill={isCurrent ? 'var(--sm-primary)' : isDone ? 'var(--sm-accent-soft)' : '#FFFFFF'}
                stroke={isDone ? 'var(--sm-primary)' : 'var(--sm-accent)'}
                strokeWidth="2"
              />
              {isCurrent && (
                <circle cx={xs[idx]} cy={ys[idx]} r="3.5" fill="var(--sm-accent-spark)" />
              )}
              <text
                x={xs[idx]}
                y="88"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight={isCurrent ? '600' : '500'}
                fill={isCurrent ? 'var(--sm-primary)' : 'var(--sm-ink-muted)'}
              >
                0{idx + 1} · {stage.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
   9. GRADED EXPOSURE STAIRCASE & SAFE-SPACE RESET (VR Modules Detail Modal)
   ============================================================================ */
export function GradedExposureStaircaseSvg() {
  return (
    <svg
      viewBox="0 0 540 108"
      fill="none"
      role="img"
      aria-label="Clinician-controlled graded exposure progression from Level 1 calm baseline to Level 5 full scenario with one-tap Safe-Space return"
      className="h-auto w-full"
    >
      {/* Staircase steps */}
      <rect x="12" y="66" width="84" height="26" rx="8" fill="#FFFFFF" stroke="var(--sm-border-strong)" strokeWidth="1.2" />
      <text x="54" y="83" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--sm-primary)">L1 · Calm</text>

      <rect x="110" y="54" width="88" height="38" rx="8" fill="var(--sm-surface)" stroke="var(--sm-tint-border)" strokeWidth="1.2" />
      <text x="154" y="77" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--sm-primary)">L2 · Mild</text>

      <rect x="212" y="42" width="96" height="50" rx="8" fill="var(--sm-accent-soft)" stroke="var(--sm-accent-spark)" strokeWidth="1.2" />
      <text x="260" y="71" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--sm-primary)">L3 · Moderate</text>

      <rect x="322" y="28" width="100" height="64" rx="8" fill="var(--sm-primary)" />
      <text x="372" y="63" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#FFFFFF">L4–5 · Active</text>

      {/* One-Tap Safe-Space Return Arc */}
      <path
        d="M372 24 C320 2 140 2 54 60"
        stroke="var(--sm-primary)"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <path d="M52 52 L54 61 L63 59" stroke="var(--sm-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="160" y="3" width="184" height="20" rx="10" fill="var(--sm-primary)" />
      <text x="252" y="16.5" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--sm-accent-spark)">
        1-TAP SAFE-SPACE RETURN
      </text>

      {/* Live Clinician Note */}
      <rect x="436" y="28" width="92" height="64" rx="10" fill="#FFFFFF" stroke="var(--sm-border-strong)" strokeWidth="1.2" />
      <text x="482" y="52" textAnchor="middle" fontSize="10" fontWeight="600" fill="var(--sm-accent)">HOLD / STEP</text>
      <text x="482" y="69" textAnchor="middle" fontSize="10" fill="var(--sm-ink-muted)">Live therapist</text>
      <text x="482" y="82" textAnchor="middle" fontSize="10" fill="var(--sm-ink-muted)">tablet pacing</text>
    </svg>
  );
}

/* ============================================================================
   10. 4-STEP 2-MINUTE HYGIENE SOP ILLUSTRATIONS (FAQs & Clinical Safety)
   ============================================================================ */
export function HygieneStepIllustrationSvg({ step }: { step: string }) {
  const num = parseInt(step, 10) || 1;
  return (
    <svg
      viewBox="0 0 180 78"
      fill="none"
      aria-hidden="true"
      className="h-[72px] w-full rounded-xl bg-[var(--sm-canvas)]"
    >
      {num === 1 && (
        <>
          {/* Headset visor + disinfectant wipe sparkle */}
          <rect x="34" y="26" width="76" height="32" rx="13" fill="#FFFFFF" stroke="var(--sm-primary)" strokeWidth="1.6" />
          <path d="M58 58c3-6 7-9 14-9s11 3 14 9" stroke="var(--sm-primary)" strokeWidth="1.6" />
          <rect x="118" y="22" width="30" height="22" rx="6" fill="var(--sm-accent-soft)" stroke="var(--sm-accent)" strokeWidth="1.4" />
          <path d="M126 33h14M133 27v12" stroke="var(--sm-accent)" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M104 16l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5 1.5-3.5Z" fill="var(--sm-accent)" />
        </>
      )}
      {num === 2 && (
        <>
          {/* Lens gentle air-dry breeze waves + 60s timer */}
          <circle cx="64" cy="40" r="18" fill="#FFFFFF" stroke="var(--sm-primary)" strokeWidth="1.6" />
          <path d="M64 40V30M64 40l7 4" stroke="var(--sm-primary)" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M98 30c8-4 16-4 24 0s16 4 24 0" stroke="var(--sm-primary)" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M98 42c8-4 16-4 24 0s16 4 24 0" stroke="var(--sm-accent)" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M98 54c8-4 16-4 24 0s16 4 24 0" stroke="var(--sm-ink-muted)" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {num === 3 && (
        <>
          {/* Fresh disposable face liner & optical lens check */}
          <rect x="38" y="22" width="58" height="36" rx="14" fill="#FFFFFF" stroke="var(--sm-primary)" strokeWidth="1.6" />
          <circle cx="57" cy="40" r="7" fill="var(--sm-surface)" stroke="var(--sm-accent)" strokeWidth="1.4" />
          <circle cx="77" cy="40" r="7" fill="var(--sm-surface)" stroke="var(--sm-accent)" strokeWidth="1.4" />
          <path d="M112 40h28" stroke="var(--sm-primary)" strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx="148" cy="40" r="12" fill="var(--sm-primary)" />
          <path d="M143 40l3.2 3.2 6.8-7" stroke="var(--sm-accent-spark)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {num >= 4 && (
        <>
          {/* Headset docked & ready for next OPD patient */}
          <rect x="52" y="20" width="76" height="30" rx="12" fill="#FFFFFF" stroke="var(--sm-primary)" strokeWidth="1.6" />
          <rect x="40" y="54" width="100" height="8" rx="4" fill="var(--sm-primary)" />
          <circle cx="90" cy="35" r="5" fill="var(--sm-accent-spark)" />
          <path d="M87.5 35l1.7 1.7 3.5-3.6" stroke="var(--sm-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

/* ============================================================================
   11. INTERACTIVE 2022–2026 CONNECTED TIMELINE TRACK (About Us Page)
   ============================================================================ */
export function AboutTimelineTrackSvg({
  years,
  activeYear,
  onSelectYear,
}: {
  years: string[];
  activeYear: string;
  onSelectYear: (year: string) => void;
}) {
  const activeIdx = Math.max(0, years.indexOf(activeYear));
  const width = 900;
  const startX = 80;
  const endX = 820;
  const gap = (endX - startX) / Math.max(1, years.length - 1);
  const progressX = startX + activeIdx * gap;

  return (
    <div className="mt-6 overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} 68`}
        fill="none"
        role="img"
        aria-label="SattvikMinds timeline from 2022 to 2026"
        className="h-auto min-w-[480px] w-full"
      >
        <line x1={startX} y1="26" x2={endX} y2="26" stroke="var(--sm-border-strong)" strokeWidth="2.5" strokeLinecap="round" />
        <motion.line
          x1={startX}
          y1="26"
          y2="26"
          animate={{ x2: progressX }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          stroke="var(--sm-accent)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {years.map((year, idx) => {
          const cx = startX + idx * gap;
          const isActive = idx === activeIdx;
          const isPassed = idx <= activeIdx;
          return (
            <g
              key={year}
              onClick={() => onSelectYear(year)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy="26"
                r={isActive ? 11 : 7}
                fill={isActive ? 'var(--sm-primary)' : isPassed ? 'var(--sm-accent-soft)' : '#FFFFFF'}
                stroke={isPassed ? 'var(--sm-primary)' : 'var(--sm-accent)'}
                strokeWidth="2"
              />
              {isActive && <circle cx={cx} cy="26" r="3.5" fill="var(--sm-accent-spark)" />}
              <text
                x={cx}
                y="56"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight={isActive ? '700' : '500'}
                fill={isActive ? 'var(--sm-primary)' : 'var(--sm-ink-muted)'}
              >
                {year}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
   12. TRAINING COMPETENCY RADIAL RING (Staff Training Page)
   ============================================================================ */
export function TrainingCompetencyDialSvg({
  moduleIndex,
  total = 4,
}: {
  moduleIndex: number;
  total?: number;
}) {
  const pct = Math.round(((moduleIndex + 1) / total) * 100);
  const r = 20;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="inline-flex items-center gap-3">
      <svg viewBox="0 0 52 52" className="h-12 w-12 shrink-0" aria-hidden="true">
        <circle cx="26" cy="26" r={r} fill="none" stroke="var(--sm-border)" strokeWidth="4" />
        <circle
          cx="26"
          cy="26"
          r={r}
          fill="none"
          stroke="var(--sm-accent)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 26 26)"
        />
        <text
          x="26"
          y="30"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="var(--sm-primary)"
        >
          {moduleIndex + 1}/{total}
        </text>
      </svg>
      <div className="text-left">
        <p className="text-[11px] font-medium text-site-accent">Hands-on progression</p>
        <p className="text-[12.5px] font-semibold text-site-ink">
          Stage {moduleIndex + 1} of {total} · {pct}% readiness
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   13. INDIVIDUAL REFERRAL 3-NODE PATHWAY (Individuals & Families Page)
   ============================================================================ */
export function IndividualReferralPathSvg() {
  return (
    <svg
      viewBox="0 0 380 84"
      fill="none"
      role="img"
      aria-label="Three-step private clinic referral process"
      className="mt-4 h-auto w-full"
    >
      <line x1="56" y1="26" x2="324" y2="26" stroke="var(--sm-tint-border)" strokeWidth="2" strokeDasharray="4 4" />
      {[
        { x: 56, n: '1', label: 'Basic details' },
        { x: 190, n: '2', label: '1–2 day review' },
        { x: 324, n: '3', label: 'Clinic referral' },
      ].map((step) => (
        <g key={step.n}>
          <circle cx={step.x} cy="26" r="14" fill="var(--sm-surface)" stroke="var(--sm-accent)" strokeWidth="1.6" />
          <text x={step.x} y="30" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--sm-accent)">
            {step.n}
          </text>
          <text x={step.x} y="60" textAnchor="middle" fontSize="11" fontWeight="500" fill="var(--sm-ink-muted)">
            {step.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* ============================================================================
   14. CONTACT 3-STEP RESPONSE TIMELINE (Contact Us Page)
   ============================================================================ */
export function ContactResponseFlowSvg() {
  return (
    <svg
      viewBox="0 0 380 42"
      fill="none"
      aria-hidden="true"
      className="mb-3 h-9 w-full"
    >
      <line x1="22" y1="20" x2="358" y2="20" stroke="var(--sm-border-strong)" strokeWidth="1.8" strokeDasharray="4 4" />
      {[22, 190, 358].map((x, idx) => (
        <g key={x}>
          <circle cx={x} cy="20" r="11" fill={idx === 0 ? 'var(--sm-primary)' : 'var(--sm-surface)'} stroke="var(--sm-primary)" strokeWidth="1.5" />
          <text
            x={x}
            y="24"
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill={idx === 0 ? '#FFFFFF' : 'var(--sm-primary)'}
          >
            0{idx + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}


/* ============================================================================
   16. CHALLENGE WORKFORCE BENCHMARK SVG (India vs WHO on The Challenge Page)
   ============================================================================ */
export function ChallengeBenchmarkBarSvg() {
  return (
    <svg
      viewBox="0 0 360 74"
      fill="none"
      role="img"
      aria-label="Workforce comparison: India has 0.75 psychiatrists per 100,000 population versus WHO benchmark of 3.0 per 100,000"
      className="mt-4 h-auto w-full"
    >
      <text x="0" y="13" fontSize="10.5" fontWeight="600" fill="var(--sm-primary)">
        India: 0.75 psychiatrists / 100k
      </text>
      <rect x="0" y="20" width="356" height="10" rx="5" fill="var(--sm-canvas)" />
      <rect x="0" y="20" width="89" height="10" rx="5" fill="var(--sm-primary)" />

      <text x="0" y="51" fontSize="10.5" fontWeight="500" fill="var(--sm-ink-muted)">
        WHO recommended minimum: 3.0 / 100k
      </text>
      <rect x="0" y="58" width="356" height="10" rx="5" fill="var(--sm-canvas)" />
      <rect x="0" y="58" width="356" height="10" rx="5" fill="var(--sm-accent)" />
    </svg>
  );
}
