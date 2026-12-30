import { useUI } from "../shared/i18n";
import { WindowContent } from "./WindowContent";
import { edges, useWindowBounds } from "./useWindowBounds";
import { useRef, useState } from "react";
import { Minus, Maximize2, X } from "lucide-react";
import type { apps, AppId } from "./apps";
import { flushSync } from "react-dom";
type App = (typeof apps)[number];
type Props = {
  app: App;
  active: boolean;
  layer: number;
  open: (id: AppId) => void;
  close: () => void;
  minimize: () => void;
};
export default function WindowFrame({
  app: { id, name: label, View },
  active,
  layer,
  open,
  close,
  minimize,
}: Props) {
  const { t } = useUI();
  const name = t(label);
  const [full, maximize] = useState(false);
  const { bind, style, positioned } = useWindowBounds();
  const frame = useRef<HTMLElement>(null);
  function resize() {
    const node = frame.current!;
    const before = node.getBoundingClientRect();
    flushSync(() => maximize(!full));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const after = node.getBoundingClientRect();
    node.animate(
      [
        {
          translate:
            before.x +
            before.width / 2 -
            after.x -
            after.width / 2 +
            "px " +
            (before.y + before.height / 2 - after.y - after.height / 2) +
            "px",
          scale:
            before.width / after.width + " " + before.height / after.height,
        },
        { translate: "0px 0px", scale: "1" },
      ],
      { duration: 310, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  }
  return (
    <article
      ref={frame}
      tabIndex={-1}
      data-app={id}
      aria-label={name}
      hidden={layer === 0}
      className={
        "window " +
        id +
        (active ? " active" : "") +
        (full ? " full" : positioned ? " positioned" : "")
      }
      style={{ ...style, zIndex: layer }}
      onPointerDown={() => !active && open(id)}
      onFocus={() => !active && open(id)}
    >
      <div
        className="title"
        onDoubleClick={(e) => {
          if (e.target === e.currentTarget) resize();
        }}
        {...(!full && bind("move"))}
      >
        <div className="controls">
          <button aria-label={t("Close %", name)} onClick={close}>
            <X />
          </button>
          <button aria-label={t("Minimize %", name)} onClick={minimize}>
            <Minus />
          </button>
          <button
            aria-label={t(full ? "Restore %" : "Maximize %", name)}
            onClick={resize}
          >
            <Maximize2 />
          </button>
        </div>
        {name}
      </div>
      <div
        className="content"
        lang={id === "terminal" || id === "about" ? "en" : undefined}
      >
        <WindowContent name={name}>
          <View active={active} open={open} close={close} />
        </WindowContent>
      </div>
      {!full &&
        edges.map((edge) => (
          <div
            key={edge}
            aria-hidden="true"
            className={"handle " + edge}
            {...bind(edge)}
          />
        ))}
    </article>
  );
}
