"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Alert } from "@/components/Alert/Alert";
import { Button } from "@/components/Button/Button";
import { Card } from "@/components/Card/Card";
import { IconButton } from "@/components/IconButton/IconButton";
import { EyeIcon, LockIcon, MailIcon } from "@/components/Icons/Icons";
import { TextField } from "@/components/TextField/TextField";
import { requestLogin } from "../../client/requestLogin";
import { validateCredentials, type FieldErrors } from "../../client/validateCredentials";
import styles from "./LoginForm.module.css";

/**
 * The sign-in card: both fields, the button and every error message.
 *
 * It only handles what is on screen. Checking the fields is in
 * validateCredentials.ts, and calling the server is in requestLogin.ts.
 *
 * The browser keeps the typed text and refs read it on submit. That way text
 * filled in by a password manager before React has loaded is not lost.
 */
export function LoginForm() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  // True while a login is being sent. Used to block a second submit.
  const sendingRef = useRef(false);
  // The same fact as state, because changing a ref does not redraw the button.
  const [sending, setSending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // fieldErrors go under each field. formError is the server's answer, above the fields.
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");

  /**
   * Runs when the form is submitted, by the button or the Enter key.
   *
   * 1. Stop if a login is already being sent.
   * 2. Check the fields. If one is wrong, show why and move the cursor to it.
   * 3. Send the login and hide the password if it was showing.
   * 4. On success go to /dashboard. On failure show the message, keep the
   *    email, clear the password and move the cursor there.
   */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const emailInput = emailRef.current;
    const passwordInput = passwordRef.current;
    // The ref blocks a second submit even before React re-renders the button.
    if (sendingRef.current || !emailInput || !passwordInput) return;

    const credentials = { email: emailInput.value.trim(), password: passwordInput.value };
    const errors = validateCredentials(credentials);
    setFieldErrors(errors);
    setFormError("");
    if (errors.email) return emailInput.focus();
    if (errors.password) return passwordInput.focus();

    sendingRef.current = true;
    setSending(true);
    setShowPassword(false);

    const error = await requestLogin(credentials);
    if (error === null) {
      // Stay in the sending state until the dashboard replaces this page.
      // replace() means the Back button does not return to the login form.
      router.replace("/dashboard");
      return;
    }

    passwordInput.value = "";
    passwordInput.focus();
    setFormError(error);
    setSending(false);
    sendingRef.current = false;
  }

  return (
    <Card aria-labelledby="login-heading">
      <h1 id="login-heading" className={styles.heading}>
        Sign in
      </h1>
      <p className={styles.intro}>Use the work account your administrator gave you.</p>

      {/* noValidate turns off the browser's own pop-ups so our messages show instead.
          method="post" keeps the password out of the URL if JavaScript has not loaded. */}
      <form className={styles.form} method="post" action="/api/login" onSubmit={handleSubmit} noValidate>
        {/* Always on the page, even when empty, so screen readers announce new text in it. */}
        <div role="alert">
          {formError && (
            <div className={styles.formError}>
              <Alert>{formError}</Alert>
            </div>
          )}
        </div>

        {/* Typing in a field removes its error. */}
        <div className={styles.fields}>
          <TextField
            ref={emailRef}
            id="email"
            name="email"
            label="Work email"
            icon={<MailIcon />}
            error={fieldErrors.email}
            type="email"
            autoComplete="username"
            placeholder="name@company.com"
            autoCapitalize="none"
            spellCheck={false}
            required
            onChange={() => setFieldErrors((current) => ({ ...current, email: undefined }))}
          />
          <TextField
            ref={passwordRef}
            id="password"
            name="password"
            label="Password"
            icon={<LockIcon />}
            error={fieldErrors.password}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            required
            onChange={() => setFieldErrors((current) => ({ ...current, password: undefined }))}
            action={
              <IconButton
                label={showPassword ? "Hide password" : "Show password"}
                aria-controls="password"
                onClick={() => setShowPassword((shown) => !shown)}
              >
                <EyeIcon crossed={showPassword} />
              </IconButton>
            }
          />
        </div>

        <div className={styles.submit}>
          <Button type="submit" loadingText={sending && "Signing in"}>
            Sign in
          </Button>
        </div>
      </form>

      <p className={styles.footer}>
        <span className={styles.footerQuestion}>No account, or locked out?</span> Ask your PayTrace administrator.
      </p>
    </Card>
  );
}
