"use client";

import { useId } from "react";

export function Field({
  label,
  name,
  error,
  help,
  required,
  requiredLabel,
  optionalLabel,
  children,
  className = "",
}: {
  label: string;
  name: string;
  error?: string;
  help?: React.ReactNode;
  required?: boolean;
  requiredLabel?: string;
  optionalLabel?: string;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string; name: string; required?: boolean }) => React.ReactNode;
  className?: string;
}) {
  const id = `f-${name}`;
  const helpId = useId();
  const errId = `${id}-error`;
  const describedBy = [error ? errId : null, help ? helpId : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        <span>
          {label}
          {required && <span aria-hidden="true" className="text-blue"> *</span>}
        </span>
        {required ? <span className="sr-only">({requiredLabel})</span> : optionalLabel ? <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">{optionalLabel}</span> : null}
      </label>
      {children({ id, name, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, required })}
      {error && (
        <p id={errId} className="field-error" role="alert">
          {error}
        </p>
      )}
      {help && (
        <p id={helpId} className="field-help">
          {help}
        </p>
      )}
    </div>
  );
}

export function NotSure({ checked, onChange, label, name }: { checked: boolean; onChange: (v: boolean) => void; label: string; name: string }) {
  return (
    <label className="mt-2 inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink-2 select-none">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 appearance-none border border-line-strong bg-white/60 checked:border-blue checked:bg-blue checked:[background-image:url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2016%2016%22%3E%3Cpath%20d=%22M4%208.5l2.5%202.5L12%205%22%20stroke=%22white%22%20stroke-width=%221.8%22%20fill=%22none%22/%3E%3C/svg%3E')]"
      />
      {label}
    </label>
  );
}

export function Choices<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  error,
}: {
  name: string;
  legend: string;
  options: { value: T; label: string }[];
  value: T | "";
  onChange: (v: T) => void;
  error?: string;
}) {
  return (
    <fieldset aria-describedby={error ? `f-${name}-error` : undefined} id={`f-${name}`} tabIndex={-1}>
      <legend className="field-label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="choice">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
      {error && (
        <p id={`f-${name}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
