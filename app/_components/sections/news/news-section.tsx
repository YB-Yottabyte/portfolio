"use client";

import { InterfaceGrid } from "@/app/_components/effects/interface-grid";
import styles from "./news-section.module.css";

type NewsItem = {
  /** ISO year-month, used for the <time> element and sorting */
  date: string;
  /** Short display date */
  label: string;
  tag: "Role" | "Research" | "Leadership" | "Community" | "Education" | "Internship" | "Certification";
  text: string;
};

/** Newest first. Add new items at the top; the list scrolls once it is long. */
const NEWS: NewsItem[] = [
  {
    date: "2026-11",
    label: "Nov 2026",
    tag: "Certification",
    text: "Earned the AWS Certified Cloud Practitioner certification.",
  },
  {
    date: "2026-09",
    label: "Sep 2026",
    tag: "Certification",
    text: "Earned the AWS Certified AI Practitioner certification.",
  },
  {
    date: "2026-09",
    label: "Sep 2026",
    tag: "Role",
    text: "Started CSE 485: Capstone 1 (continuing into CSE 486: Capstone 2), an industry-sponsored capstone with Winterton Brothers in Canada, building AI workflow automation for an e-commerce product-intake pipeline.",
  },
  {
    date: "2026-08",
    label: "Aug 2026",
    tag: "Role",
    text: "Joined the ASU College of Health Solutions as a Research Success Software Developer.",
  },
  {
    date: "2026-03",
    label: "Mar 2026",
    tag: "Role",
    text: "Started as a Graphic Design Assistant at Thunderbird School of Global Management.",
  },
  {
    date: "2026-01",
    label: "Jan 2026",
    tag: "Research",
    text: "Joined the ASU Biodesign Institute as an Undergraduate Research Assistant through the Biocomputing Scholars Program, studying IPv4 IPID behavior under bursty network traffic with Prof. Joshua Daymude.",
  },
  {
    date: "2026-01",
    label: "Jan 2026",
    tag: "Leadership",
    text: "Wrapped up leading an EPICS at ASU team in FSE 104 that built a data-integration platform for the Arizona Technology Council.",
  },
  {
    date: "2025-08",
    label: "Aug 2025",
    tag: "Community",
    text: "Joined the Google Developer Student Club at ASU as Graphic Design Officer.",
  },
  {
    date: "2025-01",
    label: "Jan 2025",
    tag: "Community",
    text: "Joined The Software Developers Association (SoDA) at ASU as a Graphic Designer.",
  },
  {
    date: "2024-08",
    label: "Aug 2024",
    tag: "Education",
    text: "Started a B.S. in Computer Science, with a minor in Data Science, at Arizona State University.",
  },
  {
    date: "2024-05",
    label: "May 2024",
    tag: "Education",
    text: "Graduated from Arizona College Preparatory Erie Campus with my high school diploma.",
  },
  {
    date: "2023-06",
    label: "Jun 2023",
    tag: "Internship",
    text: "Interned in project management and cybersecurity at Excelerate.",
  },
];

export function NewsSection() {
  return (
    <section id="news" className={styles.section} aria-labelledby="news-title">
      <InterfaceGrid variant="news" />
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>News · latest updates</p>
          <div className={styles.headerLine} aria-hidden="true">
            <span />
          </div>
        </header>

        <div className={styles.layout}>
          <h2 id="news-title" className={styles.title}>
            What&apos;s <span>New</span>
          </h2>

          <div className={styles.feed}>
            {/* Focusable so keyboard users can scroll the list. */}
            <ol className={styles.list} tabIndex={0} aria-label="News updates, scrollable">
              {NEWS.map((item) => (
                <li key={`${item.date}-${item.text}`} className={styles.item}>
                  <time dateTime={item.date} className={styles.date}>
                    {item.label}
                  </time>
                  <span className={styles.tag}>{item.tag}</span>
                  <p className={styles.text}>{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
