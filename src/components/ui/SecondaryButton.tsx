import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import hoverStyles from "./ButtonHover.module.css";
import styles from "./SecondaryButton.module.css";

type SecondaryButtonProps = { children: ReactNode } & (
  | { href: string; rel?: string; target?: string }
  | ({ href?: never } & Pick<ComponentPropsWithoutRef<"button">, "onClick" | "aria-controls" | "aria-haspopup">)
);

export default function SecondaryButton(props: SecondaryButtonProps) {
  const className = `${styles.button} ${hoverStyles.buttonHover}`;
  const content = <span className={hoverStyles.content}>{props.children}</span>;

  if (props.href === undefined) {
    return (
      <button
        className={className}
        type="button"
        onClick={props.onClick}
        aria-controls={props["aria-controls"]}
        aria-haspopup={props["aria-haspopup"]}
      >
        {content}
      </button>
    );
  }

  return (
    <Link className={className} href={props.href} rel={props.rel} target={props.target}>
      {content}
    </Link>
  );
}
