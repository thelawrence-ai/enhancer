/**
 * ENHANCER — Darkroom Luxe
 * Before/After comparison slider with film-frame motif and safelight handle.
 */
import { useCallback, useEffect, useRef, useState } from "react";

interface CompareSliderProps {
  beforeUrl: string;
  afterUrl: string;
  className?: string;
}

export default function CompareSlider({ beforeUrl, afterUrl, className = "" }: CompareSliderProps) {
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [width, setWidth] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.offsetWidth));
    ro.observe(el);
    setWidth(el.offsetWidth);
    return () => ro.disconnect();
  }, []);

  // Preload both images so the slider is stable before reveal
  useEffect(() => {
    let cancelled = false;
    Promise.all(
      [afterUrl, beforeUrl].map(
        (u) =>
          new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = u;
          })
      )
    )
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [beforeUrl, afterUrl]);

  const updateFromEvent = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    setPos((x / rect.width) * 100);
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => updateFromEvent(e.clientX);
    const onUp = () => setDragging(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging, updateFromEvent]);

  if (error) {
    return (
      <div className={`film-frame flex min-h-[300px] flex-col items-center justify-center gap-3 text-center ${className}`}>
        <p className="meta-label text-destructive">Could not load the result — check your connection and retry</p>
        <button
          onClick={() => {
            setError(false);
            setReady(false);
          }}
          className="rounded-md border border-border px-4 py-2 text-sm font-medium transition-all hover:bg-secondary active:scale-[0.97]"
          type="button"
        >
          Retry loading
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`film-frame relative select-none overflow-hidden bg-black ${className}`}
      style={{ touchAction: "none", minHeight: ready ? undefined : 300 }}
    >
      {!ready && (
        <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-border border-t-primary" />
          <p className="meta-label">DEVELOPING THE PRINT…</p>
        </div>
      )}
      {ready && (
        <>
      <img src={afterUrl} alt="Enhanced" className="block w-full" draggable={false} />
      <div
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${pos}%` }}
      >
        <img
          src={beforeUrl}
          alt="Original"
          className="block h-full object-cover"
          style={{ width: width || "100%", maxWidth: "none" }}
          draggable={false}
        />
      </div>
      </>)}
      {/* Labels */}
      {ready && (
        <>
      <span className="meta-label absolute top-3 left-3 rounded-sm bg-black/60 px-2 py-1 text-[10px] text-foreground/80">
        Before
      </span>
      <span className="meta-label absolute top-3 right-3 rounded-sm bg-black/60 px-2 py-1 text-[10px] text-foreground/80">
        After
      </span>
        </>
      )}
      {/* Handle */}
      <div
        className="absolute inset-y-0 z-10"
        style={{ left: `${pos}%`, width: 2 }}
        onPointerDown={(e) => {
          e.preventDefault();
          setDragging(true);
          updateFromEvent(e.clientX);
        }}
      >
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/80" />
        <div
          className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-black/70 shadow-[0_0_18px_rgba(232,163,61,0.5)] transition-transform"
          style={dragging ? { transform: "translate(-50%,-50%) scale(1.08)" } : undefined}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path d="M5 3L2 7l3 4M9 3l3 4-3 4" stroke="oklch(0.78 0.14 65)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
