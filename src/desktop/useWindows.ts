import { animateExit } from "./windowMotion";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { destination } from "../shared/destination";
import type { AppId } from "./apps";
export function useWindows() {
  const [running, setRunning] = useState<AppId[]>(initialWindows);
  const [visible, setVisible] = useState<AppId[]>(initialWindows);
  const [snapshot, remember] = useState<AppId[]>([]);
  const active = visible.at(-1);

  const exits = useRef(new Map<AppId, Animation>());
  function cancelExit(id: AppId) {
    const previous = exits.current.get(id);
    if (previous) previous.onfinish = null;
    previous?.cancel();
    exits.current.delete(id);
  }
  function dismiss(id: AppId, close = false) {
    cancelExit(id);
    const animation = animateExit(id, close, () => {
      exits.current.delete(id);
      minimize(id);
      if (close) setRunning((ids) => ids.filter((i) => i !== id));
    });
    if (animation) exits.current.set(id, animation);
  }
  function toggleDesktop() {
    if (snapshot.length) {
      snapshot.forEach(cancelExit);
      setVisible(snapshot);
      remember([]);
      return;
    }
    const ids = visible.filter((id) => !exits.current.has(id));
    remember(ids);
    ids.forEach((id) => dismiss(id));
  }
  function open(id: AppId) {
    if (snapshot.length) remember([]);
    cancelExit(id);
    setRunning((ids) => (ids.includes(id) ? ids : [...ids, id]));
    setVisible((ids) =>
      ids.at(-1) === id ? ids : [...ids.filter((i) => i !== id), id],
    );
  }
  function launch(id: AppId) {
    flushSync(() => open(id));
    const frame = document.querySelector<HTMLElement>(
      'article[data-app="' + id + '"]',
    );
    if (frame && !frame.contains(document.activeElement))
      frame.focus({ preventScroll: true });
  }
  const follow = useEffectEvent(() => {
    const target = destination();
    if (target) launch(target.app);
  });
  useEffect(() => {
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  function toggleDockWindow(id: AppId) {
    if (active === id && !exits.current.has(id)) dismiss(id);
    else launch(id);
  }
  function minimize(id: AppId) {
    if (destination()?.app === id)
      history.replaceState(null, "", location.pathname + location.search);
    setVisible((ids) => ids.filter((i) => i !== id));
  }
  return {
    running,
    visible,
    snapshot,
    active,
    launch,
    open,
    dismiss,
    toggleDesktop,
    toggleDockWindow,
  };
}
function initialWindows(): AppId[] {
  const target = destination();
  const initial: AppId[] = matchMedia(
    "(max-width:700px) and (orientation:portrait) and (max-height:779px)",
  ).matches
    ? ["about"]
    : ["activity", "about"];
  return target ? [...initial, target.app] : initial;
}
