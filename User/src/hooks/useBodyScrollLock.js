import { useEffect } from "react";

export default function useBodyScrollLock(locked) {
  useEffect(() => {
    if (!locked) return undefined;

    const body = document.body;
    const root = document.documentElement;
    const previousStyles = {
      bodyOverflow: body.style.overflow,
      bodyPaddingRight: body.style.paddingRight,
      rootOverflow: root.style.overflow,
    };

    const scrollbarWidth = Math.max(0, window.innerWidth - root.clientWidth);
    const currentPadding = Number.parseFloat(getComputedStyle(body).paddingRight) || 0;
    if (scrollbarWidth) body.style.paddingRight = `${currentPadding + scrollbarWidth}px`;
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    const preventBackgroundTouch = (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest(".video-details, .video-switch-copy, .awareness-modal-copy"))
        return;
      event.preventDefault();
    };
    document.addEventListener("touchmove", preventBackgroundTouch, {
      passive: false,
    });

    return () => {
      body.style.overflow = previousStyles.bodyOverflow;
      body.style.paddingRight = previousStyles.bodyPaddingRight;
      root.style.overflow = previousStyles.rootOverflow;
      document.removeEventListener("touchmove", preventBackgroundTouch);
    };
  }, [locked]);
}
