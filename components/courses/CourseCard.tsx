"use client";

// A course card with an enrolment CTA. The button posts to a server route that
// verifies the caller's role and atomically writes the UID to pendingEnrolments
// — direct client writes to course documents are disallowed by the rules.

import { useState } from "react";
import { auth } from "@/lib/firebase/client";
import { authFetch } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslations } from "next-intl";

export interface CourseCardData {
  id: string;
  title: string;
  description: string;
  coverImageUrl?: string;
  enrolledStudentUids: string[];
  pendingEnrolments: string[];
}

export function CourseCard({ course }: { course: CourseCardData }) {
  const t = useTranslations("courses");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uid = auth.currentUser?.uid ?? null;
  const isEnrolled = !!uid && course.enrolledStudentUids.includes(uid);
  const isPending = !!uid && course.pendingEnrolments.includes(uid);

  async function requestEnrolment() {
    setBusy(true);
    setError(null);
    try {
      await authFetch(`/api/courses/${course.id}/enrolments`, {
        method: "POST",
        body: { action: "request" },
      });
      window.location.reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      {course.coverImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={course.coverImageUrl}
          alt={course.title}
          className="h-40 w-full object-cover"
        />
      )}
      <CardHeader>
        <CardTitle>{course.title}</CardTitle>
        <CardDescription className="line-clamp-3">{course.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto flex items-center justify-between gap-2">
        {!uid || (!isEnrolled && !isPending) ? (
          <Button size="sm" disabled={busy} onClick={requestEnrolment}>
            {t("enrol")}
          </Button>
        ) : isEnrolled ? (
          <span className="text-sm font-medium text-emerald-600">{t("enrolled")}</span>
        ) : (
          <span className="text-sm font-medium text-amber-600">{t("pendingApproval")}</span>
        )}
        {error && <span className="text-xs text-red-600">{error}</span>}
      </CardContent>
    </Card>
  );
}
