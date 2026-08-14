/** Filled call-to-action: the mailto buttons and the search submit. min-h-11 keeps the tap box >= 44px. */
export const ACCENT_BUTTON_CLASS =
  "inline-flex w-fit min-h-11 items-center justify-center rounded-chip bg-accent px-5 py-2 text-sm font-medium text-accent-foreground transition duration-(--duration-quick) ease-standard hover:brightness-110 active:brightness-95";

/** Secondary text link rendered inside running copy. */
export const INLINE_LINK_CLASS = "text-sm text-accent underline";

/** Link that is the whole value of a field: it inherits the size of its sibling values, so no size utility here. min-h-11 keeps the tap box >= 44px. */
export const VALUE_LINK_CLASS = "inline-flex min-h-11 items-center text-accent underline";

/** Standalone chrome link of the header and footer. min-h-11 keeps the tap box >= 44px. */
export const NAV_LINK_CLASS =
  "inline-flex min-h-11 items-center text-sm text-foreground transition-colors duration-(--duration-quick) ease-standard hover:text-accent";

/** Row of the left drawer, shared by the page links and the project links. */
export const DRAWER_LINK_CLASS =
  "flex min-h-11 items-center rounded-chip px-3 py-2 text-sm text-foreground transition-colors duration-(--duration-quick) ease-standard hover:bg-background hover:text-accent";
