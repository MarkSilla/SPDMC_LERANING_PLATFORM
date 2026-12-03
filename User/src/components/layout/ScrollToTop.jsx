import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const location = useLocation();

  useLayoutEffect(() => {
    if (location.state?.preserveScrollPosition) return;
    if (location.state?.backgroundLocation) return;
    window.scrollTo(0, 0);
  }, [location.pathname, location.search, location.state]);

  return null;
}
