"use client";

import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ButtonLink/ButtonLink";
import { SIGN_IN_ID } from "../../content";
import styles from "./SignInLink.module.css";

/**
 * The small "Sign in" button in the header. It appears when the form is scrolled
 * out of view and leads back to it. It needs the browser to know what is in view.
 */
export function SignInLink() {
  const [formIsVisible, setFormIsVisible] = useState(true);

  useEffect(() => {
    const form = document.getElementById(SIGN_IN_ID);
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormIsVisible(entry?.isIntersecting ?? true));
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  if (formIsVisible) return null;
  return (
    <div className={styles.signIn}>
      <ButtonLink variant="secondary" href={`#${SIGN_IN_ID}`}>
        Sign in
      </ButtonLink>
    </div>
  );
}
