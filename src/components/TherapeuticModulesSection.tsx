import type { ReactNode } from 'react';
import {
  CLINICAL_ENVIRONMENTS,
  type ClinicalEnvironment,
} from '../data/sattvikData';
import { HallwayGallery3D } from './ui/HallwayGallery3D';

interface TherapeuticModulesSectionProps {
  onSelectEnvironment: (env: ClinicalEnvironment) => void;
  bgClass?: string;
  hideHeader?: boolean;
  doorwayDestination?: ReactNode;
}

export function TherapeuticModulesSection({
  onSelectEnvironment,
  bgClass = 'bg-site-surface',
  hideHeader = false,
  doorwayDestination,
}: TherapeuticModulesSectionProps) {
  return (
    <section
      id="environments-preview"
      className={`sm-sheet-sticky scroll-mt-20 ${bgClass}`}
    >
      <HallwayGallery3D
        environments={CLINICAL_ENVIRONMENTS}
        kicker="VR environments · Expanding library"
        headline="Calm relaxation to everyday coping."
        bgClass={bgClass}
        hideHeader={hideHeader}
        onInspectEnvironment={onSelectEnvironment}
        doorwayDestination={doorwayDestination}
      />
    </section>
  );
}
