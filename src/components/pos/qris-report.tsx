import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { dateTime, rupiah } from "@/lib/pos/format";
import type { ReportRange } from "@/lib/pos/report-range";
import { useRangeSales } from "@/components/pos/reports";

/** Nama bank dari nama metode, mis. "QRIS BCA" → "BCA"; "QRIS" saja → "QRIS". */
export function qrisBank(method: string) {
  const rest = method.replace(/qris|qr/gi, "").replace(/[-–·:()]/g, " ").trim().replace(/\s+/g, " ");
  return rest || "QRIS";
}

export function QrisReport({ range }: { range: ReportRange }) {
  const sales = useRangeSales(range).filter((s) => s.status === "paid");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const banks = useMemo(() => {
    const map = new Map<string, { name: string; total: number; rows: { key: string; at: string; order: string; method: string; cashier: string; type: string; amount: number }[] }>();
    for (const s of sales)
      s.payments.forEach((p, i) => {
        if (!/qris|qr/i.test(p.methodName)) return;
        const name = qrisBank(p.methodName);
        const b = map.get(name) ?? { name, total: 0, rows: [] };
        b.total += p.amount;
        b.rows.push({ key: `${s.id}-${i}`, at: s.createdAt, order: s.orderNo || s.code, method: p.methodName, cashier: s.userName, type: s.orderType || "-", amount: p.amount });
        map.set(name, b);
      });
    const list = [...map.values()].sort((a, b) => b.total - a.total);
    list.forEach((b) => b.rows.sort((x, y) => (x.at < y.at ? 1 : -1)));
    return list;
  }, [sales]);
  const total = banks.reduce((a, b) => a + b.total, 0);
  const count = banks.reduce((a, b) => a + b.rows.length, 0);

  return (
    <div className="rounded-xl border bg-card">
      <div data-print-title className="flex justify-between gap-2 border-b-2 px-4 py-3 text-base font-extrabold">
        <span>Total Pembayaran QRIS · {count} transaksi</span>
        <span className="tabular">{rupiah(total)}</span>
      </div>
      {!banks.length && <p className="p-4 text-sm text-muted-foreground">Belum ada pembayaran pada periode ini.</p>}
      <div className="divide-y">
        {banks.map((b) => {
          const isOpen = open[b.name] ?? false;
          return (
            <div key={b.name}>
              <button type="button" onClick={() => setOpen({ ...open, [b.name]: !isOpen })}
                className="flex w-full items-center gap-2 bg-muted/50 px-4 py-2 text-left text-sm font-semibold hover:bg-muted">
                {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                <span className="flex-1">{b.name}</span>
                <span className="w-24 text-right text-muted-foreground">{b.rows.length} trx</span>
                <span className="tabular w-32 text-right">{rupiah(b.total)}</span>
              </button>
              {isOpen && (
                <div className="text-sm">
                  {b.rows.map((r) => (
                    <div key={r.key} className="flex items-center gap-2 px-4 py-2 pl-10">
                      <div className="min-w-0 flex-1">
                        <p className="font-mono font-semibold">{r.order}</p>
                        <p className="text-xs text-muted-foreground">{dateTime(r.at)} · {r.cashier} · {r.type} · {r.method}</p>
                      </div>
                      <span className="tabular w-32 text-right">{rupiah(r.amount)}</span>
                    </div>
                  ))}
                  <div className="flex gap-2 border-t border-dashed px-4 py-2 pl-10 font-semibold">
                    <span className="flex-1">Total {b.name}</span>
                    <span className="tabular w-32 text-right">{rupiah(b.total)}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
