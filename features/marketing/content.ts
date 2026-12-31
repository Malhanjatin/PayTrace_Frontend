/** Facts that more than one marketing component needs. */

/** The sections of the page in order. The id is also the address, such as /about. */
export const SECTIONS = [
  { id: "problem", label: "Problem" },
  { id: "product", label: "Product" },
  { id: "how-it-works", label: "How it works" },
  { id: "about", label: "About" },
  { id: "help", label: "Help" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

/** Looks up a section by its id. Returns undefined for any other text. */
export function findSection(id: string) {
  return SECTIONS.find((section) => section.id === id);
}

/** The address of the page these sections are on. The logo links to it. */
export const PAGE_ADDRESS = "/login";

/** The id of the sign-in form. The page sets it, and the header links to it. */
export const SIGN_IN_ID = "sign-in";

/** Where "Email us" goes. This is a placeholder: replace it before the site goes online. */
export const CONTACT_EMAIL = "your-email@example.com";
