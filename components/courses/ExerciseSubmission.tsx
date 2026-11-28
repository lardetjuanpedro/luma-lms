"use client";

// Exercise submission + feedback. Students write their own progress document
// (status: "submitted"); teachers grade it (status: "graded" + score/feedback).
// Firestore rules enforce exactly this matrix — a student cannot self-grade.

import { useEffect, useState } from "react";
import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
import type { Exercise, Submission } from "@/types";

export function ExerciseSubmission({
  courseId,
  exercise,
}: {
  courseId: string;
  exercise: Exercise;
}) {
  const t = useTranslations("courses");
  const tc = useTranslations("common");
  const [answer, setAnswer] = useState("");
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [busy, setBusy] = useState(false);

  const uid = auth.currentUser?.uid ?? null;

  useEffect(() => {
    if (!uid) return;
    const ref = doc(db, "users", uid, "progress", exercise.id);
    return onSnapshot(ref, (snap) =>
      setSubmission(snap.exists() ? (snap.data() as Submission) : null),
    );
  }, [uid, exercise.id]);

  async function submit() {
    if (!uid || !answer.trim()) return;
    setBusy(true);
    try {
      await setDoc(doc(db, "users", uid, "progress", exercise.id), {
        uid,
        courseId,
        exerciseId: exercise.id,
        status: "submitted",
        answer: answer.trim(),
        score: null,
        feedback: null,
        submittedAt: serverTimestamp(),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h4 className="font-medium text-slate-900">{exercise.title}</h4>
      <p className="mt-1 text-sm text-slate-500">{exercise.instructions}</p>

      {submission?.status === "graded" ? (
        <div className="mt-3 rounded-md bg-emerald-50 p-3 text-sm">
          <p className="font-medium text-emerald-700">
            {t("feedback")}: {submission.score ?? "–"} pts
          </p>
          <p className="mt-1 text-emerald-800">{submission.feedback}</p>
        </div>
      ) : (
        <>
          <Textarea
            className="mt-3"
            placeholder="Your answer…"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={submission?.status === "submitted"}
          />
          <div className="mt-2 flex items-center gap-3">
            <Button size="sm" disabled={busy || submission?.status === "submitted"} onClick={submit}>
              {tc("submit")}
            </Button>
            {submission?.status === "submitted" && (
              <span className="text-sm text-amber-600">{t("pendingApproval")}</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
