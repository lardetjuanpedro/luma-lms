"use client";

// Right panel: inspector for the currently selected block. Reads the selected
// node's props from the editor state and writes changes back via setProp.

import { useEditor } from "@craftjs/core";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = Record<string, unknown>;

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 w-full rounded-md border border-slate-300 bg-white px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export function Inspector() {
  const t = useTranslations("builder");
  const { selected, actions, query } = useEditor((state) => ({
    selected: state.events.selected,
    actions: state.actions,
    query: state.query,
  }));

  const selectedId = selected?.size ? Array.from(selected)[0] : null;
  const node = selectedId ? query.node(selectedId).get() : null;
  const type = node?.data?.type
    ? typeof node.data.type === "string"
      ? node.data.type
      : (node.data.type as { resolvedName: string }).resolvedName
    : null;
  const props = (node?.data?.props ?? {}) as Props;

  const setProp = (patch: (p: Props) => void) => {
    if (selectedId) actions.setProp(selectedId, patch);
  };

  const text = (value: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setProp((p) => {
      p[value] = e.target.value;
    });

  const number = (value: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setProp((p) => {
      p[value] = Number(e.target.value);
    });

  const select = (value: string) => (v: string) =>
    setProp((p) => {
      p[value] = v;
    });

  if (!selectedId || !node || !type) {
    return (
      <aside className="w-72 shrink-0 border-l border-slate-200 bg-white p-4 text-sm text-slate-500">
        {t("nothingSelected")}
      </aside>
    );
  }

  return (
    <aside className="w-72 shrink-0 space-y-4 overflow-y-auto border-l border-slate-200 bg-white p-4">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {t("inspector")}
      </h3>

      {type === "text" && (
        <>
          <Field label="Text">
            <Textarea value={(props.text as string) ?? ""} onChange={text("text")} />
          </Field>
          <Field label="Variant">
            <Select
              value={(props.variant as string) ?? "p"}
              options={["h1", "h2", "h3", "p"]}
              onChange={select("variant")}
            />
          </Field>
          <Field label="Align">
            <Select
              value={(props.align as string) ?? "left"}
              options={["left", "center", "right"]}
              onChange={select("align")}
            />
          </Field>
        </>
      )}

      {type === "richText" && (
        <Field label="HTML">
          <Textarea
            rows={8}
            value={(props.html as string) ?? ""}
            onChange={text("html")}
          />
        </Field>
      )}

      {type === "youtube" && (
        <Field label="YouTube video ID">
          <Input value={(props.videoId as string) ?? ""} onChange={text("videoId")} />
        </Field>
      )}

      {type === "driveDoc" && (
        <Field label="Google Drive file ID">
          <Input value={(props.fileId as string) ?? ""} onChange={text("fileId")} />
        </Field>
      )}

      {type === "githubImage" && (
        <>
          <Field label="Image URL">
            <Input value={(props.src as string) ?? ""} onChange={text("src")} />
          </Field>
          <Field label="Alt text">
            <Input value={(props.alt as string) ?? ""} onChange={text("alt")} />
          </Field>
        </>
      )}

      {type === "button" && (
        <>
          <Field label="Label">
            <Input value={(props.label as string) ?? ""} onChange={text("label")} />
          </Field>
          <Field label="URL">
            <Input value={(props.href as string) ?? ""} onChange={text("href")} />
          </Field>
          <Field label="Variant">
            <Select
              value={(props.variant as string) ?? "primary"}
              options={["primary", "secondary", "outline"]}
              onChange={select("variant")}
            />
          </Field>
        </>
      )}

      {type === "container" && (
        <>
          <Field label="Direction">
            <Select
              value={(props.direction as string) ?? "column"}
              options={["row", "column", "grid"]}
              onChange={select("direction")}
            />
          </Field>
          {(props.direction === "grid" || props.direction === undefined) && (
            <Field label="Columns">
              <Input
                type="number"
                min={1}
                value={(props.columns as number) ?? 2}
                onChange={number("columns")}
              />
            </Field>
          )}
          <Field label="Gap (px)">
            <Input
              type="number"
              min={0}
              value={(props.gap as number) ?? 16}
              onChange={number("gap")}
            />
          </Field>
          <Field label="Padding (px)">
            <Input
              type="number"
              min={0}
              value={(props.padding as number) ?? 16}
              onChange={number("padding")}
            />
          </Field>
        </>
      )}
    </aside>
  );
}
