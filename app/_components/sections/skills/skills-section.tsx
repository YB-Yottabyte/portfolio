"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { IconType } from "react-icons";
import {
  SiApachekafka,
  SiCplusplus,
  SiDocker,
  SiElasticsearch,
  SiFastapi,
  SiFlask,
  SiGit,
  SiGithubactions,
  SiGnubash,
  SiGooglecloud,
  SiHibernate,
  SiJavascript,
  SiJenkins,
  SiJunit5,
  SiKubernetes,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNumpy,
  SiOpenjdk,
  SiPandas,
  SiPostgresql,
  SiPytorch,
  SiPython,
  SiReact,
  SiRedis,
  SiScikitlearn,
  SiSpringboot,
  SiTensorflow,
  SiTypescript,
} from "react-icons/si";
import {
  TbApi,
  TbBrandAws,
  TbBrandAzure,
  TbBrowserCheck,
  TbChartBar,
  TbChartPie,
  TbDatabase,
  TbDatabaseSearch,
  TbInfinity,
  TbMessageChatbot,
  TbRobot,
  TbTopologyStar,
  TbTransform,
} from "react-icons/tb";
import styles from "./skills-section.module.css";

type Skill = {
  name: string;
  icon: IconType;
  color: string;
};

type SkillGroup = {
  id: string;
  label: string;
  skills: Skill[];
};

// Matches the Skills section of the résumé.
const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "ai-ml",
    label: "AI/ML & Analytics",
    skills: [
      { name: "PyTorch", icon: SiPytorch, color: "#ee4c2c" },
      { name: "TensorFlow", icon: SiTensorflow, color: "#ff9e0f" },
      { name: "Scikit-learn", icon: SiScikitlearn, color: "#f89939" },
      { name: "Pandas", icon: SiPandas, color: "#8a7bd8" },
      { name: "NumPy", icon: SiNumpy, color: "#6486d9" },
      { name: "RAG", icon: TbDatabaseSearch, color: "var(--accent-2)" },
      { name: "AI Agents", icon: TbRobot, color: "var(--accent)" },
      { name: "LLM APIs", icon: TbMessageChatbot, color: "#e6b86a" },
      { name: "Power BI", icon: TbChartPie, color: "#f2c811" },
      { name: "Tableau", icon: TbChartBar, color: "#5b8fd9" },
    ],
  },
  {
    id: "languages",
    label: "Languages",
    skills: [
      { name: "Python", icon: SiPython, color: "#4b8bbe" },
      { name: "JavaScript", icon: SiJavascript, color: "#f7df1e" },
      { name: "TypeScript", icon: SiTypescript, color: "#5b9bd5" },
      { name: "Java", icon: SiOpenjdk, color: "#e76f51" },
      { name: "SQL", icon: TbDatabase, color: "var(--accent)" },
      { name: "C++", icon: SiCplusplus, color: "#659ad2" },
      { name: "Bash", icon: SiGnubash, color: "#8fd46b" },
    ],
  },
  {
    id: "frameworks",
    label: "Frameworks & Testing",
    skills: [
      { name: "React", icon: SiReact, color: "#61dafb" },
      { name: "Next.js", icon: SiNextdotjs, color: "#f3eee1" },
      { name: "Flask", icon: SiFlask, color: "#f3eee1" },
      { name: "FastAPI", icon: SiFastapi, color: "#2db7a3" },
      { name: "Spring Boot", icon: SiSpringboot, color: "#6db33f" },
      { name: "Node.js", icon: SiNodedotjs, color: "#68a063" },
      { name: "Hibernate", icon: SiHibernate, color: "#bcae79" },
      { name: "REST APIs", icon: TbApi, color: "#e6b86a" },
      { name: "JUnit", icon: SiJunit5, color: "#25a162" },
      { name: "Playwright", icon: TbBrowserCheck, color: "#45ba4b" },
    ],
  },
  {
    id: "cloud",
    label: "Cloud & DevOps",
    skills: [
      { name: "AWS", icon: TbBrandAws, color: "#ff9900" },
      { name: "Docker", icon: SiDocker, color: "#2496ed" },
      { name: "Kubernetes", icon: SiKubernetes, color: "#5b8bea" },
      { name: "GitHub Actions", icon: SiGithubactions, color: "#5c9df5" },
      { name: "CI/CD", icon: TbInfinity, color: "var(--accent)" },
      { name: "Azure", icon: TbBrandAzure, color: "#3a96dd" },
      { name: "GCP", icon: SiGooglecloud, color: "#5c94f0" },
      { name: "Git", icon: SiGit, color: "#f05032" },
      { name: "Jenkins", icon: SiJenkins, color: "#d24939" },
      { name: "Linux/Unix", icon: SiLinux, color: "#f3eee1" },
    ],
  },
  {
    id: "data",
    label: "Databases & Data",
    skills: [
      { name: "PostgreSQL", icon: SiPostgresql, color: "#699eca" },
      { name: "MySQL", icon: SiMysql, color: "#5c91b5" },
      { name: "MongoDB", icon: SiMongodb, color: "#47a248" },
      { name: "Redis", icon: SiRedis, color: "#dc382d" },
      { name: "Neo4j", icon: TbTopologyStar, color: "#4f9fd9" },
      { name: "Elasticsearch", icon: SiElasticsearch, color: "#00bfb3" },
      { name: "Apache Kafka", icon: SiApachekafka, color: "#f3eee1" },
      { name: "ETL", icon: TbTransform, color: "#e6b86a" },
    ],
  },
];

export function SkillsSection() {
  const rowsRef = useRef<HTMLDivElement>(null);

  // Each row's logos fade in one after another the first time it is reached.
  useEffect(() => {
    const rows = rowsRef.current;
    if (!rows) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.toggleAttribute("data-visible", true);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    for (const row of rows.children) observer.observe(row);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="skills" className={styles.section} aria-labelledby="skills-title">
      <div className={styles.inner}>
        <header className={styles.header}>
          <div className={styles.headingGroup}>
            <p>Technical toolkit</p>
            <h2 id="skills-title">Skills</h2>
          </div>
          <p className={styles.headerDescription}>
            A focused toolkit spanning intelligent systems, software
            engineering, data platforms, and interface design.
          </p>
        </header>

        <div ref={rowsRef}>
          {SKILL_GROUPS.map((group) => (
            <div key={group.id} className={styles.row}>
              <h3>{group.label}</h3>
              <ul>
                {group.skills.map((skill, index) => {
                  const Icon = skill.icon;
                  return (
                    <li key={skill.name} style={{ "--i": index } as CSSProperties}>
                      <Icon style={{ color: skill.color }} aria-hidden="true" />
                      <span>{skill.name}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
