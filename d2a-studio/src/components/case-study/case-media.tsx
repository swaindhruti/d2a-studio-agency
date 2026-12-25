"use client";

import { type RefObject, useEffect, useRef } from "react";
import { caseStudy } from "@/content/site";
import type { Project } from "@/content/projects";
import { gsap } from "@/lib/gsap";

type CaseMediaProps = {
  project: Project;
  paused: boolean;
  progress: RefObject<HTMLSpanElement | null>;
  onDuration: (seconds: number) => void;
};

/** The full-screen video, or the design's moving gradient until there is one. */
export function CaseMedia({
  project,
  paused,
  progress,
  onDuration,
}: CaseMediaProps) {
  const video = useRef<HTMLVideoElement>(null);
  const { palette } = project;

  useEffect(() => {
    if (paused) video.current?.pause();
    // Browsers can refuse autoplay; the poster stays up and Play still works
    else video.current?.play().catch(() => {});
  }, [paused, project.slug]);

  if (project.video) {
    return (
      <div className="cs-video has-video" aria-hidden="true">
        <video
          key={project.slug}
          ref={video}
          src={project.video}
          poster={project.poster || undefined}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => onDuration(e.currentTarget.duration)}
          onTimeUpdate={({ currentTarget: { currentTime, duration } }) =>
            gsap.set(progress.current, { scaleX: currentTime / duration || 0 })
          }
        />
      </div>
    );
  }

  const blob = (color: string) =>
    `radial-gradient(circle, ${color}, transparent 65%)`;

  return (
    <div
      className="cs-video"
      aria-hidden="true"
      style={{
        background: `linear-gradient(180deg, ${palette.top} 0%, ${palette.warm} 28%, ${palette.mid} 62%, ${palette.base} 100%)`,
      }}
    >
      <div className="cs-vb cs-vb1" style={{ background: blob(palette.light) }} />
      <div className="cs-vb cs-vb2" style={{ background: blob(palette.cool) }} />
      <div className="cs-vb cs-vb3" style={{ background: blob(palette.accent) }} />
      <div className="ribs" />
      <div className="grain [--grain:0.5]" />
      <span className="cs-vlabel">{caseStudy.videoPlaceholder}</span>
    </div>
  );
}
