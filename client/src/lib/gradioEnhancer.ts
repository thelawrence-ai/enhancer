/**
 * ENHANCER — Darkroom Luxe
 * Free AI photo enhancement via Hugging Face Gradio Spaces.
 * No API key, no payment — open-source models hosted on HF Spaces.
 *
 * Uses the @gradio/client package (Gradio's official browser client),
 * which handles the SSE queue protocol, file uploads, and WebSocket
 * fallbacks automatically.
 */
import { Client } from "@gradio/client";

export interface EnhanceOptions {
  /** Upscale resolution tier (256–2048). Default 768. */
  resolution?: number;
  /** Inference steps (1–50). Default 20. */
  steps?: number;
  /** Denoise/strength (0–1). Default 0.4. */
  strength?: number;
  /** HDR effect (0–1). Default 0. */
  hdr?: number;
  /** Guidance scale (0–20). Default 3. */
  guidance?: number;
}

export interface EnhanceResult {
  /** URL of the original image as served by the space. */
  originalUrl: string;
  /** URL of the enhanced image as served by the space. */
  enhancedUrl: string;
}

const SPACE_BASE = "https://gokaygokay-tile-upscaler.hf.space";

let clientPromise: Promise<Client> | null = null;

function getClient(): Promise<Client> {
  if (!clientPromise) {
    clientPromise = Client.connect(SPACE_BASE);
    // Reset on failure so a retry can reconnect
    clientPromise = clientPromise.catch((e) => {
      clientPromise = null;
      throw e;
    });
  }
  return clientPromise;
}

interface FileData {
  url?: string | null;
  path?: string | null;
}

export async function enhanceImage(
  file: File,
  options: EnhanceOptions = {},
  onProgress?: (stage: string, detail?: string) => void,
  signal?: AbortSignal
): Promise<EnhanceResult> {
  const {
    resolution = 768,
    steps = 20,
    strength = 0.4,
    hdr = 0,
    guidance = 3,
  } = options;

  onProgress?.("preparing", "Encoding image");

  const client = await getClient();

  if (signal?.aborted) throw new Error("Aborted");

  const job = client.submit(0, [file, resolution, steps, strength, hdr, guidance]);

  // Abort hook: cancel the job when the user cancels
  const onAbort = () => job.cancel();
  signal?.addEventListener("abort", onAbort);

  let pair: FileData[] | null = null;
  try {
    const ITER = job[Symbol.asyncIterator]();
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { value, done } = await ITER.next();
      if (done) break;
      if (value?.type === "status") {
        const stage = (value as { stage?: string }).stage;
        if (stage === "error") {
          const msg = (value as { message?: string }).message;
          throw new Error(msg || "Space returned an error");
        }
        if (stage === "pending") {
          const q = value as { rank?: number; queue_size?: number; size?: number };
          const detail =
            q.size !== undefined
              ? `In queue (${q.rank ?? "?"} of ${q.queue_size ?? "?"})`
              : "Waiting for a free GPU…";
          onProgress?.("queueing", detail);
        } else if (stage === "processing" || stage === "generating") {
          onProgress?.("processing", "Model is enhancing your photo");
        }
      } else if (value?.type === "data") {
        const data = (value as { data?: unknown[] }).data;
        const row = data?.[0] as FileData[] | undefined;
        if (row?.length) pair = row;
      }
      if (signal?.aborted) throw new Error("Aborted");
    }
  } finally {
    signal?.removeEventListener("abort", onAbort);
  }

  if (!pair || pair.length < 2 || !pair[1]?.url) {
    throw new Error("Enhancement returned no result — the space may be busy, try again");
  }
  return {
    originalUrl: pair[0]?.url ?? "",
    enhancedUrl: pair[1].url!,
  };
}

/** Download a space-served file as a Blob. */
export async function fetchSpaceFile(url: string, signal?: AbortSignal): Promise<Blob> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Failed to fetch result image (${res.status})`);
  return res.blob();
}
