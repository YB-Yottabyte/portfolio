import Image from "next/image";
import type { CSSProperties } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import { assetPath } from "@/app/_lib/asset-path";
import styles from "./certifications.module.css";

type Issuer = "Amazon Web Services" | "Udemy" | "SANS Institute";

type Credential = {
  name: string;
  issuer: Issuer;
  /** "Mon YYYY" earned. Leave out for in-progress items or undated courses. */
  date?: string;
  /** Optional expiry, e.g. "Sep 2029". */
  expires?: string;
  /** Still working toward it. */
  inProgress?: boolean;
  /** Badge or logo image (public/images/credentials/). Falls back to the issuer code. */
  logo?: string;
  /** Logo has its own solid background: show it as a rounded tile. */
  logoTile?: boolean;
  /** Verification link (Credly public badge URL, Udemy certificate URL, ...). */
  url?: string;
  /** Shown only while running locally (`pnpm dev`), never on the live site. */
  draft?: boolean;
};

const ISSUERS: Record<Issuer, { code: string; color: string }> = {
  "Amazon Web Services": { code: "AWS", color: "#ff9900" },
  Udemy: { code: "U", color: "#b47cf2" },
  "SANS Institute": { code: "SANS", color: "#16a394" },
};

/**
 * Professional certifications. To add one: copy an entry, fill in the name,
 * issuer, date, and (ideally) the verification link.
 */
const CERTIFICATIONS: Credential[] = [
  {
    name: "AWS Certified AI Practitioner",
    issuer: "Amazon Web Services",
    date: "Sep 2026",
    expires: "Sep 2029",
    logo: assetPath("images/credentials/aws-ai-practitioner.png"),
    url: "https://www.credly.com/badges/4bf5184f-49c2-4a5e-9d07-9e15960cfe5c/public_url",
  },
  {
    name: "AWS Certified Cloud Practitioner",
    issuer: "Amazon Web Services",
    date: "Nov 2026",
    expires: "Nov 2029",
    logo: assetPath("images/credentials/aws-cloud-practitioner.png"),
    url: "https://www.credly.com/badges/c8f6a8d1-ea87-4129-b6aa-569016e355ab/public_url",
  },
  {
    name: "AWS Certified Machine Learning Engineer – Associate",
    issuer: "Amazon Web Services",
    inProgress: true,
  },
];

/** Courses and training. Add a `date` and certificate `url` when you have them. */
const COURSES: Credential[] = [
  {
    name: "SANS Foundations – Core Knowledge & Practical Skills",
    issuer: "SANS Institute",
    date: "Jun 2024",
    logo: assetPath("images/credentials/sans.png"),
    logoTile: true,
  },
  {
    name: "Snowflake – The Complete Masterclass",
    issuer: "Udemy",
    logo: assetPath("images/credentials/snowflake.png"),
  },
];

const showInThisBuild = (item: Credential) => !item.draft || process.env.NODE_ENV === "development";

function CredentialCard({ item }: { item: Credential }) {
  const issuer = ISSUERS[item.issuer];
  const content = (
    <>
      {item.logo ? (
        <span className={styles.logo} data-tile={item.logoTile ? "true" : undefined} aria-hidden="true">
          <Image src={item.logo} alt="" width={120} height={120} />
        </span>
      ) : (
        <span className={styles.badge} aria-hidden="true">
          {issuer.code}
        </span>
      )}
      <span className={styles.text}>
        <strong>{item.name}</strong>
        <span>
          {[item.issuer, item.date, item.expires && `Valid until ${item.expires}`]
            .filter(Boolean)
            .join(" · ")}
          {item.inProgress && <em className={styles.progress}>In progress</em>}
          {item.draft && <em className={styles.draft}>Draft · local only</em>}
        </span>
      </span>
      {item.url && <HiArrowUpRight className={styles.arrow} aria-hidden="true" />}
    </>
  );
  const style = { "--issuer-color": issuer.color } as CSSProperties;

  return (
    <li>
      {item.url ? (
        <a
          className={styles.card}
          style={style}
          href={item.url}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`${item.name}, ${item.issuer}${item.date ? `, ${item.date}` : ""}. Verify on Credly`}
        >
          {content}
        </a>
      ) : (
        <div
          className={styles.card}
          style={style}
          data-draft={item.draft ? "true" : undefined}
          data-progress={item.inProgress ? "true" : undefined}
        >
          {content}
        </div>
      )}
    </li>
  );
}

export function Certifications() {
  const certifications = CERTIFICATIONS.filter(showInThisBuild);
  const courses = COURSES.filter(showInThisBuild);

  return (
    <section className={styles.block} aria-labelledby="certifications-title">
      <div className={styles.head}>
        <h3 id="certifications-title">Certifications &amp; Courses</h3>
        <span>
          {String(certifications.filter((item) => !item.inProgress).length).padStart(2, "0")}{" "}
          certified · {String(courses.length).padStart(2, "0")} course
          {courses.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className={styles.groups}>
        <section className={styles.group} aria-label="Certifications">
          <p className={styles.groupLabel}>Certifications</p>
          <ul className={styles.list}>
            {certifications.map((item) => (
              <CredentialCard key={item.name} item={item} />
            ))}
          </ul>
        </section>

        {courses.length > 0 && (
          <section className={styles.group} aria-label="Courses and training">
            <p className={styles.groupLabel}>Training · Courses</p>
            <ul className={styles.list}>
              {courses.map((item) => (
                <CredentialCard key={item.name} item={item} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </section>
  );
}
