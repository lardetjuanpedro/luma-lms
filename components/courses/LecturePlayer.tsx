"use client";

// Renders a lecture according to its type. `html-embed` lectures are sanitised
// with DOMPurify and injected into a sandboxed iframe whose `sandbox` attribute
// (allow-scripts, NO allow-same-origin) is the containment boundary that keeps
// untrusted lecture code from escaping its scope.

import { sanitizeLecture } from "@/lib/sanitize";
import type { Lecture } from "@/types";

export function LecturePlayer({ lecture }: { lecture: Lecture | null }) {
  if (!lecture) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
        Select a lecture
      </div>
    );
  }

  switch (lecture.type) {
    case "video":
      return (
        <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube.com/embed/${lecture.videoId ?? ""}`}
            title={lecture.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );

    case "drive-doc":
      return (
        <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200">
          <iframe
            className="h-full w-full"
            src={`https://drive.google.com/file/d/${lecture.fileId ?? ""}/preview`}
            title={lecture.title}
            allowFullScreen
          />
        </div>
      );

    case "html-embed":
      return (
        <iframe
          className="h-[480px] w-full rounded-lg border border-slate-200 bg-white"
          title={lecture.title}
          sandbox="allow-scripts"
          srcDoc={sanitizeLecture(lecture.code ?? "")}
        />
      );

    case "exercise":
      return (
        <div className="flex h-64 items-center justify-center rounded-lg bg-brand-50 p-6 text-center text-brand-700">
          This lecture links to an exercise — complete it in the Exercises tab.
        </div>
      );

    default:
      return null;
  }
}
