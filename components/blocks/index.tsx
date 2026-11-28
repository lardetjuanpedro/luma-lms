// Presentational, SSR-safe block components. These are shared by the public
// renderer (BlockRenderer) and the visual designer (craft.js wrappers), so a
// block always looks identical in the canvas and in production.

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

// ── Text ───────────────────────────────────────────────────────────────────
export interface TextBlockProps {
  text?: string;
  variant?: "h1" | "h2" | "h3" | "p";
  align?: "left" | "center" | "right";
}

export function TextBlock({ text = "", variant = "p", align = "left" }: TextBlockProps) {
  const alignment =
    align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left";
  const base = cn("whitespace-pre-wrap", alignment);

  switch (variant) {
    case "h1":
      return <h1 className={cn(base, "text-4xl font-bold tracking-tight text-slate-900")}>{text}</h1>;
    case "h2":
      return <h2 className={cn(base, "text-3xl font-semibold tracking-tight text-slate-900")}>{text}</h2>;
    case "h3":
      return <h3 className={cn(base, "text-xl font-semibold text-slate-800")}>{text}</h3>;
    default:
      return <p className={cn(base, "text-base leading-relaxed text-slate-600")}>{text}</p>;
  }
}

// ── Rich text ──────────────────────────────────────────────────────────────
export interface RichTextBlockProps {
  html?: string;
}

export function RichTextBlock({ html = "" }: RichTextBlockProps) {
  // Stored HTML is sanitised with DOMPurify in the designer before save, so it
  // is safe to render verbatim here.
  return (
    <div
      className="text-base leading-relaxed text-slate-700 [&_a]:text-brand-600 [&_a]:underline [&_h2]:mb-2 [&_h2]:text-2xl [&_h2]:font-semibold [&_p]:mb-2 [&_strong]:font-semibold [&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

// ── YouTube embed ──────────────────────────────────────────────────────────
export interface YoutubeBlockProps {
  videoId?: string;
}

export function YoutubeBlock({ videoId = "" }: YoutubeBlockProps) {
  if (!videoId) return null;
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg shadow-sm">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube.com/embed/${videoId}`}
        title="YouTube video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

// ── Google Drive document embed ────────────────────────────────────────────
export interface DriveDocBlockProps {
  fileId?: string;
}

export function DriveDocBlock({ fileId = "" }: DriveDocBlockProps) {
  if (!fileId) return null;
  return (
    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-slate-200">
      <iframe
        className="h-full w-full"
        src={`https://drive.google.com/file/d/${fileId}/preview`}
        title="Google Drive document"
        allowFullScreen
      />
    </div>
  );
}

// ── GitHub-hosted image ────────────────────────────────────────────────────
export interface GithubImageBlockProps {
  src?: string;
  alt?: string;
}

export function GithubImageBlock({ src = "", alt = "" }: GithubImageBlockProps) {
  if (!src) return null;
  // Plain <img> keeps external, data-driven image URLs free of next/image
  // configuration. remotePatterns already allows any https host.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="w-full rounded-lg object-cover" />
  );
}

// ── Button / link ──────────────────────────────────────────────────────────
export interface ButtonBlockProps {
  label?: string;
  href?: string;
  variant?: "primary" | "secondary" | "outline";
}

export function ButtonBlock({
  label = "Learn more",
  href = "#",
  variant = "primary",
}: ButtonBlockProps) {
  return (
    <a href={href} className={buttonVariants({ variant, size: "lg" })}>
      {label}
    </a>
  );
}

// ── Container (layout wrapper) ─────────────────────────────────────────────
export interface ContainerBlockProps {
  direction?: "row" | "column" | "grid";
  columns?: number;
  gap?: number;
  padding?: number;
  children?: ReactNode;
}

export function ContainerBlock({
  direction = "column",
  columns = 2,
  gap = 16,
  padding = 16,
  children,
}: ContainerBlockProps) {
  const style: React.CSSProperties = { gap, padding };

  if (direction === "grid") {
    return (
      <div
        className="grid"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, ...style }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={cn("flex", direction === "row" ? "flex-row" : "flex-col")}
      style={style}
    >
      {children}
    </div>
  );
}
