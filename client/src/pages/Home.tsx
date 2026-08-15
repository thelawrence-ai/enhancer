/**
 * ENHANCER — Darkroom Luxe
 * Cinematic darkroom aesthetic: warm near-black surfaces, single safelight
 * amber accent, film-frame motifs, mono lab-note metadata labels.
 * Fonts: Space Grotesk display, IBM Plex Sans body, IBM Plex Mono metadata.
 */
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Aperture,
  ArrowDownToLine,
  CloudUpload,
  Download,
  Loader2,
  RefreshCw,
  Settings2,
  Sparkles,
  Zap,
} from "lucide-react";
import CompareSlider from "@/components/CompareSlider";
import { enhanceImage, fetchSpaceFile, type EnhanceOptions } from "@/lib/gradioEnhancer";

const HERO = "/manus-storage/enhancer-hero_db38c74f.png";
const SHOWCASE = "/manus-storage/enhancer-showcase_812c68a6.png";
const LOGO = "/manus-storage/enhancer-logo_273d667c.png";

type Stage = "idle" | "processing" | "done" | "error";

export default function Home() {
  const [stage, setStage] = useState<Stage>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [result, setResult] = useState<{ original: string; enhanced: string } | null>(null);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [options, setOptions] = useState<EnhanceOptions>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const onFiles = useCallback((files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Please upload an image file (JPEG, PNG, WEBP).");
      return;
    }
    if (f.size > 12 * 1024 * 1024) {
      toast.error("File too large — keep it under 12 MB.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setStage("idle");
    setErrorMsg("");
  }, []);

  const run = useCallback(async () => {
    if (!file) return;
    setStage("processing");
    setProgress(8);
    setErrorMsg("");
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    const stages = ["preparing", "queueing", "processing", "fetching"];
    try {
      const res = await enhanceImage(
        file,
        options,
        (s, detail) => {
          const idx = stages.indexOf(s);
          setProgress(12 + idx * 20);
          setStatusMsg(detail ?? s);
        },
        abortRef.current.signal
      );
      setResult({ original: res.originalUrl, enhanced: res.enhancedUrl });
      setProgress(92);
      setStage("done");
      toast.success("Enhancement complete — your photo is ready.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setErrorMsg(msg);
      setStage("error");
      toast.error("Enhancement failed: " + msg);
    }
  }, [file, options]);

  const download = useCallback(async () => {
    if (!result) return;
    try {
      const blob = await fetchSpaceFile(result.enhanced);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (file?.name?.replace(/\.[^.]+$/, "") || "photo") + "-enhanced.png";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Download started");
    } catch {
      toast.error("Could not download — try again");
    }
  }, [result, file]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setFile(null);
    setPreview("");
    setResult(null);
    setStage("idle");
    setErrorMsg("");
    setProgress(0);
    setStatusMsg("");
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO} alt="Enhancer logo" className="h-9 w-9" />
            <span className="font-display text-lg font-bold tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
              ENHANCER
            </span>
            <span className="meta-label hidden sm:inline">AI DARKROOM</span>
          </div>
          <nav className="flex items-center gap-6">
            <a href="#enhance" className="text-sm text-muted-foreground transition-colors hover:text-primary">
              Enhance
            </a>
            <a href="#how" className="text-sm text-muted-foreground transition-colors hover:text-primary">
              How it works
            </a>
            <a
              href="https://github.com/thelawrence-ai/enhancer"
              target="_blank"
              rel="noreferrer"
              className="meta-label text-muted-foreground transition-colors hover:text-primary"
            >
              GITHUB
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <img
          src={HERO}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
        <div className="container relative grid gap-10 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-28">
          <div className="rise-in">
            <p className="meta-label mb-4 text-primary">OPEN-SOURCE AI · FREE FOREVER</p>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Pull detail <br /> from the dark.
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              One upload. One safelight sweep. Your photos, sharpened and
              revived by open-source super-resolution models — no sign-up,
              no payment, nothing leaves your browser unpaid for.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#enhance"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_rgba(232,163,61,0.35)] transition-all duration-150 hover:brightness-110 active:scale-[0.97]"
              >
                <Zap className="h-4 w-4" /> Start enhancing
              </a>
              <a href="#how" className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline">
                See how it works
              </a>
            </div>
          </div>
          <div className="rise-in hidden lg:block" style={{ animationDelay: "120ms" }}>
            <div className="film-frame safelight-glow">
              <img src={SHOWCASE} alt="Enhanced photo montage" className="w-full" />
            </div>
            <p className="meta-label mt-3 text-right">PLATE 01 — ENLARGED 4×</p>
          </div>
        </div>
      </section>

      {/* Enhancer workspace */}
      <section id="enhance" className="container py-16 lg:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="meta-label mb-2">THE DARKROOM</p>
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Enhance your photo
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            Powered by the Tile-Upscaler space on Hugging Face — Real-ESRGAN
            super-resolution and diffusion detail synthesis, free of charge.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Left: upload + controls */}
          <div className="space-y-6">
            {/* Dropzone */}
            <div
              className={`film-frame cursor-pointer transition-colors duration-200 ${
                dragOver ? "safelight-glow" : ""
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                onFiles(e.dataTransfer.files);
              }}
              onClick={() => inputRef.current?.click()}
              role="button"
              aria-label="Upload photo"
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFiles(e.target.files)}
              />
              {preview ? (
                <div className="relative">
                  <img src={preview} alt="Upload preview" className="w-full" />
                  <span className="meta-label absolute bottom-3 left-3 rounded-sm bg-black/70 px-2 py-1 text-[10px]">
                    INPUT — {file?.name}
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 py-14 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-secondary/60">
                    <CloudUpload className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <p className="font-display text-lg font-semibold">Drop a photo here</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      or click to browse · JPEG, PNG, WEBP · up to 12 MB
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Options */}
            <div className="film-frame">
              <button
                className="flex w-full items-center justify-between py-3 text-left"
                onClick={() => setAdvancedOpen((v) => !v)}
                type="button"
              >
                <span className="meta-label flex items-center gap-2">
                  <Settings2 className="h-3.5 w-3.5 text-primary" /> Exposure settings
                </span>
                <span className="meta-label text-muted-foreground">
                  {advancedOpen ? "COLLAPSE" : "ADVANCED"}
                </span>
              </button>
              {advancedOpen && (
                <div className="grid grid-cols-2 gap-4 pb-4">
                  {(
                    [
                      ["resolution", "Resolution", 256, 2048, 256, 768],
                      ["steps", "Steps", 1, 50, 1, 20],
                      ["strength", "Strength", 0, 1, 0.05, 0.4],
                      ["hdr", "HDR effect", 0, 1, 0.1, 0],
                      ["guidance", "Guidance", 0, 20, 0.5, 3],
                    ] as const
                  ).map(([key, label, min, max, step, def]) => (
                    <label key={key} className="block">
                      <span className="meta-label mb-1 block">{label}</span>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        defaultValue={def}
                        onChange={(e) =>
                          setOptions((o) => ({ ...o, [key]: Number(e.target.value) }))
                        }
                        className="w-full accent-[oklch(0.78_0.14_65)]"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              {stage === "processing" ? (
                <button
                  onClick={() => abortRef.current?.abort()}
                  className="flex-1 rounded-md border border-border bg-secondary px-5 py-3 text-sm font-medium transition-all active:scale-[0.97]"
                  type="button"
                >
                  Cancel
                </button>
              ) : stage === "done" ? (
                <>
                  <button
                    onClick={reset}
                    className="flex items-center justify-center gap-2 rounded-md border border-border px-5 py-3 text-sm font-medium transition-all hover:bg-secondary active:scale-[0.97]"
                    type="button"
                  >
                    <RefreshCw className="h-4 w-4" /> New photo
                  </button>
                  <button
                    onClick={download}
                    className="flex flex-1 items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_rgba(232,163,61,0.3)] transition-all hover:brightness-110 active:scale-[0.97]"
                    type="button"
                  >
                    <Download className="h-4 w-4" /> Download enhanced
                  </button>
                </>
              ) : (
                <button
                  onClick={run}
                  disabled={!file}
                  className="flex flex-1 items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_rgba(232,163,61,0.3)] transition-all hover:brightness-110 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                  type="button"
                >
                  <Sparkles className="h-4 w-4" />
                  {stage === "error" ? "Retry enhancement" : "Enhance photo"}
                </button>
              )}
            </div>

            {/* Progress */}
            {(stage === "processing" || stage === "error") && (
              <div>
                <div className="exposure-bar rounded-full" style={{ width: `${Math.min(progress, 96)}%` }} />
                <p className="meta-label mt-3">
                  {stage === "error" ? (
                    <span className="text-destructive">
                      {errorMsg.slice(0, 120) || "Something went wrong — try again"}
                    </span>
                  ) : (
                    statusMsg || "Developing…"
                  )}
                </p>
              </div>
            )}
          </div>

          {/* Right: comparison */}
          <div className="flex min-h-[380px] items-start">
            {result ? (
              <div className="rise-in w-full">
                <CompareSlider beforeUrl={result.original} afterUrl={result.enhanced} />
                <p className="meta-label mt-3">
                  DRAG THE HANDLE · RESULT SERVED BY HF SPACE
                </p>
              </div>
            ) : stage === "processing" ? (
              <div className="flex w-full flex-col items-center justify-center gap-4 py-24 text-center">
                <Aperture className="h-10 w-10 animate-spin text-primary" />
                <p className="meta-label">EXPOSING… {statusMsg}</p>
              </div>
            ) : (
              <div className="flex w-full flex-col items-center justify-center gap-3 py-24 text-center opacity-60">
                <img src={LOGO} alt="" className="h-12 w-12 opacity-50" />
                <p className="meta-label">NO PLATE LOADED — UPLOAD A PHOTO TO BEGIN</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border/60 bg-secondary/30">
        <div className="container py-16 lg:py-24">
          <p className="meta-label mb-2">PROCESS NOTES</p>
          <h2 className="font-display mb-10 text-3xl font-bold tracking-tight sm:text-4xl">
            How the darkroom works
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                n: "01",
                title: "Load the plate",
                text: "Your photo is encoded and sent directly to an open-source model hosted on Hugging Face Spaces. Nothing is stored permanently.",
              },
              {
                n: "02",
                title: "Safelight sweep",
                text: "Real-ESRGAN upscaling rebuilds resolution, then a diffusion tile model synthesizes fine detail, sharpness and natural texture.",
              },
              {
                n: "03",
                title: "Pull the print",
                text: "The enhanced image is streamed back to your browser. Compare before and after, adjust settings, and download the final print.",
              },
            ].map((s, i) => (
              <div key={s.n} className="rise-in film-frame bg-card" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="p-6">
                  <p className="meta-label text-primary">{s.n}</p>
                  <h3 className="font-display mt-3 text-xl font-semibold">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60">
        <div className="container flex flex-wrap items-center justify-between gap-4 py-8">
          <div className="flex items-center gap-3">
            <img src={LOGO} alt="" className="h-6 w-6 opacity-70" />
            <span className="meta-label">ENHANCER · OPEN-SOURCE DARKROOM</span>
          </div>
          <p className="meta-label text-muted-foreground">
            FREE AI APIS · BUILT WITH HUGGING FACE SPACES
          </p>
        </div>
      </footer>
    </div>
  );
}
