"use client";

// Certificates issued to the current student, live via onSnapshot. Each is
// publicly verifiable at /verify/{certId}.

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { useTranslations } from "next-intl";
import type { Certificate } from "@/types";

export function CertificatesList() {
  const t = useTranslations("student");
  const [certs, setCerts] = useState<Certificate[]>([]);
  const uid = auth.currentUser?.uid;

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      query(collection(db, "certificates"), where("uid", "==", uid)),
      (snap) => setCerts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Certificate))),
    );
  }, [uid]);

  return (
    <section>
      <h2 className="text-xl font-semibold text-slate-900">{t("certificates")}</h2>
      {certs.length === 0 ? (
        <p className="mt-2 text-slate-500">—</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {certs.map((cert) => (
            <li key={cert.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="font-medium text-slate-900">{cert.courseTitle}</p>
              <p className="text-sm text-slate-500">{cert.issueDate}</p>
              <p className="mt-1 font-mono text-xs text-slate-400">{cert.id}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
