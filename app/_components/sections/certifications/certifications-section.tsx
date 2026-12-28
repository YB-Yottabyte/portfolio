import Image from "next/image";
import { HiArrowUpRight } from "react-icons/hi2";
import { TbBrandAws } from "react-icons/tb";
import { assetPath } from "@/app/_lib/asset-path";
import styles from "./certifications-section.module.css";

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
  /** Badge or logo image (public/images/credentials/). Falls back to the AWS logo. */
  logo?: string;
  /** Logo has its own solid background: show it as a rounded tile. */
  logoTile?: boolean;
  /** Verification link (Credly public badge URL, Udemy certificate URL, ...). */
  url?: string;
  /** Shown only while running locally (`pnpm dev`), never on the live site. */
  draft?: boolean;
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

/** Non-breaking spaces keep "Valid until Sep 2029" on one line on phones. */
const details = (item: Credential) =>
  [item.date, item.expires && `Valid until ${item.expires}`.replaceAll(" ", "\u00a0")]
    .filter(Boolean)
    .join(" · ");

/** An earned certification: a big badge that opens its proof on Credly. */
function EarnedBadge({ item }: { item: Credential }) {
  const content = (
    <>
      {item.logo && <Image src={item.logo} alt="" width={240} height={240} />}
      <strong>{item.name}</strong>
      <span>{details(item)}</span>
      {item.url && (
        <span className={styles.verify}>
          Verify <HiArrowUpRight aria-hidden="true" />
        </span>
      )}
    </>
  );

  return (
    <li>
      {item.url ? (
        <a
          className={styles.earned}
          href={item.url}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`${item.name}, ${item.issuer}, ${details(item)}. Verify on Credly`}
        >
          {content}
        </a>
      ) : (
        <div className={styles.earned}>{content}</div>
      )}
    </li>
  );
}

/** Courses, and certifications still in progress. */
function SmallCredential({ item }: { item: Credential }) {
  return (
    <li className={styles.small}>
      <span className={styles.logo} data-tile={item.logoTile ? "true" : undefined} aria-hidden="true">
        {item.logo ? <Image src={item.logo} alt="" width={160} height={160} /> : <TbBrandAws />}
      </span>
      <span className={styles.text}>
        <strong>{item.name}</strong>
        <span>
          {[item.issuer, details(item)].filter(Boolean).join(" · ")}
          {item.inProgress && <em>In progress</em>}
          {item.draft && <em>Draft · local only</em>}
        </span>
      </span>
    </li>
  );
}

export function CertificationsSection() {
  const certifications = CERTIFICATIONS.filter(showInThisBuild);
  const earned = certifications.filter((item) => !item.inProgress);
  const others = [
    ...COURSES.filter(showInThisBuild),
    ...certifications.filter((item) => item.inProgress),
  ];

  return (
    <section id="certifications" className={styles.section} aria-labelledby="certifications-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <p>Credentials &amp; courses</p>
          <h2 id="certifications-title">Certifications</h2>
        </header>

        <ul className={styles.earnedList}>
          {earned.map((item) => (
            <EarnedBadge key={item.name} item={item} />
          ))}
        </ul>

        {others.length > 0 && (
          <ul className={styles.smallList}>
            {others.map((item) => (
              <SmallCredential key={item.name} item={item} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
