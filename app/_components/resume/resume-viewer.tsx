"use client";

import { useEffect, useRef, useState } from "react";
import { assetPath } from "@/app/_lib/asset-path";
import styles from "./resume-viewer.module.css";

export const RESUME_PDF = assetPath("Sai%20Rithwik%20Kukunuri%20Resume.pdf");
const RESUME_IMAGE = assetPath("resume/resume-page.png");

/**
 * On-page résumé viewer. Any link marked with `data-resume-viewer` opens the
 * résumé in an overlay instead of leaving the site; ⌘/Ctrl-click and
 * middle-click still open the PDF in a new tab. Visiting `#resume` opens it too.
 * Without JavaScript the links simply open the PDF.
 */
export function ResumeViewer() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const open = () => {
      setRequested(true);
      if (!dialog.open) dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    };

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[data-resume-viewer]");
      if (!link) return;
      event.preventDefault();
      open();
    };

    const handleHash = () => {
      if (window.location.hash === "#resume") open();
    };

    const handleClose = () => {
      document.documentElement.style.overflow = "";
      if (window.location.hash === "#resume") {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    };

    // Clicking the dimmed backdrop (outside the panel) closes the viewer.
    const handleBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };

    document.addEventListener("click", handleClick);
    window.addEventListener("hashchange", handleHash);
    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("click", handleBackdrop);
    handleHash();

    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("hashchange", handleHash);
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleBackdrop);
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="resume-viewer-title"
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.kicker}>Résumé</span>
            <h2 id="resume-viewer-title" className={styles.title}>
              Sai Rithwik Kukunuri
            </h2>
          </div>
          <div className={styles.actions}>
            <a
              className={styles.secondary}
              href={RESUME_PDF}
              target="_blank"
              rel="noreferrer noopener"
            >
              Open PDF
            </a>
            <a
              className={styles.primary}
              href={RESUME_PDF}
              download="Sai Rithwik Kukunuri Resume.pdf"
            >
              Download
            </a>
            <button
              type="button"
              className={styles.close}
              aria-label="Close résumé"
              onClick={() => dialogRef.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        </header>

        <div className={styles.body}>
          <div className={styles.paper} data-loaded={loaded}>
            {requested && (
              // A plain img: the page is a pre-rendered static asset and only
              // loads once the viewer is first opened.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={RESUME_IMAGE}
                alt="Résumé of Sai Rithwik Kukunuri: education, skills, experience, projects, and certifications"
                width={1445}
                height={1870}
                onLoad={() => setLoaded(true)}
              />
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
