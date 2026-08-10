import type { Route } from "next";
import Form from "next/form";
import { ACCENT_BUTTON_CLASS } from "./ui-classes";

type SearchFieldProps = {
  action: Route;
  /** Supplied by the caller: a Server Component cannot reach for useId. */
  inputId: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  hideLabel?: boolean;
};

export function SearchField({
  action,
  inputId,
  label,
  placeholder,
  submitLabel,
  hideLabel = false,
}: SearchFieldProps) {
  return (
    <Form action={action} className="flex flex-wrap items-end gap-3">
      <div className="flex flex-1 flex-col gap-1">
        <label htmlFor={inputId} className={hideLabel ? "sr-only" : "text-sm text-muted"}>
          {label}
        </label>
        <input
          id={inputId}
          type="search"
          name="q"
          placeholder={placeholder}
          className="min-h-11 w-full min-w-0 rounded-card border border-border bg-background px-4 py-2 text-foreground transition-colors duration-150 placeholder:text-muted hover:border-accent"
        />
      </div>

      <button type="submit" className={ACCENT_BUTTON_CLASS}>
        {submitLabel}
      </button>
    </Form>
  );
}
