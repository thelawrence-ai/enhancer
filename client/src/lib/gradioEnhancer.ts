/**
 * ENHANCER — Darkroom Luxe
 * Free AI photo enhancement via Hugging Face Gradio Spaces.
 * No API key, no payment — open-source models hosted on HF Spaces.
 *
 * This module talks to the Gradio REST/SSE protocol with plain fetch
 * (no external client dependency), using:
 *   - POST /gradio_api/queue/join  (register prediction)
 *   - GET  /gradio_api/queue/status (position in queue)
 *   - GET  /gradio_api/queue/output (result)
 * which works on Gradio 4+/5.x spaces.
 */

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

let sessionCounter = 0;

function sessionHash(): string {
  sessionCounter += 1;
  return (
    "enh-" +
    Math.random().toString(36).slice(2, 10) +
    "-" +
    Date.now().toString(36) +
    "-" +
    sessionCounter
  );
}

interface FileData {
  path?: string | null;
  url?: string | null;
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1] ?? result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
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

  // Build a FileData payload with base64 data (Gradio accepts {data, is_file:true} or full FileData)
  const b64 = await toBase64(file);
  const imageData: FileData = {
    path: null,
    url: null,
  } as unknown as FileData;
  // Gradio js client sends FileData with data field for base64 uploads
  (imageData as unknown as Record<string, unknown>).data =
    "data:" + (file.type || "image/png") + ";base64," + b64;
  (imageData as unknown as Record<string, unknown>).is_file = true;
  (imageData as unknown as Record<string, unknown>).orig_name = file.name || "photo.png";

  const payload = {
    data: [imageData, resolution, steps, strength, hdr, guidance],
    fn_index: 0,
    event_data: null,
    session_hash: sessionHash(),
  };

  onProgress?.("queueing", "Joining inference queue");
  const joinRes = await fetch(SPACE_BASE + "/gradio_api/queue/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!joinRes.ok) {
    const txt = await joinRes.text();
    throw new Error(`Queue join failed (${joinRes.status}): ${txt.slice(0, 200)}`);
  }
  const joinData = (await joinRes.json()) as { hash?: string; msg?: string };
  const hash = joinData.hash;
  if (!hash) throw new Error("No session hash returned from space");

  // Poll status until generating/complete/error
  let lastStatus = "";
  for (let i = 0; i < 240; i++) {
    if (signal?.aborted) throw new Error("Aborted");
    await new Promise((r) => setTimeout(r, 2000));
    let statusJson: Record<string, unknown>;
    try {
      const stRes = await fetch(
        SPACE_BASE + "/gradio_api/queue/status" + "?hash=" + encodeURIComponent(hash),
        { signal }
      );
      statusJson = (await stRes.json()) as Record<string, unknown>;
    } catch (e) {
      continue;
    }
    const stage = (statusJson.status as string) ?? "";
    const isGen = statusJson.is_generating as boolean | undefined;
    if (stage === "error") {
      throw new Error((statusJson.message as string) || "Space returned an error");
    }
    const detail =
      stage === "pending"
        ? `Queue position: ${statusJson.rank ?? "?"} of ${statusJson.queue_size ?? "?"}`
        : stage === "processing"
          ? "Model is enhancing your photo"
          : undefined;
    if (detail && detail !== lastStatus) {
      lastStatus = detail;
      onProgress?.("processing", detail);
    }
    if (stage === "complete" || (isGen === false && stage === "" && statusJson.rank == null)) {
      break;
    }
  }

  onProgress?.("fetching", "Downloading enhanced result");
  const outRes = await fetch(
    SPACE_BASE + "/gradio_api/queue/output" + "?hash=" + encodeURIComponent(hash),
    { signal }
  );
  const outJson = (await outRes.json()) as { success?: boolean; data?: unknown[] };
  if (!outJson.success || !outJson.data?.length) {
    throw new Error("Enhancement returned no result");
  }
  const pair = outJson.data[0] as FileData[];
  if (!pair || pair.length < 2 || !pair[1]?.url) {
    throw new Error("Enhanced image URL missing in space response");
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
