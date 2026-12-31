"use client";

import { useEffect } from "react";
import { keepAddressInStep, useCurrentSection } from "../../client/currentSection";
import { SECTIONS } from "../../content";
import styles from "./SectionLinks.module.css";

/**
 * The section links in the header. The link of the section being read is marked,
 * and the address follows. It needs the browser to know how far the page is scrolled.
 */
export function SectionLinks() {
  const current = useCurrentSection();
  useEffect(keepAddressInStep, []);

  return (
    <ul className={styles.links}>
      {SECTIONS.map(({ id, label }) => (
        <li key={id}>
          <a className={styles.link} href={`/${id}`} aria-current={id === current ? "location" : undefined}>
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
