import { useEffect, useRef, useState } from "react";

// Simple on-screen signature: draw with finger or mouse, returns a PNG blob.
export function SignaturePad({ onChange }: { onChange: (blob: Blob | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const hasInk = useRef(false);
  const revision = useRef(0);
  const [empty, setEmpty] = useState(true);

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.strokeStyle = "#0b1f44";
    return () => { revision.current++; };
  }, []);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * e.currentTarget.width) / r.width, y: ((e.clientY - r.top) * e.currentTarget.height) / r.height };
  };
  const finish = () => {
    if (!drawing.current) return; drawing.current = false;
    if (!hasInk.current) { onChange(null); return; }
    const capturedRevision = revision.current;
    ref.current?.toBlob((b) => { if (capturedRevision === revision.current && hasInk.current) onChange(b); }, "image/png");
  };
  const clear = () => {
    const c = ref.current; c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    revision.current++; hasInk.current = false; drawing.current = false;
    setEmpty(true); onChange(null);
  };

  return (
    <div>
      <canvas ref={ref} width={600} height={180} aria-label="Zone de signature"
        className="w-full touch-none rounded-md border border-input bg-background"
        onPointerDown={(e) => { revision.current++; onChange(null); const ctx = e.currentTarget.getContext("2d"); const p = pos(e); ctx?.beginPath(); ctx?.moveTo(p.x, p.y); drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (!drawing.current) return; revision.current++; hasInk.current = true; const ctx = e.currentTarget.getContext("2d"); const p = pos(e); ctx?.lineTo(p.x, p.y); ctx?.stroke(); setEmpty(false); }}
        onPointerUp={finish} onPointerLeave={finish} onPointerCancel={finish} />
      <div className="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>{empty ? "Signez dans le cadre ci-dessus" : "Signature saisie"}</span>
        <button type="button" onClick={clear} className="underline">Effacer</button>
      </div>
    </div>
  );
}
