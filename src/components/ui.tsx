import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ChevronRight, BookOpen, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function LinkLabel({ children, external = false }: { children: ReactNode; external?: boolean }) {
  const Icon = external ? ArrowUpRight : ChevronRight;
  return (
    <span className="inline-flex min-w-0 items-center gap-1">
      <span>{children}</span>
      <Icon size={16} aria-hidden="true" />
    </span>
  );
}

export function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <div className="heading flex items-center justify-between gap-4 flex-wrap">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted mt-2">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Empty({
  title,
  text,
  href = "/course",
  action = "浏览课程",
  icon: Icon = BookOpen,
}: {
  title: string;
  text?: string;
  href?: string;
  action?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="panel empty flex flex-col items-center text-center">
      <span className="tile">
        <Icon size={25} />
      </span>
      <h2>{title}</h2>
      {text && <p className="muted max-w-md">{text}</p>}
      <Link className="btn secondary mt-2" href={href}>
        {action}
        <ChevronRight size={16} />
      </Link>
    </div>
  );
}

export function Back({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="text-link inline-flex items-center gap-2 mb-5" href={href}>
      <ArrowLeft size={16} />
      {children}
    </Link>
  );
}

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={value} aria-label={label}>
      <span style={{ width: value + "%" }} />
    </div>
  );
}

export function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([id, title]) => (
          <option value={id} key={id}>
            {title}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Loading() {
  return (
    <p className="muted p-8 text-center" role="status">
      正在读取学习记录…
    </p>
  );
}
