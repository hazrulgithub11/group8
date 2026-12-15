import { cn } from "@/lib/utils";

export function QuestionLabel({
  n,
  children,
  htmlFor,
  errorId,
  engine,
}: {
  n: string;
  children: React.ReactNode;
  htmlFor?: string;
  errorId?: string;
  /** Marks questions the pricing engine uses today. */
  engine?: boolean;
}) {
  const Tag = htmlFor ? "label" : "p";
  return (
    <div className="relative pl-12">
      <span
        aria-hidden
        className="pointer-events-none absolute -top-3 left-0 text-[2.4rem] leading-none font-bold tracking-tighter text-brand/25 select-none"
      >
        {n}
      </span>
      <Tag
        htmlFor={htmlFor}
        className="relative block text-[1.05rem] font-semibold"
        {...(errorId ? { "aria-describedby": errorId } : {})}
      >
        {children}
        {engine && (
          <span className="ml-2 inline-block translate-y-[-1px] rounded-full bg-brand-soft px-2 py-0.5 text-[0.65rem] font-bold tracking-wide text-brand uppercase">
            Prices quote
          </span>
        )}
      </Tag>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm text-destructive">
      {message}
    </p>
  );
}

export function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1.5 text-xs text-muted-foreground">{children}</p>;
}

export function ChoiceGrid<T extends string>({
  name,
  value,
  onChange,
  options,
  columns = 2,
  invalid,
}: {
  name: string;
  value: T | null;
  onChange: (v: T) => void;
  options: { value: T; label: string; hint?: string }[];
  columns?: 2 | 3;
  invalid?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={name}
      className={cn(
        "mt-4 grid gap-2.5",
        columns === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2",
      )}
    >
      {options.map(({ value: option, label, hint }, i) => {
        const selected = value === option;
        const tilt = i % 3 === 0 ? "-rotate-[0.4deg]" : i % 3 === 1 ? "rotate-[0.55deg]" : "";
        return (
          <label
            key={option}
            className={cn(
              "relative cursor-pointer rounded-[1.1rem] border-[1.5px] px-3.5 py-3 transition has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
              tilt,
              selected
                ? "border-brand bg-brand text-white shadow-[0_10px_22px_-12px_rgb(20_16_223/0.8)]"
                : "border-border bg-background hover:border-brand/40",
              invalid && !selected && "border-destructive/50",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={selected}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            <span className="block text-[0.95rem] leading-tight font-semibold">{label}</span>
            {hint && (
              <span
                className={cn("mt-0.5 block text-xs", selected ? "text-white/75" : "text-muted-foreground")}
              >
                {hint}
              </span>
            )}
          </label>
        );
      })}
    </div>
  );
}

export function YesNoToggle({
  label,
  value,
  onChange,
  yesLabel = "Yes",
  noLabel = "No",
}: {
  label: string;
  value: boolean | null;
  onChange: (v: boolean) => void;
  yesLabel?: string;
  noLabel?: string;
}) {
  return (
    <div role="group" aria-label={label} className="mt-4 flex gap-2">
      {[
        { v: true as const, text: yesLabel },
        { v: false as const, text: noLabel },
      ].map(({ v, text }) => {
        const selected = value === v;
        return (
          <button
            key={String(v)}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(v)}
            className={cn(
              "flex-1 rounded-full py-2.5 text-sm font-semibold transition",
              selected ? "bg-brand text-white" : "bg-muted text-foreground hover:bg-brand-soft",
            )}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}

export function MultiTick<T extends string>({
  label,
  values,
  onChange,
  options,
}: {
  label: string;
  values: T[];
  onChange: (next: T[]) => void;
  options: { value: T; label: string }[];
}) {
  function toggle(option: T) {
    if (values.includes(option)) {
      onChange(values.filter((v) => v !== option));
    } else {
      onChange([...values, option]);
    }
  }

  return (
    <div role="group" aria-label={label} className="mt-4 flex flex-wrap gap-2">
      {options.map(({ value, label: text }) => {
        const selected = values.includes(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={selected}
            onClick={() => toggle(value)}
            className={cn(
              "rounded-full px-3.5 py-2 text-sm font-semibold transition",
              selected ? "bg-brand text-white" : "bg-muted text-foreground hover:bg-brand-soft",
            )}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}

export function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="mt-2 w-full rounded-[1.1rem] border-[1.5px] border-border bg-background px-4 py-3 text-[0.95rem] outline-none transition focus:border-brand"
      />
    </div>
  );
}

export function MoneyField({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: number;
  onChange: (v: number) => void;
  invalid?: boolean;
}) {
  return (
    <div
      className={cn(
        "mt-4 flex items-baseline gap-2 border-b-[1.5px] pb-1 focus-within:border-brand",
        invalid ? "border-destructive" : "border-brand/30",
      )}
    >
      <span className="text-lg font-semibold text-muted-foreground">RM</span>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        aria-invalid={invalid}
        value={value ? value.toLocaleString("en-MY") : ""}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "").slice(0, 10)))}
        placeholder="0"
        className="w-full min-w-0 bg-transparent text-[1.6rem] font-bold tabular-nums outline-none"
      />
    </div>
  );
}
