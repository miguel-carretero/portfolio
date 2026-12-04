import Image from "next/image";
import styles from "./TradeMindDashboard.module.css";

export default function TradeMindPositionLogo({ logo, className }: { logo: string; className?: string }) {
  return (
    <span className={className ? `${styles.positionLogo} ${className}` : styles.positionLogo} data-logo={logo}>
      <span className={styles.positionLogoImage}>
        <Image src={`/images/trademind/dashboard/${logo}.png`} alt="" fill sizes="40px" />
      </span>
    </span>
  );
}
