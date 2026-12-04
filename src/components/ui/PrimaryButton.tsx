import Image from "next/image";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import hoverStyles from "./ButtonHover.module.css";
import styles from "./PrimaryButton.module.css";

type ButtonAction = Pick<
  ComponentPropsWithoutRef<"button">,
  "onClick" | "disabled" | "aria-expanded" | "aria-controls"
>;

type PrimaryButtonProps = { children: ReactNode } & (
  | { href: string }
  | ({ href?: never } & ButtonAction)
);

export default function PrimaryButton(props: PrimaryButtonProps) {
  const { children, href } = props;

  if (href === undefined) {
    const { disabled, onClick, "aria-expanded": expanded, "aria-controls": controls } = props;
    return (
      <button
        className={disabled ? styles.button : `${styles.button} ${hoverStyles.buttonHover}`}
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-expanded={expanded}
        aria-controls={controls}
      >
        <span className={hoverStyles.content}>{children}</span>
      </button>
    );
  }

  return (
    <a className={`${styles.button} ${hoverStyles.buttonHover}`} href={href} download>
      <span className={hoverStyles.content}>{children}</span>
      <Image
        className={hoverStyles.content}
        src="/images/portfolio/hero-download-icon.png"
        alt=""
        width={20}
        height={20}
        aria-hidden="true"
      />
    </a>
  );
}
