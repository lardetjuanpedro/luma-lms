"use client";

// Teacher course list + creation form. Creation posts to /api/courses so the
// server can pin `ownerUid` from the verified token (no ownership spoofing).

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { authFetch } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
import type { Course } from "@/types";

export function TeacherCourseList({ courses }: { courses: Course[] }) {
  const t = useTranslations("teacher");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setBusy(true);
    setError(null);
    try {
      const res = await authFetch("/api/courses", {
        method: "POST",
        body: { title, description },
      });
      const course = await res.json();
      window.location.href = `/teacher/courses/${course.id}`;
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card>
        <CardContent className="space-y-3 pt-6">
          <h2 className="font-semibold text-slate-900">{t("newCourse")}</h2>
          <div className="space-y-1">
            <Label>{t("title_field")}</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>{t("description_field")}</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <Button disabled={busy || !title.trim()} onClick={create}>
            {t("common.create", { defaultValue: "Create" })}
          </Button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </CardContent>
      </Card>

      <div className="space-y-3">
        {courses.map((course) => (
          <Link
            key={course.id}
            href={`/teacher/courses/${course.id}`}
            className="block rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-300"
          >
            <div className="flex items-center justify-between">
              <p className="font-medium text-slate-900">{course.title}</p>
              <span
                className={
                  "rounded-full px-2 py-0.5 text-xs font-medium " +
                  (course.published
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-600")
                }
              >
                {course.published ? t("published") : "draft"}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {course.enrolledStudentUids.length} enrolled ·{" "}
              {course.pendingEnrolments.length} {t("pending").toLowerCase()}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
