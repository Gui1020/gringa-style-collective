import type { ReactNode } from "react";

export function PageHeader({ kicker, title, children }: { kicker?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-10">
      {kicker && (
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">{kicker}</p>
      )}
      <h1 className="mt-2 font-display text-5xl uppercase leading-none md:text-7xl">{title}</h1>
      {children && <div className="mt-4 max-w-2xl text-muted-foreground">{children}</div>}
    </div>
  );
}
