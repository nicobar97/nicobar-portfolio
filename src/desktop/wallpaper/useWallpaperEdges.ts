import { useLayoutEffect, useRef } from "react";

// Resolve light-dark() in the SVG's own time-of-day color scheme.
export function useWallpaperEdges(phase: string) {
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    function sync() {
      if (!ref.current) return;
      const palette = getComputedStyle(ref.current);
      root.style.setProperty("--sky-edge", palette.color);
      root.style.setProperty("--ground-edge", palette.floodColor);
      if (theme) theme.content = palette.color;
    }
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["data-wall"] });
    return () => observer.disconnect();
  }, [phase]);
  return ref;
}
