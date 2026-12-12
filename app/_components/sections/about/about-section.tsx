"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import { InterfaceGrid } from "@/app/_components/effects/interface-grid";
import { assetPath } from "@/app/_lib/asset-path";
import styles from "./about-section.module.css";

const PHOTO_FRAME = {
  label: "Portrait",
  position: "50% 42%",
  scale: "1",
} as const;

const INTERESTS = [
  "AI Agents",
  "Workflow Automation",
  "Machine Learning",
  "Full-Stack Development",
  "Data Engineering",
  "Cloud (AWS)",
] as const;

export function AboutSection() {
  return (
    <section id="about" className={styles.section} aria-labelledby="about-title">
      <InterfaceGrid variant="about" />
      <div className={styles.inner}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>About · profile 001</p>
          <div className={styles.headerLine} aria-hidden="true">
            <span />
          </div>
        </header>

        <div className={styles.introduction}>
          <div className={styles.copy}>
            <h2 id="about-title" className={styles.title}>
              Who Am <span>I?</span>
            </h2>

            <div className={styles.credentials} aria-label="Education summary">
              <span>
                <strong>4.00</strong>
                GPA
              </span>
              <span>
                <strong>CS</strong>
                Major
              </span>
              <span>
                <strong>DS</strong>
                Minor
              </span>
            </div>

            <div className={styles.biography}>
              <p>
                I&apos;m <strong>Sai Rithwik Kukunuri</strong>, a{" "}
                <strong>Computer Science</strong>{" "}student at Arizona State
                University&apos;s Barrett, The Honors College, with a minor in{" "}
                <strong>Data Science</strong>{" "}and a 4.00 GPA. I&apos;m
                continuing into an{" "}
                <strong>M.S. in Robotics and Autonomous Systems</strong>{" "}(AI
                concentration), expected May 2028.
              </p>

              <p>
                I&apos;m an incoming <strong>Digital Transformation intern at
                onsemi (ON Semiconductor)</strong>, in the Finance IT organization. Right now, as a Research Success Software
                Developer, I&apos;m working on Research 360, a project that helps
                the College of Health Solutions find funding opportunities and
                collaborate with other professors across ASU. I&apos;m also building
                AI workflow automation for Winterton Brothers in an
                industry-sponsored capstone. Before that, I was a Software Engineering TA and an
                undergraduate researcher at the Biodesign Institute.
              </p>

              <p>
                I&apos;m interested in <strong>AI Agents</strong>,{" "}
                <strong>Workflow Automation</strong>,{" "}
                <strong>Machine Learning</strong>,{" "}
                <strong>Full-Stack Development</strong>,{" "}
                <strong>Data Engineering</strong>, and{" "}
                <strong>Cloud</strong>. I like building reliable, well-tested
                systems that turn messy real-world data and workflows into
                something people can trust.
              </p>
            </div>
          </div>

          <div className={styles.photoColumn}>
            <div className={styles.photoStage} aria-label="Portrait">
              <figure
                className={styles.photoCard}
                data-slot="0"
                style={
                  {
                    "--photo-position": PHOTO_FRAME.position,
                    "--photo-scale": PHOTO_FRAME.scale,
                  } as CSSProperties
                }
              >
                <span className={styles.imageFrame}>
                  <Image
                    src={assetPath(
                      "images/portrait.jpg",
                    )}
                    alt="Portrait of Sai Rithwik Kukunuri"
                    width={720}
                    height={900}
                    sizes="(max-width: 48rem) 78vw, 34vw"
                  />
                </span>
                <figcaption className={styles.photoCaption}>
                  <span>{PHOTO_FRAME.label}</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div className={styles.interests}>
          <div className={styles.interestsHeading}>
            <p>Areas of interest</p>
          </div>

          <ol>
            {INTERESTS.map((interest, index) => (
              <li key={interest}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{interest}</strong>
                <i aria-hidden="true">
                  <HiArrowUpRight />
                </i>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
