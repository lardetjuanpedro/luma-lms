"use client";

// Student's own submissions + teacher feedback, live via onSnapshot. Firestore
// rules ensure a student can only read their own progress document.

import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { formatDate } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { Submission } from "@/types";

export function ProgressList() {
  const t = useTranslations("student");
  const [items, setItems] = useState<Submission[]>([]);
  const uid = auth.currentUser?.uid;

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(collection(db, "users", uid, "progress"), (snap) =>
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Submission))),
    );
  }, [uid]);

  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-900">{t("progress")}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-slate-500">—</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-slate-500">{item.id}</span>
                <span
                  className={
                    "rounded-full px-2 py-0.5 text-xs font-medium " +
                    (item.status === "graded"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700")
                  }
                >
                  {item.status}
                </span>
              </div>
              {item.feedback && (
                <p className="mt-2 text-sm text-slate-700">
                  <span className="font-medium">{t("courses.feedback", { defaultValue: "Feedback" })}:</span>{" "}
                  {item.feedback}
                  {item.score != null && <span> ({item.score} pts)</span>}
                </p>
              )}
              {item.submittedAt && (
                <p className="mt-1 text-xs text-slate-400">{formatDate(item.submittedAt)}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
