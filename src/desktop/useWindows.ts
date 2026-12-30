import { animateExit } from "./windowMotion";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useDestination } from "../shared/destination";
import type { AppId } from "./apps";
function focusWindow(id: AppId) {
  const frame = document.querySelector<HTMLElement>(
    'article[data-app="' + id + '"]',
  );
  if (frame && !frame.contains(document.activeElement))
    frame.focus({ preventScroll: true });
}

export function useWindows() {
  const route = useDestination();
  const location = useLocation();
  const navigate = useNavigate();
  const paths = useRef<Partial<Record<AppId, string>>>({});
  const initial = () => initialWindows(route.app);
  const [running, setRunning] = useState<AppId[]>(initial);
  const [visible, setVisible] = useState<AppId[]>(initial);
  const [snapshot, remember] = useState<AppId[]>([]);
  const active = visible.at(-1);
  const stack = useRef(visible);
  useLayoutEffect(() => {
    stack.current = visible;
  }, [visible]);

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
      if (close) delete paths.current[id];
      if (close) setRunning((ids) => ids.filter((i) => i !== id));
    });
    if (animation) exits.current.set(id, animation);
  }
  function toggleDesktop() {
    if (snapshot.length) {
      snapshot.forEach(cancelExit);
      setVisible(snapshot);
      visit(snapshot.at(-1), true);
      remember([]);
      return;
    }
    const ids = visible.filter((id) => !exits.current.has(id));
    remember(ids);
    ids.forEach((id) => dismiss(id));
  }
  function visit(id?: AppId, replace = false) {
    const path = id ? (paths.current[id] ?? "/" + id) : "/";
    if (path !== window.location.pathname) navigate(path, { replace });
  }
  function open(id: AppId) {
    if (active !== id || route.app !== id) visit(id);
    cancelExit(id);
    activate(id);
  }
  function activate(id: AppId) {
    if (snapshot.length) remember([]);
    setRunning((ids) => (ids.includes(id) ? ids : [...ids, id]));
    setVisible((ids) =>
      ids.at(-1) === id ? ids : [...ids.filter((i) => i !== id), id],
    );
  }
  function launch(id: AppId) {
    flushSync(() => open(id));
    focusWindow(id);
  }
  // Normalize old hash links without adding an extra Back step.
  useEffect(() => {
    if (location.pathname !== route.path || location.hash.startsWith("#/")) {
      navigate(route.path + location.search, { replace: true });
    }
  }, [location, navigate, route.path]);
  const home = route.path === "/" && !location.state?.desktop;
  // Back, Forward and in-app links can change the active app without a dock click.
  const [lastKey, rememberKey] = useState(location.key);
  if (lastKey !== location.key) {
    rememberKey(location.key);
    if (route.app && active !== route.app) {
      activate(route.app);
    } else if (home) {
      const defaults = initialWindows();
      setRunning((ids) => [...new Set([...ids, ...defaults])]);
      setVisible(defaults);
      remember([]);
    }
  }
  useLayoutEffect(() => {
    if (route.app) {
      paths.current[route.app] = route.path;
      cancelExit(route.app);
    } else if (home) initialWindows().forEach(cancelExit);
  }, [location.key, route, home]);
  useLayoutEffect(() => {
    if (!route.app || route.app !== active) return;
    focusWindow(active);
  }, [active, route.app]);
  function toggleDockWindow(id: AppId) {
    if (active === id && !exits.current.has(id)) dismiss(id);
    else launch(id);
  }
  function minimize(id: AppId) {
    if (stack.current.at(-1) === id) {
      const next = stack.current
        .filter((other) => other !== id && !exits.current.has(other))
        .at(-1);
      const path = next ? (paths.current[next] ?? "/" + next) : "/";
      navigate(path, { replace: true, state: { desktop: true } });
    }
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
function initialWindows(target?: AppId): AppId[] {
  const initial: AppId[] = matchMedia(
    "(max-width:700px) and (orientation:portrait) and (max-height:779px)",
  ).matches
    ? ["about"]
    : ["activity", "about"];
  return target ? [...initial.filter((id) => id !== target), target] : initial;
}
