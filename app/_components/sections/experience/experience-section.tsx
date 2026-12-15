"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import { InterfaceGrid } from "@/app/_components/effects/interface-grid";
import {
  HiArrowUpRight,
  HiMapPin,
} from "react-icons/hi2";
import { assetPath } from "@/app/_lib/asset-path";
import styles from "./experience-section.module.css";

type Experience = {
  id: string;
  organization: string;
  role: string;
  client: string | null;
  startDate: string | null;
  endDate: string | null;
  duration: string | null;
  location: string;
  summary: ReactNode;
  impact: string[];
  technologies: string[];
  visual: "teaching" | "research" | "community" | "design";
  /** Short role type shown as a chip, e.g. "Internship", "Research". */
  kind: string;
  logo: string | null;
  logoCode: string;
  link: string | null;
  /** Text for the link button; defaults to "Visit organization". */
  linkLabel?: string;
  /** Shows an "Incoming" badge (role hasn't started yet). */
  incoming?: boolean;
  /**
   * Draft roles only appear while running the dev server (pnpm dev), never on
   * the live site. Fill in every "TODO" field, then delete `draft: true`.
   */
  draft?: boolean;
};

const ALL_EXPERIENCES: Experience[] = [
  {
    id: "onsemi-intern",
    organization: "onsemi (ON Semiconductor) · Finance IT",
    role: "Finance (ERP) Digital Transformation Intern",
    client: null,
    startDate: "Starts Jan 2027",
    endDate: null,
    duration: null,
    location: "Scottsdale, Arizona · On-site",
    summary: (
      <>
        Joining onsemi&apos;s <strong>Finance IT organization</strong>{" "}
        to build{" "}
        <strong>AI and automation</strong>{" "}solutions: prototyping AI agents,
        generative AI tools, and workflow automation that streamline
        enterprise finance systems and data platforms.
      </>
    ),
    impact: [],
    technologies: [],
    visual: "research",
    kind: "Internship",
    logo: assetPath("images/onsemi.png"),
    logoCode: "ONSEMI",
    link: null,
    incoming: true,
  },
  {
    id: "winterton-capstone",
    organization: "Winterton Brothers",
    role: "Software Engineer – Industry-Sponsored Capstone",
    client: null,
    startDate: "Sep 2026",
    endDate: "Present",
    duration: null,
    location: "Tempe, Arizona",
    summary: (
      <>
        Building reusable workflow components for a{" "}
        <strong>7-stage AI e-commerce product-intake pipeline</strong>, cutting
        estimated manual effort by 30%.
      </>
    ),
    impact: [
      "Engineered 4 reusable workflow components (identity matching, knowledge reuse, research orchestration, validated saving) in Python, Power Automate, and SharePoint.",
      "Made record creation idempotent with stable keys and uniqueness constraints, so re-runs never create duplicates; verified with 16 acceptance checks.",
      "Hardened AI image-quality processing with structured-response validation and bounded retries (35 automated tests), plus per-request tracking of token usage, latency, and API cost.",
      "Built a Canadian retail price lookup that confirms the exact product model, verifying 12 pricing fields via live SharePoint readback and preserving valid prices through failed refreshes.",
    ],
    technologies: ["Python", "Power Automate", "SharePoint", "LLM APIs", "Automated Testing"],
    visual: "research",
    kind: "Capstone",
    logo: assetPath("images/asu.png"),
    logoCode: "ASU",
    link: null,
  },
  {
    id: "research-software-developer",
    organization: "College of Health Solutions, Arizona State University",
    role: "Research Success Software Developer",
    client: null,
    startDate: "Aug 2026",
    endDate: "Present",
    duration: null,
    location: "Phoenix, Arizona",
    summary: (
      <>
        Re-architecting <strong>Research 360</strong>, the college&apos;s
        faculty research portal, from Google Sites into a full-stack
        Next.js app.
      </>
    ),
    impact: [
      "Rebuilt Research 360 in Next.js, React, and TypeScript with 7 server-side APIs for funding listings, faculty profiles, and collaborator recommendations, validated with 219 automated tests.",
      "Reduced response time for repeat requests by 96% (961 ms → 37 ms) in controlled benchmarks by caching shared Google Sheets reads.",
      "Automated research-data preparation, validation, and scheduled refreshes with Python pipelines on GitHub Actions, managing datasets in MySQL and Azure for Tableau reporting.",
    ],
    technologies: ["Next.js", "React", "TypeScript", "Python", "GitHub Actions", "MySQL", "Azure", "Tableau"],
    visual: "research",
    kind: "Research",
    logo: assetPath("images/asu-health-solutions.png"),
    logoCode: "CHS",
    link: null,
  },
  {
    id: "undergraduate-research-assistant",
    organization: "ASU Biodesign Institute",
    role: "Undergraduate Research Assistant",
    client: null,
    startDate: "Jan 2026",
    endDate: "May 2026",
    duration: "5 mos",
    location: "Tempe, Arizona · Hybrid",
    summary: (
      <>
        Collaborative research with Xinyu Guan under Prof. Joshua Daymude
        through the <strong>Biocomputing Scholars Program at ASU</strong>,
        analyzing how bursty network traffic affects the correctness and
        security of IPv4 IPID selection.
      </>
    ),
    impact: [
      "Extended a Poisson-based analysis of seven IPID selection schemes to bursty MMPP traffic, fit to a real YouTube trace.",
      "Showed silent traffic periods raise off-path attack success up to 63× for Global and Per-Destination counters, while Linux's Per-Bucket scheme stays secure.",
      "Replaced Monte Carlo simulation with exact O(M log M) DFT-based formulas, validated against an independent Python simulator.",
    ],
    technologies: ["Python", "MMPP", "Network Security", "Probability Theory"],
    visual: "research",
    kind: "Research",
    logo: assetPath("images/biodesign.png"),
    logoCode: "ASU",
    link: assetPath("research/ipid-mmpp-poster.pdf"),
    linkLabel: "View research poster",
  },
  {
    id: "engineering-tutor",
    organization: "Ira A. Fulton Schools of Engineering",
    role: "Engineering Tutor",
    client: null,
    startDate: "Aug 2026",
    endDate: "Sep 2026",
    duration: "2 mos",
    location: "Tempe, Arizona · On-site",
    summary:
      "Tutored students in C and C++ across Data Structures and Algorithms (CSE 310), Operating Systems (CSE 330), and Principles of Programming Languages (CSE 340).",
    impact: [
      "Helped students work through memory management, Linux processes, concurrency, and parsers.",
      "Guided debugging of C/C++ assignments and exam preparation for upper-division CS courses.",
    ],
    technologies: ["C", "C++", "Data Structures", "Operating Systems", "Linux"],
    visual: "teaching",
    kind: "Teaching",
    logo: assetPath("images/asu.png"),
    logoCode: "ASU",
    link: null,
  },
  {
    id: "undergraduate-teaching-assistant",
    organization: "Arizona State University · CSE 360",
    role: "Undergraduate Teaching Assistant",
    client: null,
    startDate: "May 2026",
    endDate: "Jul 2026",
    duration: "3 mos",
    location: "Tempe, Arizona",
    summary:
      "Supported 35+ students in CSE 360 (Introduction to Software Engineering) through office hours on Java and JavaFX projects, debugging, and testing.",
    impact: [
      "Mentored students through Java and JavaFX course projects, debugging, and JUnit testing.",
      "Coached student teams on object-oriented design, UML, and Agile practices with GitHub, Jira, and Scrum.",
      "Helped teams turn project requirements into working, well-structured applications.",
    ],
    technologies: ["Java", "JavaFX", "SQL", "JUnit", "GitHub", "Jira", "UML"],
    visual: "teaching",
    kind: "Teaching",
    logo: assetPath("images/asu.png"),
    logoCode: "ASU",
    link: null,
  },
  {
    id: "graphic-design-assistant",
    organization: "Thunderbird School of Global Management",
    role: "Graphic Design Assistant",
    client: null,
    startDate: "Mar 2026",
    endDate: "Aug 2026",
    duration: "6 mos",
    location: "Phoenix, Arizona · Hybrid",
    summary:
      "Creates digital and print design materials for Thunderbird School of Global Management, including social graphics, event promotions, branded stickers, and marketing assets.",
    impact: [
      "Designed clean, brand-aligned visuals for student engagement, events, and communications.",
      "Produced social media graphics, print materials, event promotions, and ready-to-use marketing assets.",
      "Edited layouts and maintained visual consistency across design deliverables.",
    ],
    technologies: ["Adobe Creative Suite", "Figma", "Canva", "Brand Design"],
    visual: "design",
    kind: "Design",
    logo: assetPath("images/Thunderbird.png"),
    logoCode: "TBIRD",
    link: null,
  },  {
    id: "epics-team-lead",
    organization: "EPICS at ASU",
    role: "Team Lead",
    client: null,
    startDate: "Sep 2025",
    endDate: "Jan 2026",
    duration: "5 mos",
    location: "Tempe, Arizona",
    summary:
      "Led a 4-person team in ASU's EPICS program (FSE 104) on a data-integration project for the Arizona Technology Council.",
    impact: [
      "Coordinated planning, tasks, and technical decisions around the client's requirements.",
      "Built backend services and secure REST API data pipelines with Flask, Spring Boot, and AWS.",
      "Reduced manual data handling for the council by automating its data workflows.",
    ],
    technologies: ["Flask", "Spring Boot", "AWS", "REST APIs"],
    visual: "community",
    kind: "Leadership",
    logo: assetPath("images/epics.jpg"),
    logoCode: "EPICS",
    link: null,
  },  {
    id: "gdsc-graphic-design-officer",
    organization: "Google Developer Student Club at Arizona State University",
    role: "Graphic Design Officer",
    client: null,
    startDate: "Aug 2025",
    endDate: "Present",
    duration: "1 yr",
    location: "Tempe, Arizona",
    summary:
      "Designs digital branding and promotional materials for GDSC technical workshops and events, supporting outreach and student engagement.",
    impact: [
      "Created promotional visuals for technical workshops, events, and community outreach.",
      "Maintained a consistent visual identity across GDSC student-facing materials.",
      "Supported student engagement through clear, timely design communication.",
    ],
    technologies: ["Figma", "Adobe Creative Suite", "Event Branding", "Outreach"],
    visual: "design",
    kind: "Community",
    logo: assetPath("images/GDSC.png"),
    logoCode: "GDSC",
    link: null,
  },  {
    id: "soda-graphic-designer",
    organization: "The Software Developers Association at ASU",
    role: "Graphic Designer",
    client: null,
    startDate: "Jan 2025",
    endDate: "Aug 2026",
    duration: "1 yr 8 mos",
    location: "Tempe, Arizona",
    summary:
      "Leads visual branding for SoDA events and initiatives, translating marketing objectives into cohesive design assets.",
    impact: [
      "Led visual branding for student events, initiatives, and marketing campaigns.",
      "Translated campaign goals into cohesive, engaging design assets.",
      "Supported consistent presentation across SoDA communications and event experiences.",
    ],
    technologies: ["Figma", "Adobe Creative Suite", "Visual Branding", "Marketing"],
    visual: "design",
    kind: "Community",
    logo: assetPath("images/SoDA.png"),
    logoCode: "SODA",
    link: null,
  },  {
    id: "excelerate-intern",
    organization: "Excelerate",
    role: "Project Management & Cybersecurity Intern",
    client: null,
    startDate: "Jun 2023",
    endDate: "Jul 2023",
    duration: "2 mos",
    location: "Remote",
    summary:
      "Supported project planning and cybersecurity work by coordinating milestones, managing risks, and developing a virtual machine with advanced security tools.",
    impact: [
      "Developed timelines, objectives, and cross-functional task plans as a project lead.",
      "Worked with project heads to monitor progress, mitigate risks, and deliver milestones on time.",
      "Created a virtual machine with advanced security tools for organization-wide use.",
    ],
    technologies: ["Project Management", "Cybersecurity", "Risk Management", "Virtual Machines"],
    visual: "research",
    kind: "Internship",
    logo: assetPath("images/excelerate.png"),
    logoCode: "EXC",
    link: null,
  },
];

// Drafts show only in development so placeholder text never reaches the live site.
export const EXPERIENCES = ALL_EXPERIENCES.filter(
  (experience) => !experience.draft || process.env.NODE_ENV === "development",
);

const pad = (value: number) => String(value).padStart(2, "0");

const getDateRange = (experience: Experience) => {
  if (experience.startDate && experience.endDate) {
    const range = `${experience.startDate} — ${experience.endDate}`;
    return experience.duration ? `${range} · ${experience.duration}` : range;
  }

  if (experience.startDate) return experience.startDate;
  if (experience.endDate) return experience.endDate;
  return "Current portfolio chapter";
};

/** Timeline group label: "Upcoming" for incoming roles, otherwise the start year. */
const getYearLabel = (experience: Experience) =>
  experience.incoming ? "Upcoming" : experience.startDate?.match(/\d{4}/)?.[0] ?? null;

function Badges({ experience }: { experience: Experience }) {
  if (!experience.incoming && !experience.draft) return null;

  return (
    <span className={styles.badges}>
      {experience.incoming && <span className={styles.incoming}>Incoming</span>}
      {experience.draft && (
        <span className={styles.draft}>Draft · add details (dev only)</span>
      )}
    </span>
  );
}

function Logo({ experience, size }: { experience: Experience; size: "sm" | "lg" }) {
  return (
    <span className={styles.logo} data-size={size} aria-hidden="true">
      {experience.logo ? (
        <Image src={experience.logo} alt="" width={260} height={130} />
      ) : (
        <span>{experience.logoCode.slice(0, 6)}</span>
      )}
    </span>
  );
}

/** Full details for one role: used in the sticky panel (desktop) and inline (phones). */
function RoleDetails({ experience }: { experience: Experience }) {
  return (
    <>
      <div className={styles.roleMeta}>
        <span>{getDateRange(experience)}</span>
        <span>
          <HiMapPin aria-hidden="true" />
          {experience.location}
        </span>
      </div>

      <p className={styles.summary}>{experience.summary}</p>

      {experience.impact.length > 0 && (
        <ul className={styles.contributions}>
          {experience.impact.map((impact, index) => (
            <li key={impact}>
              <span>{pad(index + 1)}</span>
              {impact}
            </li>
          ))}
        </ul>
      )}

      <div className={styles.detailsFooter}>
        {experience.technologies.length > 0 && (
          <div className={styles.tags} aria-label="Role focus areas">
            {experience.technologies.map((technology) => (
              <span key={technology}>{technology}</span>
            ))}
          </div>
        )}

        {experience.link && (
          <a href={experience.link} target="_blank" rel="noreferrer noopener">
            {experience.linkLabel ?? "Visit organization"}
            <HiArrowUpRight aria-hidden="true" />
          </a>
        )}
      </div>
    </>
  );
}

export function ExperienceSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const activeExperience = EXPERIENCES[activeIndex];

  // Scroll story: the role crossing the middle of the screen becomes active,
  // and the rail line fills as you scroll through the list.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const steps = Array.from(list.querySelectorAll<HTMLElement>("[data-step]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveIndex(Number((entry.target as HTMLElement).dataset.step));
          }
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    steps.forEach((step) => observer.observe(step));

    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      const rect = list.getBoundingClientRect();
      const progress = (window.innerHeight / 2 - rect.top) / rect.height;
      progressRef.current?.style.setProperty(
        "--progress",
        String(Math.min(1, Math.max(0, progress))),
      );
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const selectStep = (index: number, step: HTMLElement) => {
    setActiveIndex(index);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    step.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <section
      id="experience"
      className={styles.section}
      aria-labelledby="experience-title"
    >
      <InterfaceGrid variant="experience" />

      <div className={styles.inner}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <p className={styles.eyebrow}>
              <span /> Experience archive
            </p>
            <h2 id="experience-title" className={styles.title}>
              <em>Experience</em>
            </h2>
          </div>

          <div className={styles.headerAside}>
            <p>
              A growing body of work across design, research, engineering, and
              technical communities.
            </p>
            <div className={styles.summaryStats} aria-label="Experience summary">
              <span>
                <strong>{pad(EXPERIENCES.length)}</strong> roles
              </span>
              <span>
                <strong>{pad(new Set(EXPERIENCES.map((item) => item.kind)).size)}</strong> disciplines
              </span>
            </div>
          </div>
        </header>

        <div className={styles.story}>
          <div className={styles.timeline}>
            <span ref={progressRef} className={styles.rail} aria-hidden="true">
              <i />
            </span>

            <ol ref={listRef} className={styles.steps}>
              {EXPERIENCES.map((experience, index) => {
                const active = index === activeIndex;
                const year = getYearLabel(experience);
                const previousYear =
                  index > 0 ? getYearLabel(EXPERIENCES[index - 1]) : undefined;
                const showYear = year !== null && year !== previousYear;

                return (
                  <li
                    key={experience.id}
                    id={`experience-${experience.id}`}
                    data-step={index}
                    className={styles.step}
                    data-active={active ? "true" : "false"}
                    data-year={showYear ? "true" : "false"}
                  >
                    {showYear && <span className={styles.year}>{year}</span>}
                    <div className={styles.stepRow}>
                    <span className={styles.stepDot} aria-hidden="true" />
                    <button
                      type="button"
                      className={styles.stepButton}
                      aria-pressed={active}
                      aria-controls="experience-panel"
                      onClick={(event) =>
                        selectStep(index, event.currentTarget.closest("li")!)
                      }
                    >
                      <Logo experience={experience} size="sm" />
                      <span className={styles.stepText}>
                        <small>
                          <span className={styles.kind}>{experience.kind}</span>
                          {experience.startDate ?? ""}
                        </small>
                        <strong>{experience.role}</strong>
                        <span>{experience.organization}</span>
                        <Badges experience={experience} />
                      </span>
                    </button>
                    </div>

                    {/* Phones: details sit under each role instead of in the side panel. */}
                    <div className={styles.inlineDetails}>
                      <RoleDetails experience={experience} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className={styles.panelColumn}>
            <article
              id="experience-panel"
              className={styles.panel}
              aria-labelledby="experience-panel-title"
            >
              <div key={activeExperience.id} className={styles.panelInner}>
                <div className={styles.panelHead}>
                  <div className={styles.roleHeading}>
                    <p>
                      <span className={styles.kind}>{activeExperience.kind}</span>
                      {pad(activeIndex + 1)} / {pad(EXPERIENCES.length)}
                    </p>
                    <h3 id="experience-panel-title">{activeExperience.role}</h3>
                    <p className={styles.org}>{activeExperience.organization}</p>
                    <Badges experience={activeExperience} />
                  </div>
                  <Logo experience={activeExperience} size="lg" />
                </div>
                <RoleDetails experience={activeExperience} />
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
