import type { ComponentProps } from "react";
import { ArrowIcon } from "../Icons/Icons";
import { buttonClass } from "../Button/Button";

type ButtonLinkProps = Omit<ComponentProps<"a">, "className"> & {
  /** Only fixed addresses from our own code. Never pass one that comes from data. */
  href: string;
  /** The same two looks as Button. */
  variant?: "primary" | "secondary";
  size?: "fit";
};

/**
 * A link that looks like a Button. Use it to go somewhere, and Button to do
 * something, so screen readers announce the right thing. It shares the styles of
 * Button, so both always look the same.
 */
export function ButtonLink({ variant = "primary", size, children, ...props }: ButtonLinkProps) {
  return (
    <a className={buttonClass(variant, size)} {...props}>
      {children}
      {variant === "primary" && !size && <ArrowIcon />}
    </a>
  );
}
