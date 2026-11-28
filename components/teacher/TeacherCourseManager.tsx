"use client";

// Teacher course management: publish toggle, enrolment approval, and CRUD for
// modules, lectures and exercises — plus grading student submissions. Writes
// that mutate course content go directly to Firestore (the security rules allow
// the owner/teacher to write modules/lectures/exercises); course-level metadata
// is also owner-writable per the rules.

import { useEffect, useState } from "react";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  collectionGroup,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
  type DocumentReference,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
import type { Course, Exercise, Lecture, LectureType, Module, Submission } from "@/types";

export function TeacherCourseManager({ courseId }: { courseId: string }) {
  const t = useTranslations("teacher");
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionWithRef[]>([]);

  // Live course doc.
  useEffect(() => {
    return onSnapshot(doc(db, "courses", courseId), (snap) =>
      setCourse(snap.exists() ? ({ id: snap.id, ...snap.data() } as Course) : null),
    );
  }, [courseId]);

  // Modules, lectures, exercises, submissions.
  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, "courses", courseId, "modules")),
      (snap) => setModules(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Module))),
    );
    return unsub;
  }, [courseId]);

  useEffect(() => {
    const unsubs: (() => void)[] = [];
    modules.forEach((m) => {
      unsubs.push(
        onSnapshot(
          query(collection(db, "courses", courseId, "modules", m.id, "lectures")),
          (snap) =>
            setLectures((prev) => [
              ...prev.filter((l) => l.moduleId !== m.id),
              ...snap.docs.map((d) => ({ id: d.id, ...d.data() } as Lecture)),
            ]),
        ),
      );
    });
    return () => unsubs.forEach((u) => u());
  }, [courseId, modules]);

  useEffect(() => {
    return onSnapshot(
      query(collection(db, "courses", courseId, "exercises")),
      (snap) => setExercises(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Exercise))),
    );
  }, [courseId]);

  useEffect(() => {
    // Requires a collection-group index: collection `progress`, field `courseId`.
    return onSnapshot(
      query(collectionGroup(db, "progress"), where("courseId", "==", courseId)),
      (snap) =>
        setSubmissions(
          snap.docs.map((d) => ({ id: d.id, ...d.data(), ref: d.ref } as SubmissionWithRef)),
        ),
    );
  }, [courseId]);

  if (!course) return <p className="text-sm text-slate-500">{t("common.loading")}</p>;

  async function togglePublish() {
    await updateDoc(doc(db, "courses", courseId), { published: !course?.published });
  }

  async function approve(uid: string) {
    await updateDoc(doc(db, "courses", courseId), {
      pendingEnrolments: arrayRemove(uid),
      enrolledStudentUids: arrayUnion(uid),
    });
  }

  async function reject(uid: string) {
    await updateDoc(doc(db, "courses", courseId), { pendingEnrolments: arrayRemove(uid) });
  }

  return (
    <div className="space-y-6">
      {/* Publish + enrolments */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>{t("enrolments")}</CardTitle>
          <Button variant={course.published ? "outline" : "primary"} onClick={togglePublish}>
            {course.published ? "Unpublish" : t("published")}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-slate-500">{t("pending")}</h4>
            {course.pendingEnrolments.length === 0 ? (
              <p className="text-sm text-slate-400">—</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {course.pendingEnrolments.map((uid) => (
                  <li key={uid} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
                    <span className="font-mono text-sm text-slate-600">{uid}</span>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => approve(uid)}>{t("approve")}</Button>
                      <Button size="sm" variant="ghost" onClick={() => reject(uid)}>
                        {t("common.cancel", { defaultValue: "Reject" })}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h4 className="text-sm font-medium text-slate-500">Enrolled ({course.enrolledStudentUids.length})</h4>
          </div>
        </CardContent>
      </Card>

      {/* Modules & lectures */}
      <Card>
        <CardHeader>
          <CardTitle>{t("courses.modules", { defaultValue: "Modules & lectures" })}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AddModule courseId={courseId} />
          {modules.map((m) => (
            <div key={m.id} className="rounded-md border border-slate-200 p-3">
              <p className="font-medium text-slate-900">{m.title}</p>
              <ul className="mt-2 space-y-1">
                {lectures
                  .filter((l) => l.moduleId === m.id)
                  .map((l) => (
                    <li key={l.id} className="text-sm text-slate-600">
                      {l.title} · <span className="text-slate-400">{l.type}</span>
                    </li>
                  ))}
              </ul>
              <AddLecture courseId={courseId} moduleId={m.id} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Exercises */}
      <Card>
        <CardHeader>
          <CardTitle>Exercises</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <AddExercise courseId={courseId} />
          {exercises.map((ex) => (
            <div key={ex.id} className="rounded-md bg-slate-50 p-3">
              <p className="font-medium text-slate-900">{ex.title}</p>
              <p className="text-sm text-slate-500">{ex.instructions}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Submissions / grading */}
      <Card>
        <CardHeader>
          <CardTitle>Submissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {submissions.length === 0 ? (
            <p className="text-sm text-slate-400">—</p>
          ) : (
            submissions.map((s) => (
              <SubmissionRow key={s.id} submission={s} exercises={exercises} />
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function AddModule({ courseId }: { courseId: string }) {
  const [title, setTitle] = useState("");
  async function add() {
    if (!title.trim()) return;
    await addDoc(collection(db, "courses", courseId, "modules"), {
      courseId,
      title: title.trim(),
      order: Date.now(),
    });
    setTitle("");
  }
  return (
    <div className="flex gap-2">
      <Input placeholder="New module title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Button size="sm" onClick={add}>Add module</Button>
    </div>
  );
}

function AddLecture({ courseId, moduleId }: { courseId: string; moduleId: string }) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<LectureType>("video");
  const [value, setValue] = useState("");

  async function add() {
    if (!title.trim()) return;
    const base = { courseId, moduleId, title: title.trim(), type, order: Date.now() };
    const extra =
      type === "video"
        ? { videoId: value }
        : type === "drive-doc"
          ? { fileId: value }
          : type === "html-embed"
            ? { code: value }
            : { exerciseId: value };
    await addDoc(collection(db, "courses", courseId, "modules", moduleId, "lectures"), {
      ...base,
      ...extra,
    });
    setTitle("");
    setValue("");
  }

  return (
    <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
      <div className="flex gap-2">
        <Input placeholder="Lecture title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as LectureType)}
          className="h-10 rounded-md border border-slate-300 bg-white px-2 text-sm"
        >
          <option value="video">video</option>
          <option value="drive-doc">drive-doc</option>
          <option value="html-embed">html-embed</option>
          <option value="exercise">exercise</option>
        </select>
      </div>
      <div className="flex gap-2">
        <Input
          placeholder={type === "html-embed" ? "HTML/CSS/JS source" : type === "video" ? "YouTube ID" : type === "drive-doc" ? "Drive file ID" : "Exercise ID"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <Button size="sm" onClick={add}>Add lecture</Button>
      </div>
    </div>
  );
}

function AddExercise({ courseId }: { courseId: string }) {
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  async function add() {
    if (!title.trim()) return;
    await addDoc(collection(db, "courses", courseId, "exercises"), {
      courseId,
      title: title.trim(),
      instructions: instructions.trim(),
    });
    setTitle("");
    setInstructions("");
  }
  return (
    <div className="space-y-2">
      <Input placeholder="Exercise title" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Textarea placeholder="Instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
      <Button size="sm" onClick={add}>Add exercise</Button>
    </div>
  );
}

type SubmissionWithRef = Submission & { ref: DocumentReference };

function SubmissionRow({
  submission,
  exercises,
}: {
  submission: SubmissionWithRef;
  exercises: Exercise[];
}) {
  const [score, setScore] = useState(submission.score ?? "");
  const [feedback, setFeedback] = useState(submission.feedback ?? "");

  const exerciseTitle =
    exercises.find((e) => e.id === submission.id)?.title ?? submission.id;

  async function grade() {
    await updateDoc(submission.ref, {
      status: "graded",
      score: Number(score),
      feedback,
    });
  }

  return (
    <div className="rounded-md border border-slate-200 p-3">
      <p className="text-sm font-medium text-slate-900">
        {exerciseTitle} · <span className="font-mono text-xs text-slate-400">{submission.uid}</span>
      </p>
      <p className="mt-1 text-sm text-slate-600">{submission.answer}</p>
      <div className="mt-2 flex gap-2">
        <Input
          type="number"
          placeholder="Score"
          className="w-24"
          value={score}
          onChange={(e) => setScore(e.target.value)}
        />
        <Input
          placeholder="Feedback"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />
        <Button size="sm" onClick={grade}>
          {submission.status === "graded" ? "Update" : "Grade"}
        </Button>
      </div>
    </div>
  );
}
