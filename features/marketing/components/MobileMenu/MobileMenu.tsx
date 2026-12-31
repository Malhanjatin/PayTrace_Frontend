"use client";

import { useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { IconButton } from "@/components/IconButton/IconButton";
import { CrossIcon, MenuIcon } from "@/components/Icons/Icons";
import { useCurrentSection } from "../../client/currentSection";
import { SECTIONS, SIGN_IN_ID } from "../../content";
import styles from "./MobileMenu.module.css";

/** The same links as in the header, and the form, which can be out of view here too. */
const LINKS = [
  ...SECTIONS.map(({ id, label }) => ({ id, label, href: `/${id}` })),
  { id: SIGN_IN_ID, label: "Sign in", href: `#${SIGN_IN_ID}` },
];

/**
 * The menu button for small screens and the list it opens. It needs the browser,
 * because the list has to close after a link is chosen.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const current = useCurrentSection();
  const menuRef = useRef<HTMLElement>(null);

  /** Escape closes the menu and puts the focus back on its button. */
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    menuRef.current?.querySelector("button")?.focus();
  }

  /** Closes the menu when the focus moves on to something outside it. */
  function handleBlur(event: FocusEvent) {
    if (event.relatedTarget && !menuRef.current?.contains(event.relatedTarget)) setOpen(false);
  }

  return (
    <nav ref={menuRef} aria-label="Menu" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <IconButton
        label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
      >
        {open ? <CrossIcon /> : <MenuIcon />}
      </IconButton>
      <ul id="mobile-menu" className={styles.list} hidden={!open}>
        {LINKS.map(({ id, label, href }) => (
          <li key={id}>
            <a
              className={styles.link}
              href={href}
              aria-current={id === current ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
