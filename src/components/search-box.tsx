"use client";

import type { Route } from "next";
import Form from "next/form";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState, type FocusEvent, type KeyboardEvent } from "react";
import {
  hasSearchableQuery,
  matchSuggestions,
  suggestionCountLabel,
  type Suggestion,
  type SuggestionKind,
} from "@/lib/suggestions";
import { ACCENT_BUTTON_CLASS } from "./ui-classes";

const NO_ACTIVE_OPTION = -1;

const OPTION_BASE_CLASS =
  "flex cursor-pointer items-center justify-between gap-3 rounded-chip px-3 py-2 text-sm";

/**
 * The list is unbounded in item count (the catalogue can grow past MAX_SUGGESTIONS later), and
 * this component is mounted on a page that cannot itself grow (the home hero is `h-dvh`, exactly
 * one viewport, no page scroll) as well as on pages that can. `max-h-(--search-panel-max-h)` +
 * its own `overflow-y-auto` makes the panel self-contained everywhere: it never asks the document
 * for space, it scrolls its own rows once they exceed the shared bound declared in globals.css —
 * the same bound the home hero reserves room for below the search box.
 */
const PANEL_CLASS =
  "absolute left-0 top-full z-10 mt-1 max-h-(--search-panel-max-h) w-full overflow-y-auto rounded-card border border-border bg-surface p-1 text-left shadow-sm";

/** Every string reaches the client as a prop: no content module is pulled into the bundle. */
export type SearchBoxCopy = {
  label: string;
  placeholder: string;
  submit: string;
  noSuggestions: string;
  kindLabels: Record<SuggestionKind, string>;
};

type SearchBoxProps = {
  action: Route;
  suggestions: readonly Suggestion[];
  copy: SearchBoxCopy;
  /** Seeded from the URL by the server; a new one remounts the component through its key. */
  initialQuery: string;
};

/**
 * Search input backed by a client-side suggestion list. The surrounding `<Form>` keeps
 * the plain GET submission working without JavaScript; the listbox is the enhancement.
 */
export function SearchBox({ action, suggestions, copy, initialQuery }: SearchBoxProps) {
  const router = useRouter();
  const inputId = useId();
  const listboxId = useId();

  const [query, setQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(NO_ACTIVE_OPTION);

  const matches = useMemo(
    () => matchSuggestions(suggestions, query),
    [suggestions, query],
  );

  const isPanelVisible = isOpen && hasSearchableQuery(query);
  const options = isPanelVisible ? matches : [];
  const activeSuggestion = isPanelVisible ? matches[activeIndex] : undefined;

  function closePanel() {
    setIsOpen(false);
    setActiveIndex(NO_ACTIVE_OPTION);
  }

  function select(suggestion: Suggestion) {
    closePanel();
    router.push(suggestion.href);
  }

  function moveActiveOption(offset: number) {
    if (matches.length === 0) {
      return;
    }

    setIsOpen(true);
    setActiveIndex((current) => {
      const next = current + offset;

      if (next < 0) {
        return matches.length - 1;
      }

      return next >= matches.length ? 0 : next;
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveActiveOption(event.key === "ArrowDown" ? 1 : -1);
      return;
    }

    if (event.key === "Escape") {
      closePanel();
      return;
    }

    // Enter without a highlighted option falls through to the form: full search on /work.
    if (event.key === "Enter" && activeSuggestion !== undefined) {
      event.preventDefault();
      select(activeSuggestion);
    }
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      closePanel();
    }
  }

  return (
    <div className="relative w-full" onBlur={handleBlur}>
      <Form action={action} className="flex flex-wrap items-end gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <label htmlFor={inputId} className="sr-only">
            {copy.label}
          </label>
          <input
            id={inputId}
            type="search"
            name="q"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-expanded={options.length > 0}
            aria-controls={listboxId}
            aria-activedescendant={
              activeSuggestion !== undefined ? `${listboxId}-${activeIndex}` : undefined
            }
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(NO_ACTIVE_OPTION);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={copy.placeholder}
            className="min-h-11 w-full min-w-0 rounded-card border border-border bg-background px-4 py-2 text-foreground transition-colors duration-150 placeholder:text-muted hover:border-accent"
          />
        </div>

        <button type="submit" className={ACCENT_BUTTON_CLASS}>
          {copy.submit}
        </button>
      </Form>

      <p role="status" className="sr-only">
        {options.length > 0 ? suggestionCountLabel(options.length) : ""}
      </p>

      <div className={isPanelVisible ? PANEL_CLASS : "hidden"}>
        {isPanelVisible && matches.length === 0 && (
          <p role="status" className="px-3 py-2 text-sm text-muted">
            {copy.noSuggestions}
          </p>
        )}

        <ul id={listboxId} role="listbox" aria-label={copy.label}>
          {options.map((suggestion, index) => (
            <li
              key={suggestion.id}
              id={`${listboxId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              // Mouse down would blur the input and close the panel before the click lands.
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => select(suggestion)}
              className={`${OPTION_BASE_CLASS} ${index === activeIndex ? "bg-background" : ""}`}
            >
              <span className="text-foreground">{suggestion.label}</span>
              <span className="shrink-0 text-xs text-muted">
                {copy.kindLabels[suggestion.kind]} · {suggestion.hint}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
