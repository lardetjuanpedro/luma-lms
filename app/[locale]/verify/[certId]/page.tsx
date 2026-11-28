import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getCertificate } from "@/lib/certificates";
import { formatDate } from "@/lib/utils";

// Public certificate verification by ID. Because the certificate document
// snapshots the learner name, course title and issue date, verification stays
// correct even if the course or user is later edited.
export default async function VerifyPage({
  params,
}: {
  params: Promise<{ locale: string; certId: string }>;
}) {
  const { locale, certId } = await params;
  setRequestLocale(locale);

  const cert = await getCertificate(certId);
  if (!cert) notFound();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="text-4xl">🏆</div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Certificate verified</h1>
        <p className="mt-2 text-lg text-brand-700">{cert.learnerName}</p>
        <p className="text-slate-600">{cert.courseTitle}</p>
        <p className="mt-4 text-sm text-slate-500">
          Issued {formatDate(cert.issueDate)}
        </p>
        <p className="mt-2 font-mono text-xs text-slate-400">{cert.id}</p>
      </div>
    </main>
  );
}
