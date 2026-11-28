"use client";

// Top toolbar: save (serialises the block tree → Firestore), undo/redo, and the
// locale switcher for editing per-locale overrides.

import { useEditor } from "@craftjs/core";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export interface ToolbarProps {
  locale: string;
  locales: string[];
  saving: boolean;
  error: string | null;
  onSave: (serialized: string) => Promise<void>;
  onLocaleChange: (locale: string) => void;
}

export function Toolbar({
  locale,
  locales,
  saving,
  error,
  onSave,
  onLocaleChange,
}: ToolbarProps) {
  const t = useTranslations("builder");
  const { canUndo, canRedo, actions, query } = useEditor((state) => ({
    canUndo: state.query.history.canUndo(),
    canRedo: state.query.history.canRedo(),
    actions: state.actions,
    query: state.query,
  }));

  return (
    <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2">
      <Button variant="outline" size="sm" disabled={!canUndo} onClick={() => actions.history.undo()}>
        {t("undo")}
      </Button>
      <Button variant="outline" size="sm" disabled={!canRedo} onClick={() => actions.history.redo()}>
        {t("redo")}
      </Button>

      <div className="mx-2 h-6 w-px bg-slate-200" />

      <label className="flex items-center gap-2 text-sm text-slate-600">
        {t("locale")}
        <select
          value={locale}
          onChange={(e) => onLocaleChange(e.target.value)}
          className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm"
        >
          {locales.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </label>

      <div className="ml-auto flex items-center gap-3">
        {error && <span className="text-sm text-red-600">{error}</span>}
        <Button
          size="sm"
          disabled={saving}
          onClick={() => onSave(query.serialize())}
        >
          {saving ? t("saving") : t("save")}
        </Button>
      </div>
    </div>
  );
}
