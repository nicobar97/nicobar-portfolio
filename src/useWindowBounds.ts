import { useRef, useState, type CSSProperties, type PointerEvent } from "react";

export const edges = ["n", "ne", "e", "se", "s", "sw", "w", "nw"] as const;
type Direction = (typeof edges)[number] | "move";
type Bounds = { left: number; top: number; width: number; height: number };
const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

export function useWindowBounds() {
  const [bounds, setBounds] = useState<Bounds>();
  const gesture = useRef<
    | { start: Bounds; x: number; y: number; area: DOMRect; pointer: number }
    | undefined
  >(undefined);
  function bind(direction: Direction) {
    return {
      onPointerDown(e: PointerEvent<HTMLDivElement>) {
        if (
          !e.isPrimary ||
          e.button !== 0 ||
          e.target !== e.currentTarget ||
          matchMedia("(max-width:700px)").matches
        )
          return;
        const frame = e.currentTarget.parentElement!;
        const area = frame.parentElement!.getBoundingClientRect();
        const { x, y, width, height } = frame.getBoundingClientRect();
        gesture.current = {
          pointer: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          area,
          start: { left: x - area.left, top: y - area.top, width, height },
        };
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onLostPointerCapture() {
        gesture.current = undefined;
      },
      onPointerMove(e: PointerEvent<HTMLDivElement>) {
        const g = gesture.current;
        if (!g || e.pointerId !== g.pointer) return;
        const { start, area } = g;
        const dx = e.clientX - g.x,
          dy = e.clientY - g.y;
        let { left, top, width, height } = start;
        if (direction === "move") {
          left = clamp(left + dx, 0, area.width - width);
          top = clamp(top + dy, 0, area.height - height);
        } else {
          let right = left + width,
            bottom = top + height;
          const minHeight = Math.min(210, area.height);
          if (direction.includes("e"))
            right = clamp(right + dx, left + 340, area.width);
          if (direction.includes("w")) left = clamp(left + dx, 0, right - 340);
          if (direction.includes("s"))
            bottom = clamp(bottom + dy, top + minHeight, area.height);
          if (direction.includes("n"))
            top = clamp(top + dy, 0, bottom - minHeight);
          width = right - left;
          height = bottom - top;
        }
        setBounds({ left, top, width, height });
      },
    };
  }
  const style = bounds
    ? (Object.fromEntries(
        Object.entries(bounds).map(([key, value]) => [
          "--frame-" + key,
          value + "px",
        ]),
      ) as CSSProperties)
    : {};
  return { bind, style, positioned: !!bounds };
}
