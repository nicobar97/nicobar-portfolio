import { flushSync } from "react-dom";
import type { AppId } from "./apps";
export function animateExit(id: AppId, close: boolean, commit: () => void) {
  const node = document.querySelector<HTMLElement>('[data-app="' + id + '"]');
  const icon = document.getElementById("dock-" + id);
  const finish = () => {
    const remaining = document.querySelector<HTMLElement>(
      'main > :is(.about,.activity):not([hidden],.full,.positioned,[data-app="' +
        id +
        '"])',
    );
    const restoreFocus = node?.contains(document.activeElement);
    const before = remaining?.getBoundingClientRect();
    flushSync(() => {
      commit();
    });
    if (restoreFocus) icon?.closest("button")?.focus({ preventScroll: true });
    if (
      !remaining ||
      !before?.width ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const after = remaining.getBoundingClientRect();
    const dx = before.x - after.x,
      dy = before.y - after.y;
    if (after.width && (dx || dy))
      remaining.animate(
        [{ translate: dx + "px " + dy + "px" }, { translate: "0px 0px" }],
        { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" },
      );
  };

  if (
    !node ||
    !icon ||
    !node.offsetWidth ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return finish();
  const from = node.getBoundingClientRect(),
    to = icon.getBoundingClientRect();
  const target =
    to.x +
    to.width / 2 -
    from.x -
    from.width / 2 +
    "px " +
    (to.y - from.y - from.height / 2) +
    "px";
  const animation = node.animate(
    [
      { opacity: 1, scale: "1", translate: "0px 0px" },
      {
        opacity: 0,
        scale: close ? ".88" : ".11",
        translate: close ? "0px 14px" : target,
      },
    ],
    {
      fill: "forwards",
      duration: close ? 165 : 295,
      easing: "cubic-bezier(.55,0,.8,.35)",
    },
  );
  animation.onfinish = () => {
    finish();
    animation.cancel();
  };
  return animation;
}
