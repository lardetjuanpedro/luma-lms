import "server-only";

// Certificate issuance. The certificate document is persisted to Firestore
// BEFORE the PDF is generated, so a certificate stays verifiable even if the
// course title or learner's name changes later.

import { createElement } from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { CertificatePdf } from "@/components/certificates/CertificatePdf";
import { adminDb } from "@/lib/firebase/admin";
import { listExercises } from "@/lib/db/courses";
import { getUser } from "@/lib/db/users";
import type { Certificate } from "@/types";

/** A course is "complete" when the learner has a graded submission for every
 *  exercise in the course. Lectures with no exercises fall back to progress. */
export async function isCourseCompleted(uid: string, courseId: string): Promise<boolean> {
  const exercises = await listExercises(courseId);
  if (exercises.length === 0) return false;

  const progress = await adminDb
    .collection(`users/${uid}/progress`)
    .where("courseId", "==", courseId)
    .get();

  const graded = new Set(
    progress.docs
      .filter((d) => d.data().status === "graded")
      .map((d) => d.id),
  );

  return exercises.every((ex) => graded.has(ex.id));
}

export interface IssueCertificateInput {
  uid: string;
  courseId: string;
  courseTitle: string;
  issuerName: string;
}

/** Persist (or reuse) a certificate document and return its data + PDF bytes. */
export async function issueCertificate(input: IssueCertificateInput): Promise<{
  certificate: Certificate;
  pdf: Buffer;
}> {
  const user = await getUser(input.uid);
  const learnerName = user?.displayName ?? user?.email ?? input.uid;

  // Reuse an existing certificate for the same user + course.
  const existing = await adminDb
    .collection("certificates")
    .where("uid", "==", input.uid)
    .where("courseId", "==", input.courseId)
    .limit(1)
    .get();

  let certificate: Certificate;

  if (!existing.empty) {
    certificate = { id: existing.docs[0].id, ...existing.docs[0].data() } as Certificate;
  } else {
    const ref = adminDb.collection("certificates").doc();
    certificate = {
      id: ref.id,
      courseId: input.courseId,
      uid: input.uid,
      learnerName,
      courseTitle: input.courseTitle,
      issueDate: new Date().toISOString().slice(0, 10),
      issuedAt: Date.now(),
    };
    // Persist BEFORE generating the PDF (verifiability guarantee).
    await ref.set(certificate);
  }

  const pdf = await renderToBuffer(
    createElement(CertificatePdf, {
      learnerName: certificate.learnerName,
      courseTitle: certificate.courseTitle,
      issueDate: certificate.issueDate,
      certificateId: certificate.id,
      issuerName: input.issuerName,
    }),
  );

  return { certificate, pdf };
}

export async function getCertificate(certId: string): Promise<Certificate | null> {
  const snap = await adminDb.collection("certificates").doc(certId).get();
  return snap.exists ? ({ id: snap.id, ...snap.data() } as Certificate) : null;
}
