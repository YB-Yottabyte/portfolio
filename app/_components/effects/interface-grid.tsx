import styles from "./interface-grid.module.css";

type InterfaceGridProps = {
  variant:
    | "about"
    | "news"
    | "education"
    | "skills"
    | "experience"
    | "projects"
    | "contact";
};

const FRAME_LABELS: Record<InterfaceGridProps["variant"], string> = {
  about: "01 / Profile",
  news: "02 / News",
  education: "03 / Education",
  skills: "04 / Capabilities",
  experience: "05 / Experience",
  projects: "06 / Selected work",
  contact: "07 / Contact",
};

export function InterfaceGrid({ variant }: InterfaceGridProps) {
  return (
    <div className={styles.layer} data-variant={variant} aria-hidden="true">
      <div className={styles.columns} />
      <div className={styles.frameLabel}>
        <span />
        <p>{FRAME_LABELS[variant]}</p>
        <i>12 col</i>
      </div>
      <div className={styles.axis}>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className={styles.palette}>
        <span />
        <span />
        <span />
      </div>
      <span className={`${styles.corner} ${styles.cornerTop}`} />
      <span className={`${styles.corner} ${styles.cornerBottom}`} />
    </div>
  );
}
