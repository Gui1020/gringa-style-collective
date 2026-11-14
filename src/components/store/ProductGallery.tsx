import { useState, type MouseEvent } from "react";
import { Maximize2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Img = { url: string; altText: string | null };

export function ProductGallery({ images, title, active, onActive }: {
  images: Img[];
  title: string;
  active: number;
  onActive: (i: number) => void;
}) {
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState(false);
  const current = images[active];

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
  };

  return (
    <div>
      <div
        className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-card"
        onMouseMove={onMove}
        onMouseLeave={() => setZoom(null)}
        onClick={() => current && setOpen(true)}
      >
        {current ? (
          <img
            src={current.url}
            alt={current.altText ?? title}
            className="h-full w-full object-cover transition-transform duration-200"
            style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-5xl uppercase text-muted-foreground/30">
            Gringa
          </div>
        )}
        {current && (
          <span className="pointer-events-none absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/80">
            <Maximize2 className="h-4 w-4" />
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              aria-label={`Ver imagem ${i + 1}`}
              onClick={() => onActive(i)}
              className={cn(
                "aspect-square overflow-hidden border-2 transition-opacity",
                i === active ? "border-primary" : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl border-border bg-background p-2">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          {current && <img src={current.url} alt={current.altText ?? title} className="max-h-[85vh] w-full object-contain" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
