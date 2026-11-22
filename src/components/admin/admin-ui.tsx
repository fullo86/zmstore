import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 border-b border-ink/10 pb-5 sm:flex-row sm:items-end">
      <div>
        <p className="label-overline text-gold-dark">Admin</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: "default" | "success" | "warning" | "danger" | "gold";
}) {
  const tones = {
    default: "text-ink",
    success: "text-success",
    warning: "text-amber-700",
    danger: "text-danger",
    gold: "text-gold-dark",
  };
  return (
    <div className="border border-ink/10 bg-white p-5">
      <div className="flex items-start justify-between">
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
        {Icon && <Icon className={cn("size-4", tones[tone])} />}
      </div>
      <p className={cn("mt-3 font-display text-2xl leading-none", tones[tone])}>{value}</p>
      {hint && <p className="mt-2 text-[0.66rem] text-muted">{hint}</p>}
    </div>
  );
}

export function AdminEmpty({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-ink/15 bg-white/50 p-12 text-center">
      <p className="font-display text-2xl">{title}</p>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function AdminPagination({
  page,
  totalPages,
  basePath,
  params,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const link = (next: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) query.set(key, value);
    }
    query.set("page", String(next));
    return `${basePath}?${query.toString()}`;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((value) => value === 1 || value === totalPages || Math.abs(value - page) <= 2)
    .slice(0, 12);

  return (
    <nav className="mt-5 flex flex-wrap items-center justify-center gap-1.5" aria-label="Paginasi">
      {page > 1 && <Link href={link(page - 1)} className="border border-ink/15 px-3 py-2 text-[0.65rem] uppercase tracking-widest hover:border-ink">Sebelumnya</Link>}
      {pages.map((value) => (
        <Link
          key={value}
          href={link(value)}
          className={cn("flex size-9 items-center justify-center border text-xs", value === page ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink")}
        >
          {value}
        </Link>
      ))}
      {page < totalPages && <Link href={link(page + 1)} className="border border-ink/15 px-3 py-2 text-[0.65rem] uppercase tracking-widest hover:border-ink">Berikutnya</Link>}
    </nav>
  );
}

export function TableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-ink/10 bg-white">
      <table className="w-full min-w-[46rem] text-left text-sm">{children}</table>
    </div>
  );
}
