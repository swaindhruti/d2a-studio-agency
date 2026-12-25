"use client";

import { type RefObject, useRef } from "react";
import { CaseStudy } from "@/components/case-study/case-study";
import { projects } from "@/content/projects";
import { EASE, gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { lockScroll } from "@/lib/scroll-lock";

type CaseStudyModalProps = {
  slug: string;
  closing: boolean;
  /** The project row the modal grows out of and shrinks back into. */
  row: RefObject<HTMLElement | null>;
  onRequestClose: () => void;
  onClosed: () => void;
};

const FULL = "inset(0px 0px 0px 0px round 0px)";

/** The clip-path that shows only the row, or a centre line without one. */
function rowInset(row: HTMLElement | null) {
  const { innerWidth: width, innerHeight: height } = window;
  const bounds = row?.getBoundingClientRect();
  const [top, right, bottom, left] = bounds
    ? [
        bounds.top,
        width - bounds.right,
        height - bounds.bottom,
        bounds.left,
      ]
    : [height / 2, 0, height / 2, 0];
  const px = (n: number) => `${Math.max(0, Math.round(n))}px`;
  return `inset(${px(top)} ${px(right)} ${px(bottom)} ${px(left)} round 14px)`;
}

export function CaseStudyModal({
  slug,
  closing,
  row,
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

      if (!prefersReducedMotion()) {
        gsap.fromTo(
          el,
          { clipPath: rowInset(row.current) },
          {
            clipPath: FULL,
            duration: 0.95,
            ease: EASE.swing,
            clearProps: "clipPath",
          },
        );
      }
      return unlockScroll;
    },
    { scope: dialog },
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
      el.scrollTop = 0;
      gsap.fromTo(
        el,
        { clipPath: FULL },
        {
          clipPath: rowInset(row.current),
          duration: 0.75,
          ease: EASE.swing,
          overwrite: true,
          onComplete: finish,
        },
      );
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
