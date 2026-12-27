"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { HiArrowUpRight, HiXMark } from "react-icons/hi2";
import { SiGithub } from "react-icons/si";
import { assetPath } from "@/app/_lib/asset-path";
import styles from "./projects-section.module.css";

type Category = "AI / ML" | "Full Stack" | "Data";

type Project = {
  id: string;
  number: string;
  title: string;
  date: string;
  category: Category;
  description: string;
  achievements: string[];
  technologies: string[];
  /** Headline number shown in the expanded view. */
  metric: string;
  metricLabel: string;
  color: string;
  /** Bento tile size: lg = big highlight, sm = small. */
  size: "lg" | "sm";
  image?: string;
  /** "wide" diagrams sit full-width above the details; "poster" shows a tall
      poster whole, beside the details. */
  imageLayout?: "side" | "wide" | "poster";
  link?: string;
  /** Optional live demo / site. */
  liveLink?: string;
  /** Key results shown on the tile when it has no screenshot. */
  stats?: { value: string; label: string }[];
  /** Collaborators shown in the expanded view. `photo` (public/images/team/)
      replaces the initials badge; `url` is their LinkedIn or GitHub profile. */
  team?: { name: string; url?: string; role?: string; photo?: string }[];
};

/** "Sachin Shivanand Shankarikoppa" -> "SS": first and last initials. */
const initialsOf = (name: string) => {
  const parts = name.split(" ").filter(Boolean);
  return parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0][0];
};

const GITHUB_PROFILE = "https://github.com/YB-Yottabyte";

const PROJECTS: Project[] = [
  {
    id: "erp-ticket-agent",
    number: "01",
    title: "ERP Ticket Agent",
    date: "Team capstone · CSE 598 Agentic AI",
    category: "AI / ML",
    description:
      "An AI agent that finds why ERP orders and invoices are stuck and proves the root cause with verified database records, handing the ticket to a person when it can't.",
    achievements: [
      "Built the agent loop, tool dispatcher, and evidence verifier from scratch in Python, with no agent framework, so every step can be inspected and tested.",
      "Cut lookups per ticket from 7.5 to 3.4 versus a fixed checklist by letting the agent choose its next query from 8 read-only tools.",
      "Verified 202 of 202 citations with 0 invented records by re-checking every cited value against the database before answering.",
      "Escalated 12 of 12 out-of-scope tickets instead of guessing, and rejected prompt-injection and fake-evidence attempts across 57 passing tests.",
    ],
    technologies: ["Python", "Agentic AI", "LLM Tool Calling", "SQLite", "Qwen", "Groq"],
    metric: "202/202",
    metricLabel: "Citations verified",
    stats: [
      { value: "202/202", label: "Citations verified" },
      { value: "0", label: "Invented records" },
      { value: "3.4 vs 7.5", label: "Lookups per ticket vs checklist" },
      { value: "12/12", label: "Out-of-scope tickets escalated" },
    ],
    color: "var(--accent)",
    size: "lg",
    image: assetPath("projects/erp-ticket-agent-poster.jpg"),
    imageLayout: "poster",
    link: "https://github.com/YB-Yottabyte/erp-ticket-agent-capstone",
    team: [
      { name: "Neil Ravikumar", url: "https://github.com/NeilR9" },
      { name: "Kartheek Mathi", url: "https://github.com/Kartheek-Mathi" },
      { name: "Sindhu Thati", url: "https://github.com/Thati0103" },
      { name: "Sachin Shivanand Shankarikoppa", url: "https://github.com/sachinsss", role: "Stakeholder" },
    ],
  },
  {
    id: "medix",
    number: "02",
    title: "Medix",
    date: "Medical video question answering",
    category: "AI / ML",
    description:
      "An LLM chat agent that answers medical how-to questions with the exact moment in a real instructional video, cites the evidence for every step, and says so when it isn't sure.",
    achievements: [
      "Raised right-video accuracy from 58.6% to 65.5% on 145 validation questions by fine-tuning a MiniLM reranker inside a trained video selector.",
      "Added a confidence gate that is right 92% of the time when it marks an answer confident, and warns the user when it isn't.",
      "Built a grounded RAG pipeline over about 850 how-to videos that finds the right 90-second moment and ties every step of the answer to transcript lines.",
      "Shipped a Next.js chat agent with tool calling and image questions on a FastAPI backend, with CI for tests, types, security, and production builds.",
    ],
    technologies: ["LLM Agents", "Generative AI", "RAG", "Qwen LLM API", "Vision-Language Models", "Sentence Transformers", "FastAPI", "Next.js", "TypeScript", "PostgreSQL"],
    metric: "65.5%",
    metricLabel: "Right-video accuracy (from 58.6%)",
    color: "var(--accent-2)",
    size: "sm",
    image: assetPath("projects/medix-site.jpg"),
    link: "https://github.com/YB-Yottabyte/Medix",
    liveLink: "https://medix-orpin.vercel.app",
  },
  {
    id: "chip-market-insights",
    number: "03",
    title: "Chip Market Insights",
    date: "Semiconductor analytics",
    category: "Data",
    description:
      "An ETL pipeline and Power BI dashboard tracking global semiconductor sales, regional trends, and financials for onsemi, NVIDIA, AMD, Intel, Texas Instruments, and Micron.",
    achievements: [
      "Built a Python ETL pipeline that turns SEC filings and WSTS market data into comparable fiscal quarters for six chipmakers, deriving missing Q4 values from annual totals.",
      "Protected reporting accuracy with data-quality checks that stop the pipeline before bad data reaches the SQL model.",
      "Designed Power BI dashboards for revenue growth, margins, R&D intensity, and regional sales, including onsemi against the global market.",
    ],
    technologies: ["Python", "SQL", "Power BI", "ETL", "SEC EDGAR API", "Data Validation"],
    metric: "6",
    metricLabel: "Chipmakers compared",
    color: "#e6b86a",
    size: "sm",
    image: assetPath("projects/chip-market-insights.jpg"),
    link: "https://github.com/YB-Yottabyte/chip-market-insights",
  },
  {
    id: "bourse",
    number: "04",
    title: "Bourse",
    date: "AI stock research platform",
    category: "Full Stack",
    description:
      "A full-stack AI stock-research platform for exploring U.S. stocks with live market data, company insights, news, charts, semantic search, and an AI finance assistant.",
    achievements: [
      "Built semantic stock search with MiniLM embeddings and a FAISS index, so users can find U.S. companies by describing them instead of knowing the ticker.",
      "Brought live prices, charts, financials, and news into one company page using a Next.js frontend, a FastAPI backend, and Finnhub data.",
      "Integrated a Groq-powered assistant that answers stock and market questions inside the research workflow.",
    ],
    technologies: ["Next.js", "TypeScript", "FastAPI", "Python", "Groq", "Finnhub API", "Tailwind CSS"],
    metric: "Live",
    metricLabel: "Market research",
    color: "var(--accent-2)",
    size: "sm",
    image: assetPath("projects/market-dashboard.jpg"),
    link: "https://github.com/YB-Yottabyte/Bourse",
  },
  {
    id: "bmd-45-traffic-state-detection",
    number: "05",
    title: "BMD-45 Traffic State Detection",
    date: "Computer vision project",
    category: "AI / ML",
    description:
      "A traffic-camera computer-vision project that detects vehicles and assigns unclear, low, medium, or high traffic-density states.",
    achievements: [
      "Fine-tuned YOLO26n for 80 epochs on 150 Bengaluru traffic images, streaming the subset to avoid downloading the full 45k-image dataset.",
      "Turned detections into traffic states with Python inference that counts vehicles, labels density, and exports results to CSV.",
      "Deployed a Streamlit demo where anyone can upload a traffic photo and see annotated vehicles, counts, and density.",
    ],
    technologies: ["Python", "YOLO26n", "OpenCV", "Streamlit", "Hugging Face", "Google Colab"],
    metric: "150",
    metricLabel: "Training images",
    color: "var(--accent)",
    size: "sm",
    image: assetPath("projects/BMD-45.jpg"),
    link: "https://github.com/YB-Yottabyte/bmd45-traffic-state-detection",
  },
  {
    id: "tally",
    number: "06",
    title: "Tally",
    date: "Personal finance manager",
    category: "Full Stack",
    description:
      "A Spring Boot expense and budgeting app with Keycloak-secured REST APIs, exact-precision money handling, and spending analytics.",
    achievements: [
      "Secured 7 REST endpoints with Keycloak OAuth2/OIDC (PKCE, 4 permission scopes), taking data ownership from the login token so users can't access each other's records.",
      "Kept every amount exact with BigDecimal, and added category analytics, rolling averages, forecasting, and anomaly detection.",
      "Covered user isolation, CSV import, and budget logic with 60 JUnit tests.",
    ],
    technologies: ["Java", "Spring Boot", "Spring Security", "Hibernate", "Keycloak", "JUnit", "Docker"],
    metric: "60",
    metricLabel: "JUnit tests",
    color: "#e6b86a",
    size: "sm",
    image: assetPath("projects/tally-preview.jpg"),
    link: "https://github.com/YB-Yottabyte/Tally",
  },
];

const CATEGORIES: Filter[] = ["All", "AI / ML", "Full Stack", "Data"];
type Filter = "All" | Category;
const TAG_LIMIT = { lg: 6, sm: 3 } as const;

/** Runs a state change inside a view transition so tiles glide to their new size. */
const withTransition = (update: () => void) => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !document.startViewTransition) {
    update();
    return Promise.resolve();
  }
  return document.startViewTransition(() => flushSync(update)).finished;
};

export function ProjectsSection() {
  const [activeFilter, setActiveFilter] = useState<Filter>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const visibleProjects = PROJECTS.filter(
    (project) => activeFilter === "All" || project.category === activeFilter,
  );

  const toggleProject = (id: string) => {
    const next = openId === id ? null : id;
    withTransition(() => setOpenId(next)).then(() => {
      // Bring the opened project (or the grid, when closing) into view.
      const target = document.getElementById(next ? `project-${next}` : "projects-grid");
      const rect = target?.getBoundingClientRect();
      if (target && rect && (rect.top < 0 || rect.top > window.innerHeight * 0.6)) {
        target.scrollIntoView({ block: "start" });
      }
    });
  };

  const selectFilter = (filter: Filter) => {
    withTransition(() => {
      setActiveFilter(filter);
      setOpenId(null);
    });
  };

  // Escape closes the open project.
  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") toggleProject(openId);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section
      id="projects"
      className={styles.section}
      aria-labelledby="projects-title"
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              Project index · {String(PROJECTS.length).padStart(2, "0")} selected works
            </p>
            <h2 id="projects-title" className={styles.title}>
              <em>Projects</em>
            </h2>
          </div>

          <div className={styles.headerAside}>
            <p>
              AI agents, research systems, data pipelines, and full-stack
              products, built around measurable outcomes and practical use.
            </p>
          </div>
        </header>

        <div className={styles.toolbar}>
          <p>Selected work</p>
          <div className={styles.filters} aria-label="Filter projects">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeFilter === category}
                onClick={() => selectFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div
          id="projects-grid"
          className={styles.bento}
          data-filtered={activeFilter === "All" ? "false" : "true"}
          data-open={openId ? "true" : "false"}
        >
          {visibleProjects.map((project) => {
            const expanded = openId === project.id;
            const compact = openId !== null && !expanded;
            const detailsId = `project-${project.id}-details`;
            return (
              <article
                key={project.id}
                id={`project-${project.id}`}
                className={styles.tile}
                data-size={project.size}
                data-media={
                  project.image
                    ? project.imageLayout === "wide" || project.imageLayout === "poster"
                      ? project.imageLayout
                      : "true"
                    : "false"
                }
                data-state={expanded ? "expanded" : compact ? "compact" : "idle"}
                style={
                  {
                    "--project-color": project.color,
                    viewTransitionName: `project-${project.id}`,
                  } as CSSProperties
                }
              >
                {/* Tiles with a results panel show it until opened; the image shows when open. */}
                {project.image && !compact && (expanded || !project.stats) && (
                  expanded ? (
                    <a
                      className={styles.media}
                      href={project.image}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open the ${project.title} image full size`}
                    >
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        sizes="(max-width: 48rem) 100vw, 66vw"
                      />
                      <span className={styles.mediaHint} aria-hidden="true">
                        View full size ↗
                      </span>
                    </a>
                  ) : (
                    <div className={styles.media} aria-hidden="true">
                      <Image
                        src={project.image}
                        alt=""
                        fill
                        sizes="(max-width: 48rem) 100vw, 66vw"
                      />
                    </div>
                  )
                )}

                {project.stats && !compact && !expanded && (
                  <dl className={styles.stats}>
                    {project.stats.map((stat) => (
                      <div key={stat.label}>
                        <dt>{stat.label}</dt>
                        <dd>{stat.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className={styles.tileBody}>
                  <div className={styles.topline}>
                    <span>{project.number}</span>
                    <span>{project.category}</span>
                    {!compact && <span>{project.date}</span>}
                  </div>

                  <h3>
                    {expanded ? (
                      project.title
                    ) : (
                      // Stretched over the whole card: clicking anywhere opens it.
                      <button
                        type="button"
                        className={styles.tileOpen}
                        aria-expanded={false}
                        onClick={() => toggleProject(project.id)}
                      >
                        {project.title}
                      </button>
                    )}
                  </h3>

                  {!compact && (
                    <p className={styles.description}>{project.description}</p>
                  )}

                  {!compact && !expanded && (
                    <div className={styles.tags}>
                      {project.technologies
                        .slice(0, TAG_LIMIT[project.size])
                        .map((technology) => (
                          <span key={technology}>{technology}</span>
                        ))}
                    </div>
                  )}

                  {project.team && !compact && !expanded && (() => {
                    const teammates = project.team.filter((member) => !member.role);
                    const firstNames = teammates.map((member) => member.name.split(" ")[0]);
                    const names =
                      firstNames.length > 1
                        ? `${firstNames.slice(0, -1).join(", ")} & ${firstNames[firstNames.length - 1]}`
                        : firstNames[0];
                    return (
                      <p className={styles.teamRow}>
                        <span className={styles.teamStack} aria-hidden="true">
                          {teammates.map((member) =>
                            member.photo ? (
                              <Image key={member.name} className={styles.avatar} src={member.photo} alt="" width={40} height={40} />
                            ) : (
                              <span key={member.name} className={styles.avatar}>
                                {initialsOf(member.name)}
                              </span>
                            ),
                          )}
                        </span>
                        <span>
                          Team of {teammates.length + 1} · with {names}
                        </span>
                      </p>
                    );
                  })()}

                  {expanded && (
                    <div id={detailsId} className={styles.details}>
                      {/\d/.test(project.metric) && (
                        <div className={styles.metric}>
                          <strong>{project.metric}</strong>
                          <span>{project.metricLabel}</span>
                        </div>
                      )}
                      <ul className={styles.achievements}>
                        {project.achievements.map((achievement) => (
                          <li key={achievement}>{achievement}</li>
                        ))}
                      </ul>
                      <div className={styles.stack}>
                        <p className={styles.stackLabel}>Tech stack</p>
                        <div className={styles.tags}>
                          {project.technologies.map((technology) => (
                            <span key={technology}>{technology}</span>
                          ))}
                        </div>
                      </div>
                      {project.team && (
                        <div className={styles.stack}>
                          <p className={styles.stackLabel}>Built with</p>
                          <div className={`${styles.tags} ${styles.team}`}>
                            {project.team.map((member) => {
                              const label = member.role ? `${member.role}: ${member.name}` : member.name;
                              const initials = initialsOf(member.name);
                              const avatar = member.photo ? (
                                <Image className={styles.avatar} src={member.photo} alt="" width={40} height={40} />
                              ) : (
                                <span className={styles.avatar} aria-hidden="true">
                                  {initials}
                                </span>
                              );
                              return member.url ? (
                                <a key={member.name} href={member.url} target="_blank" rel="noreferrer">
                                  {avatar}
                                  {label}
                                  <HiArrowUpRight aria-hidden="true" />
                                </a>
                              ) : (
                                <span key={member.name}>
                                  {avatar}
                                  {label}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className={styles.tileFooter}>
                    {expanded && (
                      <button
                        type="button"
                        className={styles.detailsButton}
                        aria-expanded={true}
                        aria-controls={detailsId}
                        onClick={() => toggleProject(project.id)}
                      >
                        Close details
                        <HiXMark aria-hidden="true" />
                      </button>
                    )}
                    <div className={styles.links}>
                      {expanded && project.liveLink && (
                        <a
                          className={styles.detailsButton}
                          href={project.liveLink}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          Live site
                          <HiArrowUpRight aria-hidden="true" />
                        </a>
                      )}
                      <a
                        className={styles.githubButton}
                        href={project.link ?? GITHUB_PROFILE}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={"Explore GitHub for " + project.title}
                      >
                        <SiGithub aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
