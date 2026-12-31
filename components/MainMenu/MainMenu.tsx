"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { IconButton } from "../IconButton/IconButton";
import { CrossIcon, MenuIcon } from "../Icons/Icons";
import styles from "./MainMenu.module.css";

type MainMenuProps = {
  /** The pages this user may open. The server decides, and each page checks again. */
  items: { href: string; label: string }[];
};

/**
 * The menu of the signed-in pages. On a phone it opens from a button.
 *
 * It needs the browser for that button and for the address, which decides the
 * marked item. A page below another one, such as a report, marks its parent.
 */
export function MainMenu({ items }: MainMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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
    <nav ref={menuRef} className={styles.menu} aria-label="Main" onKeyDown={handleKeyDown} onBlur={handleBlur}>
      <div className={styles.toggle}>
        <IconButton
          label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <CrossIcon /> : <MenuIcon />}
        </IconButton>
      </div>
      <ul id="main-menu" className={open ? `${styles.list} ${styles.open}` : styles.list}>
        {items.map(({ href, label }) => {
          const isCurrent = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              {/* Private pages are loaded only when they are opened, not ahead of time. */}
              <Link
                className={styles.link}
                href={href}
                prefetch={false}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
