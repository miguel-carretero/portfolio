import Image from "next/image";
import type { Ref } from "react";
import styles from "./TradeMindNotifications.module.css";

const assets = "/images/trademind/dashboard";
const messages = [
  {
    icon: "goal",
    title: "Your behavior score is improving",
    description: "Your score increased by 7 points this week. Keep it up!",
  },
  {
    icon: "hourglass",
    title: "A position worth revisiting",
    description: "Take a moment to reflect on your recent NVIDIA decision.",
  },
  {
    icon: "shield",
    title: "Your portfolio is concentrated",
    description: "Explore how your technology positions share similar market drivers.",
  },
];

type NotificationBellProps = {
  ref: Ref<HTMLButtonElement>;
  panelId: string;
  open: boolean;
  unread: boolean;
  hidden: boolean;
  onToggle: () => void;
};

export function NotificationBell({ ref, panelId, open, unread, hidden, onToggle }: NotificationBellProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={styles.bell}
      aria-label={unread ? "Notifications, unread" : "Notifications"}
      aria-expanded={open}
      aria-controls={panelId}
      hidden={hidden}
      onClick={onToggle}
    >
      <span className={styles.bellIcon}>
        <Image className={styles.ringer} src={`${assets}/notifications.png`} width={21} height={21} alt="" />
        {unread && <Image className={styles.badge} src={`${assets}/notification-dot.svg`} width={6} height={6} alt="" />}
      </span>
    </button>
  );
}

export function NotificationPanel({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  return (
    <section className={styles.panel} id={id} aria-labelledby={`${id}-title`} data-open={open} inert={!open}>
      <div className={styles.panelContent}>
        <div className={styles.heading}>
          <h3 id={`${id}-title`}>Notifications</h3>
          <button type="button" className={styles.close} aria-label="Close notifications" onClick={onClose}>
            <Image src={`${assets}/notification-close.svg`} alt="" width={24} height={24} />
          </button>
        </div>
        <ul className={styles.messages}>
          {messages.map(({ icon, title, description }) => (
            <li key={icon} className={styles.message}>
              <div className={styles.messageContent}>
                <span className={styles.messageIcon}>
                  <Image src={`${assets}/${icon}.png`} alt="" width={26} height={26} />
                </span>
                <div>
                  <h4>{title}</h4>
                  <p>{description}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
