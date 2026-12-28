import { CursorTrail } from "@/app/_components/effects/cursor-trail";
import { SectionMotion } from "@/app/_components/effects/section-motion";
import { SiteStarfield } from "@/app/_components/effects/site-starfield";
import { Snowball } from "@/app/_components/effects/snowball";
import { ResumeViewer } from "@/app/_components/resume/resume-viewer";
import { ImageRevealHero } from "@/app/_components/hero/image-reveal-hero";
import { AboutSection } from "@/app/_components/sections/about/about-section";
import { CertificationsSection } from "@/app/_components/sections/certifications/certifications-section";
import { ContactSection } from "@/app/_components/sections/contact/contact-section";
import { NewsSection } from "@/app/_components/sections/news/news-section";
import { EducationSection } from "@/app/_components/sections/education/education-section";
import { ExperienceSection } from "@/app/_components/sections/experience/experience-section";
import { PhotosSection } from "@/app/_components/sections/photos/photos-section";
import { ProjectsSection } from "@/app/_components/sections/projects/projects-section";
import { SkillsSection } from "@/app/_components/sections/skills/skills-section";

export default function Home() {
  return (
    <>
      <SiteStarfield />
      <main id="main-content">
        <ImageRevealHero />
        <AboutSection />
        <NewsSection />
        <EducationSection />
        <CertificationsSection />
        <SkillsSection />
        <ExperienceSection />
        <ProjectsSection />
        <PhotosSection />
        <ContactSection />
      </main>
      <Snowball />
      <CursorTrail />
      <SectionMotion />
      <ResumeViewer />
    </>
  );
}
