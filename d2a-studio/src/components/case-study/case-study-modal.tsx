"use client";

import { type RefObject, useRef } from "react";
import { CaseStudy } from "@/components/case-study/case-study";
import { projects } from "@/content/projects";
import { scrollCaseStudy } from "@/lib/case-study-motion";
import { EASE, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import type { ProjectCurtain } from "@/lib/project-curtain";
import { lockScroll } from "@/lib/scroll-lock";
import { ScrollTrigger } from "@/lib/scroll-trigger";

type CaseStudyModalProps = {
  slug: string;
  closing: boolean;
  /** The strips covering the screen when a click opened the modal. */
  curtain: RefObject<ProjectCurtain | null>;
  onRequestClose: () => void;
  onClosed: () => void;
};

export function CaseStudyModal({
  slug,
  closing,
  curtain,
  onRequestClose,
  onClosed,
}: CaseStudyModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const project = projects.find((item) => item.slug === slug);

  useGSAP(
    () => {
      const el = dialog.current;
      if (!el) return;
      const unlockScroll = lockScroll();
      // A native modal dialog traps focus and makes the page behind it inert
      if (!el.open) el.showModal();
      el.scrollTop = 0;
      el.querySelector<HTMLElement>(".cs-btn")?.focus({ preventScroll: true });

      if (curtain.current) {
        curtain.current.lift(el);
      } else if (!prefersReducedMotion()) {
        // Opened with the browser's Forward button
        gsap.fromTo(
          el,
          { yPercent: 100 },
          {
            yPercent: 0,
            duration: 0.8,
            ease: EASE.line,
            clearProps: "transform",
            // The scroll positions were measured while it was still moving
            onComplete: () =>
              ScrollTrigger.getAll()
                .filter((trigger) => trigger.scroller === el)
                .forEach((trigger) => trigger.refresh()),
          },
        );
      }
      return unlockScroll;
    },
    { scope: dialog },
  );

  // Has to come after the effect above: a closed dialog can't be measured
  useGSAP(
    () => {
      if (dialog.current) scrollCaseStudy(dialog.current, dialog.current);
    },
    { dependencies: [slug], scope: dialog, revertOnUpdate: true },
  );

  useGSAP(
    () => {
      const el = dialog.current;
      if (!el || !closing) return;
      const finish = () => {
        el.close();
        onClosed();
      };
      if (prefersReducedMotion()) {
        finish();
        return;
      }
      gsap.to(el, {
        yPercent: 100,
        duration: 0.65,
        ease: EASE.swing,
        overwrite: true,
        onComplete: finish,
      });
    },
    { dependencies: [closing], scope: dialog, revertOnUpdate: true },
  );

  return (
    <dialog
      ref={dialog}
      className={closing ? "cs cs-modal is-closing" : "cs cs-modal"}
      aria-label={`${project?.name} case study`}
      onCancel={(event) => {
        // Esc: play the closing animation instead of vanishing
        event.preventDefault();
        onRequestClose();
      }}
      onClose={onRequestClose}
    >
      <CaseStudy
        slug={slug}
        mode="modal"
        onClose={onRequestClose}
        scrollToTop={() => dialog.current?.scrollTo(0, 0)}
      />
    </dialog>
  );
}
