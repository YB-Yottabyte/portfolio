import { FaEnvelope, FaFileLines, FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import { assetPath } from "@/app/_lib/asset-path";
import styles from "./contact-section.module.css";

const EMAIL = "sairithwik0108@gmail.com";
const RESUME_PATH = assetPath(
  "Sai%20Rithwik%20Kukunuri%20Resume.pdf",
);

const LINKS = [
  { label: "Email", href: `mailto:${EMAIL}`, icon: FaEnvelope },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rithwik0801", icon: FaLinkedin },
  { label: "GitHub", href: "https://github.com/YB-Yottabyte", icon: FaGithub },
  { label: "X", href: "https://x.com/SaiRithwik2028", icon: FaXTwitter },
  { label: "Resume", href: RESUME_PATH, icon: FaFileLines },
] as const;

/** The last screen: just the ways to reach me, as large icons. */
export function ContactSection() {
  return (
    <section
      id="contact"
      className={styles.section}
      aria-labelledby="contact-title"
    >
      <h2 id="contact-title" className="sr-only">
        Contact
      </h2>
      <ul className={styles.links}>
        {LINKS.map(({ label, href, icon: Icon }) => {
          const external = !href.startsWith("mailto:");

          return (
            <li key={label}>
              <a
                className={styles.link}
                aria-label={label}
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer noopener" : undefined}
                data-resume-viewer={href === RESUME_PATH ? true : undefined}
              >
                <Icon aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
