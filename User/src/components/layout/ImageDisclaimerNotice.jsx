import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/Short_Logo.png";

const persistentNoticeKey = "spdmc-image-disclaimer-dont-show-again";

function playNoticeTone() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return Promise.resolve(false);

  return new Promise((resolve) => {
    let context;
    let started = false;
    try {
      context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(740, context.currentTime);
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, context.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.16);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.onended = () => context.close();
      const startTone = () => {
        if (started) return;
        started = true;
        oscillator.start();
        oscillator.stop(context.currentTime + 0.17);
        resolve(true);
      };
      if (context.state === "running") startTone();
      else context.resume().then(startTone).catch(() => {
        context.close();
        resolve(false);
      });
    } catch {
      context?.close();
      resolve(false);
    }
  });
}

export default function ImageDisclaimerNotice() {
  const [visible, setVisible] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [entered, setEntered] = useState(false);
  const exitTimerRef = useRef(null);

  useEffect(() => {
    let shouldShow = true;
    try {
      const permanentlyDismissed = window.localStorage.getItem(persistentNoticeKey) === "true";
      shouldShow = !permanentlyDismissed;
    } catch {
      // Show the notice when browser storage is unavailable.
    }
    setVisible(shouldShow);
    if (!shouldShow) return undefined;

    let played = false;
    let pending = false;
    const attemptTone = async () => {
      if (played || pending) return;
      pending = true;
      played = await playNoticeTone();
      pending = false;
      if (played) {
        window.removeEventListener("pointerdown", attemptTone);
        window.removeEventListener("keydown", attemptTone);
      }
    };
    window.addEventListener("pointerdown", attemptTone);
    window.addEventListener("keydown", attemptTone);
    attemptTone();
    return () => {
      window.removeEventListener("pointerdown", attemptTone);
      window.removeEventListener("keydown", attemptTone);
    };
  }, []);

  useEffect(() => () => {
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    setEntered(false);
    const entryTimer = window.setTimeout(() => setEntered(true), 340);
    return () => window.clearTimeout(entryTimer);
  }, [visible]);

  const dismiss = () => {
    if (exiting) return;
    try {
      if (dontShowAgain) window.localStorage.setItem(persistentNoticeKey, "true");
    } catch {
      // Keep the notice dismissible if storage is unavailable.
    }
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => setVisible(false), 190);
  };

  if (!visible) return null;

  return (
    <aside
      className={`${exiting ? "image-disclaimer-exit " : entered ? "image-disclaimer-visible " : "image-disclaimer-enter "}fixed inset-x-0 bottom-0 z-[65] rounded-none border border-b-0 border-[#cfe0d0] bg-white px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] text-[#405146] shadow-[0_-10px_30px_rgba(20,60,40,0.18)] md:inset-x-auto md:bottom-5 md:right-5 md:w-[340px] md:border md:p-4 md:shadow-[0_10px_30px_rgba(20,60,40,0.2)]`}
      aria-label="Image disclaimer"
      role="note"
    >
      <div className="mb-3 flex items-center gap-2 border-b border-[#e7eee8] pb-2">
        <img className="size-8 shrink-0 rounded-md object-contain" src={logo} alt="" aria-hidden="true" />
        <p className="m-0 flex min-w-0 flex-col leading-tight">
          <strong className="text-sm font-semibold text-[#1F5E37]">SPDMC</strong>
          <span className="text-xs text-[#6e7a72]">Samuel P. Dizon Medical Clinic</span>
        </p>
      </div>
      <p className="m-0 text-[13px] leading-[1.5]">
        <strong className="font-semibold text-[#1F5E37]">Image disclaimer:</strong>{" "}
        Some images displayed on our{" "}
        <Link className="font-semibold text-[#1F5E37] underline decoration-[#1F5E37]/40 underline-offset-2 hover:decoration-[#1F5E37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F5E37]" to="/services">
          Services pages
        </Link>{" "}
        are sourced from free-to-use platforms such as Pexels and may include AI-generated visuals for illustrative purposes.
        <br />
        Thank you for your understanding.
      </p>
      <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-[13px] text-[#405146]">
        <input
          className="size-4 accent-[#1F5E37]"
          type="checkbox"
          checked={dontShowAgain}
          onChange={(event) => setDontShowAgain(event.target.checked)}
        />
        Don't show this again
      </label>
      <button
        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#1F5E37] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#17492b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F5E37]"
        type="button"
        disabled={exiting}
        onClick={dismiss}
      >
        I Understand
      </button>
    </aside>
  );
}
