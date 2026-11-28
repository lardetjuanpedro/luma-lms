"use client";

import { useRouter } from "@/i18n/navigation";

/** Inline dropdown that switches which page schema the designer is editing. */
export function PageSwitcher({
  pages,
  current,
}: {
  locale: string;
  pages: string[];
  current: string;
}) {
  const router = useRouter();

  return (
    <select
      className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm shadow-sm"
      value={current}
      onChange={(e) => router.push(`/admin/designer?page=${e.target.value}`)}
    >
      {pages.map((id) => (
        <option key={id} value={id}>
          {id}
        </option>
      ))}
    </select>
  );
}
