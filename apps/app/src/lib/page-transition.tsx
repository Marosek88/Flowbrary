import { createContext, useContext, useMemo, useRef, type ReactNode } from 'react';
import { Easing, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

type WelcomeExit = () => Promise<void>;

type PageTransition = {
  /** Opacity of a tab page's content (everything but its header logo); 1 when not arriving. */
  pageOpacity: SharedValue<number>;
  /** The welcome screen registers its exit animation here while it is mounted. */
  setWelcomeExit: (exit: WelcomeExit | null) => void;
  /**
   * Plays the welcome screen's exit, then calls `go` and fades the new page in. Returns false
   * when there is no exit to play, so the caller navigates the usual way.
   */
  leaveWelcome: (go: () => void) => boolean;
  /** Between tabs: fades the page out quickly, calls `go`, then fades the new page in. */
  switchTab: (go: () => void) => void;
  /** A tab page calls this when it is on screen; the waiting fade-in starts then. */
  pageArrived: () => void;
  /** From any page back to the welcome screen: the page fades out, then `go` is called and the
   * welcome screen plays its exit in reverse (the logo flies back from the corner). */
  goHome: (go: () => void) => void;
  /** True while a trip back home is on its way; the welcome screen starts from the corner then. */
  isReturning: () => boolean;
  /** The welcome screen takes the trip over: clears the flag, and puts the pages back to visible. */
  takeReturn: () => boolean;
};

const PageTransitionContext = createContext<PageTransition | null>(null);

const fadeIn = { duration: 320 };
const quickOut = { duration: 110, easing: Easing.in(Easing.quad) };
const homeOut = { duration: 220, easing: Easing.in(Easing.quad) };
const quickIn = { duration: 200, easing: Easing.out(Easing.quad) };

// Coordinates moving between pages. From the welcome screen, it flies its logo into the header
// corner and fades the rest out, then the chosen page fades in around the logo. Between tabs, the
// page quickly fades out and the next fades in; the header logo stays put throughout.
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const pageOpacity = useSharedValue(1);
  const exitRef = useRef<WelcomeExit | null>(null);
  const busyRef = useRef(false);
  const returningRef = useRef(false);
  // Set while the next page is on its way. The fade-in starts when that page reports it is on
  // screen, so a page that takes a moment to load (on web, its code is fetched on first visit)
  // still fades in visibly instead of finishing its fade before it appears.
  const waitingRef = useRef<{
    timing: typeof fadeIn;
    fallback: ReturnType<typeof setTimeout>;
  } | null>(null);

  const value = useMemo<PageTransition>(() => {
    const arrive = () => {
      const waiting = waitingRef.current;
      if (!waiting) return;
      waitingRef.current = null;
      clearTimeout(waiting.fallback);
      pageOpacity.set(withTiming(1, waiting.timing));
    };
    const leaveForHome = (go: () => void) => {
      returningRef.current = true;
      busyRef.current = false;
      go();
    };
    const awaitPage = (timing: typeof fadeIn) => {
      pageOpacity.set(0);
      if (waitingRef.current) clearTimeout(waitingRef.current.fallback);
      // Pages that are not tab pages (a room, say) never report; show them anyway.
      waitingRef.current = { timing, fallback: setTimeout(arrive, 600) };
    };

    return {
      pageOpacity,
      setWelcomeExit: (exit) => {
        exitRef.current = exit;
      },
      leaveWelcome: (go) => {
        const exit = exitRef.current;
        if (!exit) return false;
        if (busyRef.current) return true;
        busyRef.current = true;
        exit().then(() => {
          awaitPage(fadeIn);
          go();
          busyRef.current = false;
        });
        return true;
      },
      switchTab: (go) => {
        const next = () => {
          awaitPage(quickIn);
          go();
        };
        pageOpacity.set(
          withTiming(0, quickOut, (finished) => {
            if (finished) scheduleOnRN(next);
          }),
        );
      },
      // Waits a frame so the page has been drawn once before it starts to appear.
      pageArrived: () => {
        requestAnimationFrame(arrive);
      },
      goHome: (go) => {
        if (busyRef.current) return;
        busyRef.current = true;
        pageOpacity.set(
          withTiming(0, homeOut, (finished) => {
            if (finished) scheduleOnRN(leaveForHome, go);
          }),
        );
      },
      isReturning: () => returningRef.current,
      takeReturn: () => {
        const returning = returningRef.current;
        returningRef.current = false;
        // The pages are hidden behind the welcome screen by now; ready for the next arrival.
        pageOpacity.set(1);
        return returning;
      },
    };
  }, [pageOpacity]);

  return <PageTransitionContext.Provider value={value}>{children}</PageTransitionContext.Provider>;
}

export function usePageTransition() {
  const value = useContext(PageTransitionContext);
  if (!value) throw new Error('usePageTransition needs PageTransitionProvider (in AppTabs)');
  return value;
}
