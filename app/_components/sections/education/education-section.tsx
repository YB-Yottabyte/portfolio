import Image from "next/image";
import type { CSSProperties } from "react";
import { InterfaceGrid } from "@/app/_components/effects/interface-grid";
import { assetPath } from "@/app/_lib/asset-path";
import { Certifications } from "./certifications";
import styles from "./education-section.module.css";

/** Highlighted courses (strongest first). */
const COURSEWORK: { name: string; graduate?: boolean }[] = [
  { name: "Agentic AI", graduate: true },
  { name: "Data Mining", graduate: true },
  { name: "Data Processing", graduate: true },
  { name: "Foundations of Machine Learning" },
  { name: "Machine Learning for Data Science" },
  { name: "Statistical Modeling & Inference" },
  { name: "Data Structures & Algorithms" },
  { name: "Probability & Statistics" },
];

export function EducationSection() {
  return (
    <section
      id="education"
      className={styles.section}
      aria-labelledby="education-title"
      style={
        {
          "--education-background": `url("${assetPath("asu-a-mountain.jpg")}")`,
          "--education-background-position": "70% center",
        } as CSSProperties
      }
    >
      <InterfaceGrid variant="education" />
      <div className={styles.inner}>
        <header className={styles.sectionHeader}>
          <h2 id="education-title">Education</h2>
          <p>Academic record</p>
        </header>

        <div className={styles.educationStack}>
          <article className={styles.record}>
            <div className={styles.recordMain}>
              <div className={styles.recordTopline}>
                <span>Arizona State University</span>
                <span>Aug 2024 — May 2028</span>
              </div>

              <div className={styles.degreeBlock}>
                <p>Barrett, The Honors College</p>
                <h3>Bachelor of Science in Computer Science</h3>
                <span>Minor in Data Science · Aug 2024 – May 2027</span>
              </div>

              <div className={styles.nextDegree}>
                <p>Next · Master&apos;s</p>
                <h3>M.S. in Robotics and Autonomous Systems</h3>
                <span>AI concentration · Expected May 2028</span>
              </div>

              <div className={styles.metrics} aria-label="Academic highlights">
                <div>
                  <strong>4.00</strong>
                  <span>GPA</span>
                </div>
                <div>
                  <strong>4×</strong>
                  <span>Dean&apos;s List</span>
                </div>
                <div>
                  <strong>B.S. + M.S.</strong>
                  <span>2027 · 2028</span>
                </div>
              </div>

              <div className={styles.focus}>
                <p>Coursework</p>
                <ul>
                  {COURSEWORK.map((course) => (
                    <li key={course.name} data-graduate={course.graduate || undefined}>
                      {course.name}
                      {course.graduate && (
                        <span className={styles.gradTag}>Graduate</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <aside className={styles.identity} aria-label="ASU affiliation">
              <div className={styles.logoFrame}>
                <Image
                  src={assetPath("images/asu.png")}
                  alt="Arizona State University"
                  width={410}
                  height={331}
                />
              </div>
              <div className={styles.identityFooter}>
                <span>Current academic chapter</span>
                <span>Tempe, AZ</span>
              </div>
            </aside>
          </article>

          <article className={styles.acpCard}>
            <div className={styles.acpLogo}>
              <Image
                src={assetPath("images/acp.png")}
                alt="Arizona College Preparatory Erie Campus"
                width={615}
                height={650}
              />
            </div>
            <div className={styles.acpContent}>
              <div className={styles.acpTopline}>
                <p>Earlier academic chapter</p>
                <span>Oct 2022 — May 2024</span>
              </div>
              <h3>Arizona College Preparatory Erie Campus</h3>
              <div className={styles.acpFooter}>
                <span>College preparatory education</span>
                <strong>ACP</strong>
              </div>
            </div>
          </article>
        </div>

        <Certifications />
      </div>
    </section>
  );
}
