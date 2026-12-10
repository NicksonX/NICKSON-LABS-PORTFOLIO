import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

/** Shared form controls for the contact form and the CMS. */

export const controlClasses =
  "w-full rounded-control border border-line-strong bg-raised px-3 text-[15px] text-fg placeholder:text-fg-3/70 " +
  "transition-[border-color,background-color] duration-150 ease-soft hover:border-fg-3/40 " +
  "focus:border-accent/70 focus:bg-raised-2 focus:outline-none focus-visible:outline-none " +
  "aria-[invalid=true]:border-danger/70 disabled:opacity-60";

interface FieldProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({ id, label, hint, error, optional, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-sm text-fg-2">
        <span>{label}</span>
        {optional && <span className="text-label text-fg-3">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-label text-danger-fg">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-label text-fg-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string, hint?: boolean) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  error?: string;
  hasHint?: boolean;
}

export function Input({ id, error, hasHint, className, ...props }: InputProps) {
  return (
    <input
      id={id}
      name={props.name ?? id}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, error, hasHint)}
      className={cn(controlClasses, "h-11", className)}
      {...props}
    />
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  error?: string;
  hasHint?: boolean;
}

export function Textarea({ id, error, hasHint, className, rows = 5, ...props }: TextareaProps) {
  return (
    <textarea
      id={id}
      name={props.name ?? id}
      rows={rows}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, error, hasHint)}
      className={cn(controlClasses, "min-h-24 resize-y py-2.5 leading-6", className)}
      {...props}
    />
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  error?: string;
}

export function Select({ id, error, className, children, ...props }: SelectProps) {
  return (
    <select
      id={id}
      name={props.name ?? id}
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cn(controlClasses, "h-11 appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9", className)}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238c8c8c' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
      {...props}
    >
      {children}
    </select>
  );
}

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  id: string;
  label: string;
  description?: string;
}

/** A switch-styled checkbox. Submits "on" when checked, like a native checkbox. */
export function Switch({ id, label, description, className, ...props }: CheckboxProps) {
  return (
    <label htmlFor={id} className={cn("group flex cursor-pointer items-start gap-3", className)}>
      <span className="relative mt-0.5 inline-flex h-5 w-9 shrink-0">
        <input id={id} name={props.name ?? id} type="checkbox" className="peer sr-only" {...props} />
        <span className="absolute inset-0 rounded-full border border-line-strong bg-raised-2 transition-colors duration-150 ease-soft peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
        <span className="absolute left-0.5 top-0.5 size-4 rounded-full bg-fg-2 transition-[transform,background-color] duration-150 ease-soft peer-checked:translate-x-4 peer-checked:bg-accent-ink" />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-sm text-fg">{label}</span>
        {description && <span className="text-label text-fg-3">{description}</span>}
      </span>
    </label>
  );
}
