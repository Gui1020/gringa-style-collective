import { useState } from "react";
import { Ruler } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CLOTHING_SIZES,
  SHOE_SIZES,
  SIZE_GUIDE_NOTES,
  rangeLabel,
} from "@/lib/size-guide";

export function SizeGuide({ categoria }: { categoria: "roupas" | "calcados" }) {
  const [tab, setTab] = useState<"roupas" | "calcados">(categoria);

  return (
    <Dialog>
      <DialogTrigger
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        aria-label="Abrir guia de medidas"
      >
        <Ruler className="h-4 w-4" /> Guia de medidas
      </DialogTrigger>
      <DialogContent className="max-w-2xl border-border bg-background">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl uppercase">Guia de medidas</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Medidas de referência em centímetros. A modelagem varia um pouco de marca para marca —
            na dúvida, escolha o tamanho maior.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => setTab(v === "calcados" ? "calcados" : "roupas")}>
          <TabsList className="grid w-full grid-cols-2 rounded-none border border-border bg-transparent p-0">
            <TabsTrigger
              value="roupas"
              className="rounded-none text-xs font-semibold uppercase tracking-[0.2em] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Roupas
            </TabsTrigger>
            <TabsTrigger
              value="calcados"
              className="rounded-none text-xs font-semibold uppercase tracking-[0.2em] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              Calçados
            </TabsTrigger>
          </TabsList>

          <TabsContent value="roupas" className="mt-5">
            <div className="border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-xs uppercase tracking-[0.2em]">Tamanho</TableHead>
                    <TableHead className="text-xs uppercase tracking-[0.2em]">Peito (cm)</TableHead>
                    <TableHead className="text-xs uppercase tracking-[0.2em]">Cintura (cm)</TableHead>
                    <TableHead className="text-xs uppercase tracking-[0.2em]">Comprimento (cm)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {CLOTHING_SIZES.map((s) => (
                    <TableRow key={s.size} className="border-border">
                      <TableCell className="font-display text-lg uppercase">{s.size}</TableCell>
                      <TableCell>{rangeLabel(s.chestMin, s.chestMax)}</TableCell>
                      <TableCell>{rangeLabel(s.waistMin, s.waistMax)}</TableCell>
                      <TableCell>{s.lengthCm}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="calcados" className="mt-5">
            <div className="border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-xs uppercase tracking-[0.2em]">Brasil</TableHead>
                    <TableHead className="text-xs uppercase tracking-[0.2em]">EUA</TableHead>
                    <TableHead className="text-xs uppercase tracking-[0.2em]">Europa</TableHead>
                    <TableHead className="text-xs uppercase tracking-[0.2em]">Palmilha (cm)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SHOE_SIZES.map((s) => (
                    <TableRow key={s.br} className="border-border">
                      <TableCell className="font-display text-lg">{s.br}</TableCell>
                      <TableCell>{s.us}</TableCell>
                      <TableCell>{s.eu}</TableCell>
                      <TableCell>{s.insoleCm.toFixed(1).replace(".", ",")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>

        <ul className="mt-5 space-y-2 border-t border-border pt-5 text-sm text-muted-foreground">
          {SIZE_GUIDE_NOTES.map((note) => (
            <li key={note} className="flex gap-3">
              <span className="mt-2 h-1 w-1 shrink-0 bg-primary" aria-hidden />
              {note}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
