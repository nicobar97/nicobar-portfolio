import type { CSSProperties } from "react";

type Props<T extends string> = {
  label: string;
  display: (value: T) => string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};
export default function SegmentedControl<T extends string>({
  label,
  display,
  options,
  value,
  onChange,
}: Props<T>) {
  const index = options.indexOf(value);
  return (
    <div
      className="segments"
      role="group"
      aria-label={label}
      style={
        { "--segments": options.length, "--selected": index } as CSSProperties
      }
    >
      {options.map((option, i) => (
        <button
          type="button"
          key={option}
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          onKeyDown={(e) => {
            const count = options.length;
            const next = (
              {
                ArrowLeft: (i + count - 1) % count,
                ArrowRight: (i + 1) % count,
                Home: 0,
                End: count - 1,
              } as Record<string, number>
            )[e.key];
            if (typeof next !== "number") return;
            e.preventDefault();
            e.currentTarget.parentElement
              ?.querySelectorAll("button")
              [next]?.focus();
            onChange(options[next]);
          }}
        >
          {display(option)}
        </button>
      ))}
    </div>
  );
}
