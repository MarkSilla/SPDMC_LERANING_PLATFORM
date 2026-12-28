import { useEffect, useRef, useState } from "react";

export default function useFloatingSearch() {
  const searchRowRef = useRef(null);
  const [isSearchFloating, setIsSearchFloating] = useState(false);

  useEffect(() => {
    const updateFloatingState = () => {
      const searchRow = searchRowRef.current;
      if (!searchRow) return;

      const navOffset = Number.parseFloat(
        window
          .getComputedStyle(document.documentElement)
          .getPropertyValue("--spdmc-nav-offset"),
      ) || 0;
      const shouldFloat = searchRow.getBoundingClientRect().top < navOffset - 2;
      setIsSearchFloating((current) =>
        current === shouldFloat ? current : shouldFloat,
      );
    };

    updateFloatingState();
    window.addEventListener("scroll", updateFloatingState, { passive: true });
    window.addEventListener("resize", updateFloatingState);
    return () => {
      window.removeEventListener("scroll", updateFloatingState);
      window.removeEventListener("resize", updateFloatingState);
    };
  }, []);

  return { searchRowRef, isSearchFloating };
}
