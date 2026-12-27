import { useEffect, useRef, useState } from 'react';
import {
  createHeadsetScene,
  type HeadsetSceneController,
} from '../three/createHeadsetScene';
import { TURNKEY_KIT_IMAGE } from '../data/sattvikData';
import { EditorialImage } from './EditorialMedia';
import { SectionFadeIn, SectionKicker } from './LuxuryPrimitives';

interface MeetHeadsetSectionProps {
  bandSurface?: 'surface' | 'canvas';
  onRequestDemo?: () => void;
  /** When mounted behind HallwayGallery3D's exit gate, reveals pure full-page headset first (--hs-content: 0) then VR Headset header + Sattvik Minds brand (--hs-content: 1) */
  doorwayStage?: boolean;
  /** Initialize 3D headset immediately so it glows live through the open hallway gate */
  eagerInit?: boolean;
}

export function MeetHeadsetSection({
  bandSurface = 'surface',
  doorwayStage = false,
  eagerInit = false,
}: MeetHeadsetSectionProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<HeadsetSceneController | null>(null);
  const isDraggingRef = useRef(false);
  const hasUserRotatedRef = useRef(false);
  const heroProgressRef = useRef(doorwayStage ? 0 : 1);
  const gateEnteredRef = useRef(!doorwayStage);

  const [shouldInit3D, setShouldInit3D] = useState(eagerInit);
  const [webglFailed, setWebglFailed] = useState(false);
  const [wordsDropped, setWordsDropped] = useState(!doorwayStage);

  const sectionBgClass =
    bandSurface === 'surface' ? 'bg-site-surface' : 'bg-site-canvas';

  // Defer WebGL setup until user approaches the showcase (unless eagerInit for hallway gate)
  useEffect(() => {
    if (eagerInit) {
      setShouldInit3D(true);
      return;
    }
    const wrapper = wrapperRef.current;
    if (!wrapper || shouldInit3D) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldInit3D(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldInit3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '220px 0px' }
    );

    observer.observe(wrapper);
    return () => observer.disconnect();
  }, [shouldInit3D, eagerInit]);

  // Listen to gate exit, hero progress, and scroll-driven word drop events:
  // 1) Cross gate -> 3D headset rises & glides dynamically into frame cleanly by itself
  // 2) Next scroll -> "VR Headset", "Sattvik", and "Minds" drop dynamically around it
  // 3) Next scroll -> Smooth curtain peel into Section 05
  useEffect(() => {
    if (!doorwayStage) return;

    const onHeroProgress = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      if (typeof detail === 'number') {
        heroProgressRef.current = detail;
        controllerRef.current?.setHeroZoom(detail);
      }
    };

    const onGateEnter = (e: Event) => {
      const entered = Boolean((e as CustomEvent<boolean>).detail);
      gateEnteredRef.current = entered;
      controllerRef.current?.triggerGateEntrance(entered);
    };

    const onWordsDrop = (e: Event) => {
      const dropped = Boolean((e as CustomEvent<boolean>).detail);
      setWordsDropped(dropped);
    };

    window.addEventListener('sattvik:headset-hero-progress', onHeroProgress);
    window.addEventListener('sattvik:headset-gate-enter', onGateEnter);
    window.addEventListener('sattvik:headset-words-drop', onWordsDrop);
    return () => {
      window.removeEventListener(
        'sattvik:headset-hero-progress',
        onHeroProgress
      );
      window.removeEventListener('sattvik:headset-gate-enter', onGateEnter);
      window.removeEventListener('sattvik:headset-words-drop', onWordsDrop);
    };
  }, [doorwayStage]);

  // Initialize crisp native-resolution interactive Meta-style VR headset (hover-tilt + 360 drag)
  useEffect(() => {
    if (!shouldInit3D || webglFailed) return;
    const el = mountRef.current;
    if (!el) return;

    let ctrl: HeadsetSceneController | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let resizeRafId = 0;
    let initRafId = 0;
    let cancelled = false;

    const handlePointerDown = () => {
      isDraggingRef.current = true;
      hasUserRotatedRef.current = true;
    };
    const handlePointerUp = () => {
      isDraggingRef.current = false;
    };
    const handleScrollReset = () => {
      if (isDraggingRef.current || !hasUserRotatedRef.current) return;
      hasUserRotatedRef.current = false;
      controllerRef.current?.setCameraPreset('studio');
    };

    initRafId = requestAnimationFrame(() => {
      if (cancelled) return;
      try {
        ctrl = createHeadsetScene(el, () => setWebglFailed(true), {
          transparentStage: true,
          floatingMotion: true,
          doorwayHero: doorwayStage,
        });
        ctrl.setFinish('alabaster');
        ctrl.setExplode(0.02);
        if (doorwayStage) {
          ctrl.setHeroZoom(heroProgressRef.current);
          if (gateEnteredRef.current) {
            ctrl.triggerGateEntrance(true);
          }
        } else {
          ctrl.setCameraPreset('studio');
        }
        ctrl.setZoomEnabled(false);
        ctrl.setAutoOrbit(false);
        controllerRef.current = ctrl;
      } catch {
        setWebglFailed(true);
        return;
      }

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          if (resizeRafId) cancelAnimationFrame(resizeRafId);
          resizeRafId = requestAnimationFrame(() => {
            resizeRafId = 0;
            ctrl?.resize();
          });
        });
        resizeObserver.observe(el);
      }
    });

    el.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('scroll', handleScrollReset, { passive: true });

    return () => {
      cancelled = true;
      el.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('scroll', handleScrollReset);
      if (initRafId) cancelAnimationFrame(initRafId);
      if (resizeRafId) cancelAnimationFrame(resizeRafId);
      resizeObserver?.disconnect();
      ctrl?.dispose();
      controllerRef.current = null;
    };
  }, [shouldInit3D, webglFailed, doorwayStage]);

  const sattvikLetters = 'Sattvik'.split('');
  const mindsLetters = 'Minds'.split('');

  const innerContent = (
    <div className="flex h-full w-full flex-col items-center justify-between">
      {/* Top Kicker: VR HEADSET — drops cleanly into place right after the headset arrives */}
      <div
        className={`relative z-20 flex items-center justify-center gap-3 pt-4 sm:pt-5 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          wordsDropped
            ? 'translate-y-0 opacity-100'
            : '-translate-y-7 opacity-0'
        }`}
      >
        <span
          aria-hidden="true"
          className="hidden h-px w-8 bg-site-border-strong/75 sm:inline-block"
        />
        <SectionKicker label="VR Headset" />
        <span
          aria-hidden="true"
          className="hidden h-px w-8 bg-site-border-strong/75 sm:inline-block"
        />
      </div>

      {/* Flagship Exhibition Stage: Sculpted Dual-Voice "Sattvik" (Upper-Left) & Italic "Minds" (Lower-Right) Framing the Interactive 3D Headset */}
      <div
        ref={wrapperRef}
        className={`relative flex w-full flex-1 items-center justify-center overflow-visible ${
          doorwayStage
            ? 'min-h-[340px]'
            : 'min-h-[340px] sm:min-h-[420px] lg:min-h-[500px]'
        }`}
      >
        {/* Layer 1: Architectural Meridian Rings & Subtle Sightline Connecting Both Brand Marks */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-site-ink/12 transition-all duration-1000 ease-out sm:h-[300px] sm:w-[300px] lg:h-[380px] lg:w-[380px] ${
            wordsDropped ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-site-accent/22 transition-all duration-1000 delay-150 ease-out sm:h-[380px] sm:w-[380px] lg:h-[470px] lg:w-[470px] ${
            wordsDropped ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`}
        />

        {/* Layer 2: Crisp Dual-Voice Brand Lockup — Pure Unboxed Typography Around the Headset */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-[2] mx-auto w-full max-w-[1300px]"
        >
          {/* UPPER-LEFT MONUMENT: "Sattvik" */}
          <div className="absolute left-[4%] top-[calc(50%-148px)] flex flex-col items-start sm:left-[3.5%] sm:top-[5%] lg:left-[5%] lg:top-[6%]">
            <div
              style={{ transitionDelay: wordsDropped ? '60ms' : '0ms' }}
              className={`mb-0.5 sm:mb-1.5 flex items-center gap-1.5 sm:gap-2 font-mono text-[8.5px] sm:text-[9.5px] font-medium uppercase tracking-[0.26em] sm:tracking-[0.32em] text-site-ink-muted transition-all duration-700 ${
                wordsDropped
                  ? 'translate-y-0 opacity-100'
                  : '-translate-y-3 opacity-0'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-site-warm" />
              <span>Series 01</span>
            </div>

            <div className="relative flex items-start">
              {/* Masked Letter-by-Letter Curtain Drop */}
              <div className="flex overflow-hidden py-2 -my-2 pr-1">
                {sattvikLetters.map((char, idx) => (
                  <span
                    key={`sattvik-${idx}`}
                    style={{
                      transitionDelay: wordsDropped
                        ? `${80 + idx * 38}ms`
                        : '0ms',
                    }}
                    className={`inline-block font-display text-[clamp(2.55rem,11.8vw,3.35rem)] sm:text-[clamp(3.25rem,7.2vw,7.1rem)] font-semibold leading-[0.88] tracking-[-0.04em] text-site-ink transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      wordsDropped
                        ? 'translate-y-0 opacity-100'
                        : '-translate-y-[118%] opacity-0'
                    }`}
                  >
                    {char}
                  </span>
                ))}
              </div>
              <span
                style={{ transitionDelay: wordsDropped ? '380ms' : '0ms' }}
                className={`mt-1 ml-1 font-mono text-[10px] font-medium tracking-[0.12em] text-site-ink-muted transition-all duration-500 sm:mt-3 sm:text-[11px] ${
                  wordsDropped
                    ? 'translate-y-0 opacity-100'
                    : '-translate-y-3 opacity-0'
                }`}
              >
                ™
              </span>
            </div>

            {/* Self-Drawing Architectural Hairline Rule */}
            <div
              style={{ transitionDelay: wordsDropped ? '320ms' : '0ms' }}
              className={`mt-1.5 h-px w-24 origin-left bg-gradient-to-r from-site-primary/50 via-site-accent/45 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:mt-3 sm:w-44 ${
                wordsDropped ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
          </div>

          {/* LOWER-RIGHT MONUMENT: "Minds" */}
          <div className="absolute bottom-[calc(50%-148px)] right-[4%] flex flex-col items-end sm:bottom-[5%] sm:right-[3.5%] lg:bottom-[7%] lg:right-[5%]">
            {/* Self-Drawing Top Hairline Rule */}
            <div
              style={{ transitionDelay: wordsDropped ? '460ms' : '0ms' }}
              className={`mb-1.5 h-px w-24 origin-right bg-gradient-to-l from-site-accent/65 via-site-primary/40 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:mb-2.5 sm:w-44 ${
                wordsDropped ? 'scale-x-100' : 'scale-x-0'
              }`}
            />

            <div className="relative">
              {/* Masked Letter-by-Letter Curtain Drop */}
              <div className="relative flex overflow-hidden py-2 -my-2 pr-2 sm:pr-4">
                {mindsLetters.map((char, idx) => (
                  <span
                    key={`minds-${idx}`}
                    style={{
                      transitionDelay: wordsDropped
                        ? `${260 + idx * 42}ms`
                        : '0ms',
                    }}
                    className={`inline-block font-display italic text-[clamp(2.7rem,12.4vw,3.55rem)] sm:text-[clamp(3.4rem,7.6vw,7.5rem)] font-semibold leading-[0.88] tracking-[-0.036em] text-site-accent transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      wordsDropped
                        ? 'translate-y-0 opacity-100'
                        : '-translate-y-[118%] opacity-0'
                    }`}
                  >
                    {char}
                  </span>
                ))}
              </div>
            </div>

            <div
              style={{ transitionDelay: wordsDropped ? '560ms' : '0ms' }}
              className={`mt-1 sm:mt-1.5 flex items-center gap-1.5 sm:gap-2 font-mono text-[8.5px] sm:text-[9.5px] font-medium uppercase tracking-[0.26em] sm:tracking-[0.32em] text-site-ink-muted transition-all duration-700 ${
                wordsDropped
                  ? 'translate-y-0 opacity-100'
                  : 'translate-y-3 opacity-0'
              }`}
            >
              <span>Standalone VR System</span>
            </div>
          </div>
        </div>

        {/* Layer 3: Soft Floor Contact Shadow Beneath Headset */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 z-[5] h-5 w-40 -translate-x-1/2 translate-y-[76px] rounded-full bg-site-ink/10 blur-xl transition-opacity duration-700 sm:w-52 sm:translate-y-[124px] lg:w-64 lg:translate-y-[148px] ${
            wordsDropped ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Non-doorway standalone mount */}
        {!doorwayStage && (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            {webglFailed || !shouldInit3D ? (
              <div className="relative z-10 h-[190px] w-[190px] overflow-hidden rounded-full border border-site-border shadow-2xl sm:h-[280px] sm:w-[280px]">
                <EditorialImage
                  src={TURNKEY_KIT_IMAGE}
                  alt="Standalone wireless VR headset running SattvikMinds environments"
                  fallbackTitle="Standalone VR Headset"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div
                ref={mountRef}
                data-cursor="Drag 360°"
                className="relative z-10 h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section
      id="meet-the-kit"
      className={`relative scroll-mt-24 overflow-x-clip [overflow-anchor:none] ${
        doorwayStage
          ? 'flex h-full min-h-full w-full flex-col justify-between py-2 sm:py-3'
          : 'border-t border-site-border/75 py-8 sm:py-10 lg:py-12'
      } ${sectionBgClass}`}
    >
      {/* Full-Stage Native-Resolution 3D WebGL Layer for Doorway Reveal */}
      {doorwayStage && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          {webglFailed || !shouldInit3D ? (
            <div className="relative z-10 h-[195px] w-[195px] overflow-hidden rounded-full border border-site-border shadow-2xl sm:h-[300px] sm:w-[300px]">
              <EditorialImage
                src={TURNKEY_KIT_IMAGE}
                alt="Standalone wireless VR headset running SattvikMinds environments"
                fallbackTitle="Standalone VR Headset"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div
              ref={mountRef}
              data-cursor="Drag 360°"
              className="h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
            />
          )}
        </div>
      )}

      {doorwayStage ? (
        <div className="pointer-events-none relative flex h-full w-full max-w-[1340px] mx-auto px-5 sm:px-8">
          {innerContent}
        </div>
      ) : (
        <SectionFadeIn className="mx-auto w-full max-w-[1340px] px-5 sm:px-8">
          {innerContent}
        </SectionFadeIn>
      )}
    </section>
  );
}
