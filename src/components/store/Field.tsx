import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Field({
  label,
  name,
  error,
  ...props
}: { label: string; name: string; error?: string | undefined } & ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} aria-invalid={!!error} className="h-11" {...props} />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
