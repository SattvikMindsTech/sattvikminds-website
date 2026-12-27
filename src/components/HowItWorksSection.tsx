import { CLINICAL_WORKFLOW_STEPS } from '../data/sattvikData';
import { EditorialImage } from './EditorialMedia';
import {
  ScrollProcessStepper,
  type ScrollProcessStepItem,
} from './ScrollProcessStepper';

interface HowItWorksSectionProps {
  bandSurface?: 'canvas' | 'surface';
  bgClass?: string;
  hideHeader?: boolean;
  stepLength?: number;
  drawSpeed?: number;
}

const STEP_META_PAIRS = [
  { stageLabel: 'Intake', cadenceLabel: 'Quick setup' },
  { stageLabel: 'Suitability Screening', cadenceLabel: 'Clinician-led' },
  { stageLabel: 'Tailored Plan', cadenceLabel: 'Graded levels' },
  { stageLabel: 'In-Session VR Therapy', cadenceLabel: 'Live pacing' },
  { stageLabel: 'Session Debrief', cadenceLabel: 'Care continuity' },
] as const;

export function HowItWorksSection({
  bandSurface = 'surface',
  bgClass,
  hideHeader = false,
  stepLength = 38,
  drawSpeed = 1,
}: HowItWorksSectionProps = {}) {
  const sectionBgClass =
    bgClass ?? (bandSurface === 'surface' ? 'bg-site-surface' : 'bg-site-canvas');

  const items: ScrollProcessStepItem[] = CLINICAL_WORKFLOW_STEPS.map((step, idx) => {
    const meta = STEP_META_PAIRS[idx] ?? STEP_META_PAIRS[0];
    return {
      id: `workflow-${step.index}`,
      index: step.index,
      tabLabel: step.tabLabel,
      metaLeft: meta.stageLabel,
      metaRight: meta.cadenceLabel,
      title: step.title,
      description: step.description,
      takeaways: step.reassurance
        .split('·')
        .map((part) => part.trim())
        .filter(Boolean),
    };
  });

  return (
    <ScrollProcessStepper
      sectionId="how-it-works-stepper"
      ariaLabel="Clinical workflow process"
      bgClass={sectionBgClass}
      hideHeader={hideHeader}
      kicker="How it works"
      headline="How a VR session flows."
      steps={items}
      stepLength={stepLength}
      drawSpeed={drawSpeed}
      nextButtonPrefix="Next"
      firstButtonLabel="Back to Register"
      renderMedia={({ index }) => {
        const step = CLINICAL_WORKFLOW_STEPS[index] ?? CLINICAL_WORKFLOW_STEPS[0];
        return (
          <div className="h-full w-full overflow-hidden rounded-[18px] bg-neutral-900">
            <EditorialImage
              src={step.image}
              alt={step.imageAlt}
              fallbackTitle={step.title}
              priority={index === 0}
              className="h-full w-full object-cover"
            />
          </div>
        );
      }}
    />
  );
}
