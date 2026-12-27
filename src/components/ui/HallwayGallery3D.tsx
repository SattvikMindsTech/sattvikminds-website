import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { ClinicalEnvironment } from '../../data/sattvikData';
import {
  createHallwayGalleryScene,
  type HallwayGalleryController,
} from '../../three/createHallwayGalleryScene';
import { EditorialImage } from '../EditorialMedia';
import { SectionKicker } from '../LuxuryPrimitives';

export interface HallwayGallery3DProps {
  environments: ClinicalEnvironment[];
  kicker?: string;
  headline?: string;
  bgClass?: string;
  hideHeader?: boolean;
  onInspectEnvironment: (env: ClinicalEnvironment) => void;
  /** Live full-bleed destination chamber revealed through the open final doorway (e.g., MeetHeadsetSection) */
  doorwayDestination?: ReactNode;
}

const TUNNEL_WHEEL_SPAN = 2600;
const TUNNEL_TOUCH_SPAN = 1400;
const EDGE_DWELL_MS = 420;
const BEAT_LAST_CARD_PROGRESS = 0.64;
const BEAT_GATE_HEADSET_PROGRESS = 0.835;
const BEAT_BRAND_REVEAL_PROGRESS = 1.0;
const BEAT_SETTLE_MS = 520;
const WHEEL_BURST_GAP_MS = 130;

const smoothEaseInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function scrollPageToY(
  targetY: number,
  duration = 0.28,
  easing: (t: number) => number = smoothEaseInOut
) {
  if (typeof window === 'undefined') return;
  const clampedY = Math.max(0, Math.round(targetY));
  if (document.documentElement.classList.contains('lenis-smooth')) {
    window.dispatchEvent(
      new CustomEvent('sattvik:scroll-to', {
        detail: { target: clampedY, offset: 0, duration, easing },
      })
    );
  } else {
    window.scrollTo({
      top: clampedY,
      behavior: duration <= 0.02 ? ('instant' as ScrollBehavior) : 'smooth',
    });
  }
}

export function HallwayGallery3D({
  environments,
  kicker = 'Therapeutic modules · Expanding VR library',
  headline = 'Calm relaxation to everyday coping.',
  bgClass = 'bg-site-surface',
  hideHeader = false,
  onInspectEnvironment,
  doorwayDestination,
}: HallwayGallery3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const canvasLayerRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const destinationWrapRef = useRef<HTMLDivElement>(null);
  const destinationMistRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<HallwayGalleryController | null>(null);
  const activeIndexRef = useRef(0);
  const onInspectRef = useRef(onInspectEnvironment);
  onInspectRef.current = onInspectEnvironment;

  // Self-contained internal tunnel scroll state (independent of outer page scrollbar)
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const progressRafRef = useRef<number>(0);
  const lastLoopTimeRef = useRef<number>(0);
  const touchVelRef = useRef<number>(0);
  const isTouchingRef = useRef<boolean>(false);
  const programAnimRef = useRef<{
    from: number;
    to: number;
    startTime: number;
    durationMs: number;
  } | null>(null);
  const lastAlignTimeRef = useRef<number>(0);
  const hitStartAtRef = useRef<number>(0);
  const wordsDroppedRef = useRef(false);
  const beatStageRef = useRef<0 | 1 | 2>(0);
  const beatTriggeredAtRef = useRef<number>(0);
  const lastWheelAtRef = useRef<number>(0);
  const wheelConsumedUntilIdleRef = useRef<boolean>(false);

  const [webglFailed, setWebglFailed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [atDoorway, setAtDoorway] = useState(false);
  const [hasPassedGate, setHasPassedGate] = useState(false);

  const count = environments.length;
  const displayIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;
  const activeEnv = environments[displayIndex] ?? environments[0];

  const syncHeadsetContentReveal = useCallback((latest: number) => {
    const rawZoom = Math.max(0, Math.min(1, (latest - 0.74) / 0.14));
    const easedZoom = rawZoom * rawZoom * (3 - 2 * rawZoom);
    window.dispatchEvent(
      new CustomEvent('sattvik:headset-hero-progress', {
        detail: easedZoom,
      })
    );

    const nextDropped = wordsDroppedRef.current
      ? latest >= 0.85
      : latest >= 0.87;
    if (nextDropped !== wordsDroppedRef.current) {
      wordsDroppedRef.current = nextDropped;
      window.dispatchEvent(
        new CustomEvent('sattvik:headset-words-drop', {
          detail: nextDropped,
        })
      );
    }
  }, []);

  const applyTunnelProgress = useCallback(
    (progress: number) => {
      const clamped = clamp01(progress);
      controllerRef.current?.setScrollProgress(clamped);
      syncHeadsetContentReveal(clamped);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamped.toFixed(4)})`;
      }
    },
    [syncHeadsetContentReveal]
  );

  const ensureProgressLoop = useCallback(() => {
    if (progressRafRef.current) return;
    lastLoopTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(
        0.05,
        Math.max(0.004, (now - lastLoopTimeRef.current) / 1000)
      );
      lastLoopTimeRef.current = now;

      if (programAnimRef.current) {
        touchVelRef.current = 0;
        const { from, to, startTime, durationMs } = programAnimRef.current;
        const t = clamp01((now - startTime) / Math.max(1, durationMs));
        const eased = smoothEaseInOut(t);
        const value = from + (to - from) * eased;
        targetProgressRef.current = value;
        smoothProgressRef.current = value;
        applyTunnelProgress(value);

        if (t >= 1) {
          programAnimRef.current = null;
          progressRafRef.current = 0;
          return;
        }
        progressRafRef.current = requestAnimationFrame(tick);
        return;
      }

      if (!isTouchingRef.current && Math.abs(touchVelRef.current) > 0.001) {
        const maxBound =
          beatStageRef.current === 0 ? BEAT_LAST_CARD_PROGRESS : 1;
        const nextT = Math.max(
          0,
          Math.min(maxBound, targetProgressRef.current + touchVelRef.current * dt)
        );
        targetProgressRef.current = nextT;
        if (nextT <= 0.0005 || nextT >= maxBound - 0.0005) {
          touchVelRef.current = 0;
        } else {
          touchVelRef.current *= Math.exp(-dt * 4.8);
        }
      } else if (!isTouchingRef.current) {
        touchVelRef.current = 0;
      }

      const diff = targetProgressRef.current - smoothProgressRef.current;
      if (
        Math.abs(diff) < 0.00025 &&
        (isTouchingRef.current || Math.abs(touchVelRef.current) <= 0.001)
      ) {
        smoothProgressRef.current = targetProgressRef.current;
        applyTunnelProgress(smoothProgressRef.current);
        progressRafRef.current = 0;
        return;
      }

      const smoothAlpha = 1 - Math.exp(-dt * 8.2);
      smoothProgressRef.current += diff * smoothAlpha;
      applyTunnelProgress(smoothProgressRef.current);
      progressRafRef.current = requestAnimationFrame(tick);
    };

    progressRafRef.current = requestAnimationFrame(tick);
  }, [applyTunnelProgress]);

  useEffect(() => {
    return () => {
      if (progressRafRef.current) {
        cancelAnimationFrame(progressRafRef.current);
        progressRafRef.current = 0;
      }
    };
  }, []);

  const jumpToProgress = useCallback(
    (targetProgress: number, durationSeconds = 0.85) => {
      const clamped = clamp01(targetProgress);
      beatStageRef.current =
        clamped >= 0.9
          ? 2
          : clamped > BEAT_LAST_CARD_PROGRESS + 0.04
            ? 1
            : 0;
      beatTriggeredAtRef.current = performance.now();
      programAnimRef.current = {
        from: smoothProgressRef.current,
        to: clamped,
        startTime: beatTriggeredAtRef.current,
        durationMs: Math.max(150, durationSeconds * 1000),
      };
      ensureProgressLoop();
    },
    [ensureProgressLoop]
  );

  const goToBeat = useCallback(
    (stage: 0 | 1 | 2) => {
      if (stage === 0) {
        jumpToProgress(BEAT_LAST_CARD_PROGRESS, 0.56);
      } else if (stage === 1) {
        jumpToProgress(BEAT_GATE_HEADSET_PROGRESS, 0.72);
      } else {
        jumpToProgress(BEAT_BRAND_REVEAL_PROGRESS, 0.54);
      }
    },
    [jumpToProgress]
  );

  // Notify MeetHeadsetSection cleanly whenever the user crosses through or steps back from the exit gate
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('sattvik:headset-gate-enter', {
        detail: hasPassedGate,
      })
    );
  }, [hasPassedGate]);

  // Initialize WebGL Hallway Scene once inside isolated canvas mount
  useEffect(() => {
    if (prefersReducedMotion || webglFailed) return;
    const mount = canvasMountRef.current;
    if (!mount) return;

    let ctrl: HallwayGalleryController | null = null;
    let resizeRaf = 0;

    try {
      ctrl = createHallwayGalleryScene(mount, environments, {
        onActiveIndexChange: (idx, doorway) => {
          activeIndexRef.current = idx;
          setActiveIndex(idx);
          setAtDoorway(doorway);
        },
        onHoverIndexChange: (idx) => {
          setHoveredIndex(idx);
        },
        onSelectIndex: (idx) => {
          const target = environments[idx];
          if (target) onInspectRef.current(target);
        },
        onGatePassChange: (g) => {
          if (destinationWrapRef.current) {
            if (g >= 0.94) {
              destinationWrapRef.current.style.transform = 'none';
            } else {
              const scale = 0.9 + (g / 0.94) * 0.1;
              destinationWrapRef.current.style.transform = `scale(${scale.toFixed(4)})`;
            }
          }
          if (destinationMistRef.current) {
            destinationMistRef.current.style.opacity = '0';
          }
          if (canvasLayerRef.current) {
            const canvasOpacity =
              g < 0.84 ? 1 : Math.max(0, 1 - (g - 0.84) / 0.16);
            canvasLayerRef.current.style.opacity = canvasOpacity.toFixed(3);
            canvasLayerRef.current.style.pointerEvents =
              g > 0.78 ? 'none' : 'auto';
          }
          setHasPassedGate((prev) => {
            const next = g > 0.84;
            return prev === next ? prev : next;
          });
        },
      });
      controllerRef.current = ctrl;
      applyTunnelProgress(smoothProgressRef.current);
    } catch {
      setWebglFailed(true);
      return;
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (resizeRaf) cancelAnimationFrame(resizeRaf);
            resizeRaf = requestAnimationFrame(() => ctrl?.resize());
          })
        : null;
    resizeObserver?.observe(mount);

    const io =
      typeof IntersectionObserver !== 'undefined' && trackRef.current
        ? new IntersectionObserver(
            (entries) => {
              const intersecting = Boolean(entries[0]?.isIntersecting);
              ctrl?.setVisible(intersecting);
            },
            { rootMargin: '220px 0px' }
          )
        : null;
    if (io && trackRef.current) {
      io.observe(trackRef.current);
    }

    // Trigger staggered top-down exhibition card drop-in when section enters view
    const entranceIo =
      typeof IntersectionObserver !== 'undefined' && stickyStageRef.current
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                ctrl?.triggerEntranceDrop();
                entranceIo?.disconnect();
              }
            },
            { threshold: 0.2 }
          )
        : null;
    if (entranceIo && stickyStageRef.current) {
      entranceIo.observe(stickyStageRef.current);
    } else {
      ctrl?.triggerEntranceDrop();
    }

    return () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeObserver?.disconnect();
      io?.disconnect();
      entranceIo?.disconnect();
      ctrl?.dispose();
      controllerRef.current = null;
    };
  }, [environments, prefersReducedMotion, webglFailed, applyTunnelProgress]);

  // Self-contained wheel and touch-swipe scrolling inside the full-viewport tunnel
  // Deterministic 3-beat exit sequence after the last card (desktop & mobile):
  //   Beat 0 -> Scroll 1: pass through gate & bring in standalone 3D VR Headset (beat 1)
  //   Beat 1 -> Scroll 2: reveal Sattvik + Minds brand typography (beat 2)
  //   Beat 2 -> Scroll 3: release cleanly straight into Section 05
  useEffect(() => {
    if (prefersReducedMotion || webglFailed) return;
    const stage = stickyStageRef.current;
    if (!stage) return;

    const isReadyToExitDown = (now: number) =>
      beatStageRef.current === 2 &&
      wordsDroppedRef.current &&
      smoothProgressRef.current >= 0.96 &&
      now - beatTriggeredAtRef.current >= BEAT_SETTLE_MS;

    const alignStageToFullScreen = (immediate = false) => {
      const track = trackRef.current;
      if (!track) return;
      const now = performance.now();
      if (!immediate && now - lastAlignTimeRef.current < 260) return;
      const rect = track.getBoundingClientRect();
      if (
        Math.abs(rect.top) > 3 &&
        Math.abs(rect.top) < window.innerHeight * 0.72
      ) {
        lastAlignTimeRef.current = now;
        scrollPageToY(
          Math.max(0, Math.round(window.scrollY + rect.top)),
          immediate ? 0.01 : 0.25
        );
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX) * 0.8) return;

      const rawDy =
        e.deltaMode === 1
          ? e.deltaY * 36
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;

      if (Math.abs(rawDy) < 0.5) return;

      const now = performance.now();
      const wheelGap = now - lastWheelAtRef.current;
      lastWheelAtRef.current = now;

      // Unlock consumed inertial trackpad tail once wheel pauses briefly or enough settle time passed
      if (
        wheelConsumedUntilIdleRef.current &&
        ((wheelGap >= WHEEL_BURST_GAP_MS &&
          now - beatTriggeredAtRef.current >= 360) ||
          now - beatTriggeredAtRef.current >= 900)
      ) {
        wheelConsumedUntilIdleRef.current = false;
      }

      const targetCurr = targetProgressRef.current;
      const smoothCurr = smoothProgressRef.current;
      const stageNow = beatStageRef.current;

      // Scroll 3 after SattvikMinds brand reveal: scroll straight to Section 05
      if (rawDy > 0) {
        if (isReadyToExitDown(now) && !wheelConsumedUntilIdleRef.current) {
          return;
        }
      }

      // At top entrance: wait until camera smoothly rests at 0 + brief dwell before scrolling back up
      if (
        rawDy < 0 &&
        stageNow === 0 &&
        targetCurr <= 0.002 &&
        smoothCurr <= 0.012
      ) {
        if (now - hitStartAtRef.current < EDGE_DWELL_MS) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }

      // Consume wheel inside full-viewport tunnel
      e.preventDefault();
      e.stopPropagation();
      controllerRef.current?.triggerEntranceDrop();
      alignStageToFullScreen();

      // Absorb inertial burst ticks from the active gesture so 1 scroll gesture == 1 beat
      if (wheelConsumedUntilIdleRef.current) {
        return;
      }

      // Discrete 3-Beat Choreography after the last card (both directions)
      if (stageNow === 2) {
        if (rawDy < 0 && now - beatTriggeredAtRef.current >= 380) {
          wheelConsumedUntilIdleRef.current = true;
          goToBeat(1);
        }
        return;
      }

      if (stageNow === 1) {
        if (now - beatTriggeredAtRef.current < 380) return;
        wheelConsumedUntilIdleRef.current = true;
        if (rawDy > 0) {
          goToBeat(2);
        } else {
          goToBeat(0);
        }
        return;
      }

      // stageNow === 0 (Card corridor 0 -> 0.64)
      // Once settled on the last card, next downward scroll triggers Beat 1 (gate + 3D headset)
      if (rawDy > 0 && targetCurr >= BEAT_LAST_CARD_PROGRESS - 0.006) {
        wheelConsumedUntilIdleRef.current = true;
        goToBeat(1);
        return;
      }

      programAnimRef.current = null;
      touchVelRef.current = 0;

      const clampedDy = Math.max(-95, Math.min(95, rawDy));
      const rawNext = targetCurr + clampedDy / TUNNEL_WHEEL_SPAN;
      if (rawNext >= BEAT_LAST_CARD_PROGRESS) {
        // Land cleanly on the final card first and hold inertial tail briefly before Beat 1
        targetProgressRef.current = BEAT_LAST_CARD_PROGRESS;
        beatTriggeredAtRef.current = now - 220;
        wheelConsumedUntilIdleRef.current = true;
      } else {
        const next = Math.max(0, rawNext);
        if (next <= 0.002 && targetCurr > 0.002) {
          hitStartAtRef.current = now;
        }
        targetProgressRef.current = next;
      }
      ensureProgressLoop();
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let lastTouchY = 0;
    let lastTouchTime = 0;
    let gestureAxis: 'pending' | 'vertical' | 'horizontal' = 'pending';
    let canExitDownOnGesture = false;
    let canExitUpOnGesture = false;
    let gestureBeatConsumed = false;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const now = performance.now();
      isTouchingRef.current = true;
      touchVelRef.current = 0;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      lastTouchY = touchStartY;
      lastTouchTime = now;
      gestureAxis = 'pending';
      gestureBeatConsumed = false;

      // After SattvikMinds name reveal has landed (Beat 2), the next downward swipe exits directly to Section 05
      canExitDownOnGesture = isReadyToExitDown(now);
      canExitUpOnGesture =
        beatStageRef.current === 0 &&
        targetProgressRef.current <= 0.004 &&
        smoothProgressRef.current <= 0.015;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const now = performance.now();
      const clientX = e.touches[0].clientX;
      const clientY = e.touches[0].clientY;
      const totalDx = Math.abs(clientX - touchStartX);
      const totalDy = Math.abs(clientY - touchStartY);
      const stepDy = lastTouchY - clientY;
      const dt = Math.max(8, now - lastTouchTime);
      lastTouchY = clientY;
      lastTouchTime = now;

      if (gestureAxis === 'pending' && (totalDx > 6 || totalDy > 6)) {
        gestureAxis = totalDy >= totalDx ? 'vertical' : 'horizontal';
      }
      if (gestureAxis === 'horizontal' || Math.abs(stepDy) < 0.5) return;

      // Release native page scroll on Beat 3 (exit after brand reveal) or at entrance going up
      if (stepDy > 0 && canExitDownOnGesture) {
        return;
      }
      if (stepDy < 0 && canExitUpOnGesture) {
        return;
      }

      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      controllerRef.current?.triggerEntranceDrop();
      alignStageToFullScreen();

      if (gestureBeatConsumed) return;

      const stageNow = beatStageRef.current;

      // Discrete 3-Beat Choreography on Mobile Touch Swipes
      if (stageNow === 2) {
        if (stepDy < -4 && now - beatTriggeredAtRef.current >= 380) {
          gestureBeatConsumed = true;
          goToBeat(1);
        }
        return;
      }

      if (stageNow === 1) {
        if (Math.abs(stepDy) > 3 && now - beatTriggeredAtRef.current >= 380) {
          gestureBeatConsumed = true;
          goToBeat(stepDy > 0 ? 2 : 0);
        }
        return;
      }

      // stageNow === 0 (Card corridor 0 -> 0.64)
      if (
        stepDy > 3 &&
        targetProgressRef.current >= BEAT_LAST_CARD_PROGRESS - 0.008
      ) {
        gestureBeatConsumed = true;
        goToBeat(1);
        return;
      }

      programAnimRef.current = null;
      const deltaProgress = stepDy / TUNNEL_TOUCH_SPAN;
      const instVel = (deltaProgress / dt) * 1000;
      touchVelRef.current = Math.max(
        -0.75,
        Math.min(0.75, touchVelRef.current * 0.45 + instVel * 0.55)
      );

      const rawNext = targetProgressRef.current + deltaProgress;
      if (rawNext >= BEAT_LAST_CARD_PROGRESS) {
        targetProgressRef.current = BEAT_LAST_CARD_PROGRESS;
        touchVelRef.current = 0;
        gestureBeatConsumed = true;
      } else {
        const next = Math.max(0, rawNext);
        if (next <= 0.002 && targetProgressRef.current > 0.002) {
          hitStartAtRef.current = now;
        }
        targetProgressRef.current = next;
      }
      ensureProgressLoop();
    };

    const handleTouchEnd = () => {
      isTouchingRef.current = false;
      if (
        beatStageRef.current === 0 &&
        !gestureBeatConsumed &&
        Math.abs(touchVelRef.current) > 0.04
      ) {
        // Keep momentum clamped strictly inside card corridor so flicks stop cleanly on Beat 0 (last card)
        ensureProgressLoop();
      } else {
        touchVelRef.current = 0;
      }
    };

    // Anti-overshoot viewport pin: if fast mobile/trackpad inertia tries to skip Section 04
    // before the 3-beat reveal completes, snap cleanly back to top=0 of the 100svh tunnel.
    let prevTrackTop: number | null = null;
    let prevWindowY = window.scrollY;
    const handleScrollSync = () => {
      const track = trackRef.current;
      if (!track) return;
      const currY = window.scrollY;
      const yDelta = Math.abs(currY - prevWindowY);
      prevWindowY = currY;

      const rect = track.getBoundingClientRect();
      const now = performance.now();

      // Ignore huge programmatic anchor jumps (>900px in one frame)
      if (yDelta > 900 || prevTrackTop === null) {
        prevTrackTop = rect.top;
        return;
      }

      const crossedDownPastTop =
        prevTrackTop >= -4 &&
        rect.top < -4 &&
        rect.top > -window.innerHeight * 0.55 &&
        !isReadyToExitDown(now);
      const crossedUpPastTop =
        prevTrackTop <= 4 &&
        rect.top > 4 &&
        rect.top < window.innerHeight * 0.55 &&
        smoothProgressRef.current > 0.04;

      prevTrackTop = rect.top;

      if (crossedDownPastTop || crossedUpPastTop) {
        controllerRef.current?.triggerEntranceDrop();
        scrollPageToY(Math.max(0, Math.round(currY + rect.top)), 0.01);
        prevTrackTop = 0;
      }
    };

    stage.addEventListener('wheel', handleWheel, {
      passive: false,
      capture: true,
    });
    stage.addEventListener('touchstart', handleTouchStart, {
      passive: true,
      capture: true,
    });
    stage.addEventListener('touchmove', handleTouchMove, {
      passive: false,
      capture: true,
    });
    stage.addEventListener('touchend', handleTouchEnd, {
      passive: true,
      capture: true,
    });
    stage.addEventListener('touchcancel', handleTouchEnd, {
      passive: true,
      capture: true,
    });
    window.addEventListener('scroll', handleScrollSync, { passive: true });

    return () => {
      stage.removeEventListener('wheel', handleWheel, true);
      stage.removeEventListener('touchstart', handleTouchStart, true);
      stage.removeEventListener('touchmove', handleTouchMove, true);
      stage.removeEventListener('touchend', handleTouchEnd, true);
      stage.removeEventListener('touchcancel', handleTouchEnd, true);
      window.removeEventListener('scroll', handleScrollSync);
    };
  }, [prefersReducedMotion, webglFailed, ensureProgressLoop, goToBeat]);

  const jumpToWorld = useCallback(
    (index: number) => {
      const clampedIdx = Math.max(0, Math.min(count - 1, index));
      const p =
        controllerRef.current?.getWorldProgress(clampedIdx) ??
        (count > 1 ? (clampedIdx / (count - 1)) * BEAT_LAST_CARD_PROGRESS : 0);
      jumpToProgress(p, 0.8);
    },
    [count, jumpToProgress]
  );

  const handleStepNext = useCallback(() => {
    const curr = activeIndexRef.current;
    if (beatStageRef.current === 2) {
      jumpToWorld(0);
    } else if (beatStageRef.current === 1) {
      goToBeat(2);
    } else if (curr < count - 1) {
      jumpToWorld(curr + 1);
    } else {
      goToBeat(1);
    }
  }, [count, goToBeat, jumpToWorld]);

  const handleStepPrev = useCallback(() => {
    const curr = activeIndexRef.current;
    if (beatStageRef.current === 2) {
      goToBeat(1);
    } else if (beatStageRef.current === 1) {
      goToBeat(0);
    } else if (curr > 0) {
      jumpToWorld(curr - 1);
    } else {
      jumpToProgress(0, 0.6);
    }
  }, [goToBeat, jumpToProgress, jumpToWorld]);

  // Optional keyboard navigation (ArrowLeft/Right glide inside the tunnel without page scroll)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const inView =
        rect.top < window.innerHeight * 0.65 &&
        rect.bottom > window.innerHeight * 0.35;
      if (!inView) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStepNext, handleStepPrev]);

  // Accessible reduced-motion or WebGL-unavailable architectural grid fallback
  if (prefersReducedMotion || webglFailed) {
    return (
      <div className={`${bgClass} py-8 sm:py-10`}>
        <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
          {!hideHeader && (
            <div className="mb-6 flex flex-col gap-2">
              <SectionKicker label={kicker} />
              <h2 className="sm-display text-[clamp(1.7rem,2.8vw,2.4rem)] text-site-ink">
                {headline}
              </h2>
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {environments.map((env) => (
              <button
                key={env.id}
                type="button"
                onClick={() => onInspectEnvironment(env)}
                className="group flex flex-col overflow-hidden rounded-[20px] border border-site-border bg-white text-left transition-colors hover:border-site-border-strong cursor-pointer"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-site-surface">
                  <EditorialImage
                    src={env.image ?? ''}
                    alt={env.imageAlt || env.title}
                    fallbackTitle={env.condition}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-site-accent">
                      {env.index} · {env.categoryLabel}
                    </p>
                    <h3 className="mt-1.5 font-display text-[21px] font-normal leading-[1.2] text-site-ink">
                      {env.condition}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-[1.52] text-site-ink-muted line-clamp-2">
                      {env.title}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-site-ink group-hover:text-site-accent">
                    <span>Read specialty guide</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
          <p className="mt-5 inline-flex items-center rounded-full border border-site-border bg-white px-4 py-1.5 text-[12px] font-medium text-site-accent">
            + More clinical VR modules are being added in upcoming updates
          </p>
        </div>

        {doorwayDestination && (
          <div className="mt-10">{doorwayDestination}</div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      className={`relative h-[100svh] min-h-[540px] w-full ${bgClass}`}
      aria-label="3D warm limestone gallery hallway walkthrough of clinician-led VR Therapy sessions leading through a sunlit gate into the standalone VR headset showcase"
    >
      {/* Self-Contained Full-Viewport 100svh Gallery Hallway + Live Headset Destination Stage */}
      <div
        ref={stickyStageRef}
        className={`flex h-full w-full touch-pan-y flex-col justify-center px-1.5 py-1.5 sm:px-3.5 sm:py-3 lg:px-5 ${bgClass}`}
      >
        {!hideHeader && (
          <div className="mx-auto mb-3 flex w-full max-w-[1440px] items-end justify-between gap-4 px-1">
            <div>
              <SectionKicker label={kicker} />
              <h2 className="mt-1 sm-display text-[clamp(1.5rem,2.4vw,2.15rem)] text-site-ink">
                {headline}
              </h2>
            </div>
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-site-ink-muted tabular-nums">
              {hasPassedGate
                ? 'VR KIT'
                : `${String(displayIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`}
            </span>
          </div>
        )}

        {/* Pure White Architectural Hallway Viewport + Open-Gate Live Full-Page Headset Reveal */}
        <div className="relative mx-auto flex-1 w-full max-w-[1520px] overflow-hidden rounded-[18px] sm:rounded-[26px] border border-site-border bg-white shadow-[0_14px_34px_-18px_rgba(22,50,79,0.12)]">
          {/* LAYER 0 (BEHIND THE OPEN GATE): LIVE STANDALONE VR HEADSET CHAMBER */}
          <div
            ref={destinationWrapRef}
            style={
              {
                transform: 'scale(0.9)',
                transformOrigin: 'center center',
                '--hs-content': '0',
              } as CSSProperties
            }
            className="absolute inset-0 z-0 flex h-full w-full items-center justify-center overflow-hidden bg-site-surface"
          >
            <div className="h-full w-full">
              {doorwayDestination ?? (
                <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-gradient-to-b from-site-card via-site-canvas to-site-surface px-6 text-center">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-site-accent">
                    Expanding VR library
                  </p>
                  <h3 className="mt-2 font-display text-[clamp(1.6rem,3.4vw,2.8rem)] font-normal text-site-ink">
                    Inside one standalone wireless headset.
                  </h3>
                </div>
              )}
            </div>

            <div
              ref={destinationMistRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0"
            />
          </div>

          {/* LAYER 1 (FOREGROUND): TRANSPARENT WEBGL HALLWAY CORRIDOR */}
          <div
            ref={canvasLayerRef}
            className="absolute inset-0 z-10 h-full w-full touch-pan-y"
          >
            <div
              ref={canvasMountRef}
              className="h-full w-full touch-pan-y"
              role="region"
              aria-label="Interactive 3D hallway gallery with floating VR sessions"
            />
          </div>

          {/* LAYER 2: CALM EDITORIAL HUD & INTERNAL GALLERY CONTROLS */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-site-ink/10"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-site-accent"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          {/* Top Combined Non-Overlapping HUD Row (positioned below floating navbar safe-zone) */}
          <div className="pointer-events-none absolute inset-x-3 top-[78px] z-20 flex items-center justify-between gap-2 sm:inset-x-5 sm:top-[84px]">
            <div className="flex min-w-0 items-center gap-2">
              {hasPassedGate ? (
                <button
                  type="button"
                  onClick={() => jumpToWorld(count - 1)}
                  className="pointer-events-auto inline-flex min-w-0 items-center gap-1.5 rounded-[6px] border border-site-border bg-white/95 px-2.5 sm:px-3.5 py-1.5 font-mono text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.14em] text-site-ink shadow-[0_6px_18px_rgba(22,50,79,0.08)] transition-colors hover:bg-white hover:text-site-accent cursor-pointer"
                >
                  <ArrowLeft className="h-3 w-3 shrink-0" />
                  <span className="truncate">Step back into hallway</span>
                </button>
              ) : atDoorway ? (
                <div className="min-w-0 max-w-full rounded-[6px] border border-site-border bg-white/95 px-2.5 sm:px-3.5 py-1.5 shadow-[0_6px_18px_rgba(22,50,79,0.07)]">
                  <span className="block truncate font-mono text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.16em] tabular-nums text-site-warm">
                    Approaching Gate · VR Kit
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onInspectEnvironment(activeEnv)}
                  className="pointer-events-auto inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-[6px] border border-site-border bg-white/95 px-2.5 sm:px-3.5 py-1.5 shadow-[0_6px_18px_rgba(22,50,79,0.07)] transition-colors hover:border-site-primary/35 hover:bg-white cursor-pointer"
                >
                  <span className="truncate font-mono text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.12em] sm:tracking-[0.16em] tabular-nums text-site-accent">
                    {activeEnv.index} / {String(count).padStart(2, '0')} · {activeEnv.condition}
                  </span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-site-ink-muted" />
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="pointer-events-auto inline-flex items-center gap-1 rounded-[6px] border border-site-border bg-white/95 p-1 shadow-[0_6px_18px_rgba(22,50,79,0.08)]">
                <button
                  type="button"
                  onClick={handleStepPrev}
                  disabled={!hasPassedGate && activeIndex === 0}
                  aria-label="Previous VR module in hallway"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] text-site-ink transition-colors hover:bg-site-surface disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <div className="hidden items-center gap-1 px-1 sm:flex">
                  {environments.map((env, idx) => {
                    const isCurrent = !hasPassedGate && displayIndex === idx;
                    return (
                      <button
                        key={env.id}
                        type="button"
                        onClick={() => jumpToWorld(idx)}
                        aria-label={`Jump to ${env.condition}`}
                        title={env.condition}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          isCurrent
                            ? 'w-4 bg-site-primary'
                            : 'w-1.5 bg-site-ink/25 hover:bg-site-ink/55'
                        }`}
                      />
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleStepNext}
                  aria-label={
                    hasPassedGate
                      ? 'Restart hallway gallery'
                      : 'Next VR module in hallway'
                  }
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[4px] text-site-ink transition-colors hover:bg-site-surface cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {!hasPassedGate && (
                <button
                  type="button"
                  onClick={() => goToBeat(2)}
                  className="pointer-events-auto hidden sm:inline-flex h-9 items-center gap-1 rounded-[6px] border border-site-border bg-white/95 px-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-site-ink shadow-[0_6px_18px_rgba(22,50,79,0.08)] transition-colors hover:bg-white hover:text-site-accent cursor-pointer"
                >
                  <span>VR Kit</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          {!hasPassedGate && (
            <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-20 sm:bottom-4 sm:left-5">
              <span className="inline-flex items-center rounded-[6px] border border-site-border bg-white/92 px-2.5 py-1 text-[10px] sm:text-[11px] font-medium text-site-accent shadow-[0_6px_16px_rgba(22,50,79,0.07)] backdrop-blur-sm">
                + More VR modules being added in upcoming updates
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
