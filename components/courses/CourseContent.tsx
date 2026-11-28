"use client";

// Course learning area for enrolled students / owner / admin. Tabs switch
// between lectures, exercises, forum and chat; all gated by Firestore rules.

import { useState } from "react";
import { LecturePlayer } from "./LecturePlayer";
import { ExerciseSubmission } from "./ExerciseSubmission";
import { CertificateButton } from "./CertificateButton";
import { ForumThreads } from "@/components/forum/ForumThreads";
import { ChatRoom } from "@/components/chat/ChatRoom";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { Exercise, Lecture, Module } from "@/types";

type Tab = "lectures" | "exercises" | "forum" | "chat";

export function CourseContent({
  courseId,
  modules,
  lectures,
  exercises,
  canManage,
}: {
  courseId: string;
  modules: Module[];
  lectures: Lecture[];
  exercises: Exercise[];
  canManage: boolean;
}) {
  const t = useTranslations("courses");
  const [tab, setTab] = useState<Tab>("lectures");
  const [active, setActive] = useState<Lecture | null>(lectures[0] ?? null);

  const tabs: { id: Tab; label: string }[] = [
    { id: "lectures", label: t("lectures") },
    { id: "exercises", label: t("exercises") },
    { id: "forum", label: t("forum") },
    { id: "chat", label: t("chat") },
  ];

  const lecturesByModule = modules.map((m) => ({
    module: m,
    lectures: lectures.filter((l) => l.moduleId === m.id),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1 border-b border-slate-200">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={cn(
              "border-b-2 px-4 py-2 text-sm font-medium transition",
              tab === tb.id
                ? "border-brand-600 text-brand-700"
                : "border-transparent text-slate-500 hover:text-slate-800",
            )}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {tab === "lectures" && (
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          <aside className="space-y-4">
            {lecturesByModule.map(({ module, lectures: ls }) => (
              <div key={module.id}>
                <h4 className="mb-1 text-sm font-semibold text-slate-900">{module.title}</h4>
                <ul className="space-y-1">
                  {ls.map((l) => (
                    <li key={l.id}>
                      <button
                        onClick={() => setActive(l)}
                        className={cn(
                          "w-full rounded-md px-3 py-2 text-left text-sm",
                          active?.id === l.id
                            ? "bg-brand-50 text-brand-700"
                            : "text-slate-600 hover:bg-slate-50",
                        )}
                      >
                        {l.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </aside>
          <LecturePlayer lecture={active} />
        </div>
      )}

      {tab === "exercises" && (
        <div className="space-y-4">
          {exercises.map((ex) => (
            <ExerciseSubmission key={ex.id} courseId={courseId} exercise={ex} />
          ))}
          {exercises.length > 0 && <CertificateButton courseId={courseId} />}
        </div>
      )}

      {tab === "forum" && <ForumThreads courseId={courseId} />}
      {tab === "chat" && <ChatRoom courseId={courseId} />}

      {canManage && <p className="text-xs text-slate-400">You are viewing as course staff.</p>}
    </div>
  );
}
