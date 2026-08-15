# Enhancer — Design Brainstorm

## Three Stylistic Approaches

### 1. "Darkroom Luxe"
Deep charcoal studio aesthetic with warm amber glows — evokes a high-end photography darkroom. Emotional intent: craftsmanship, precision, cinematic craft.
Probability: 0.06

### 2. "Lab Report"
Clinical, bright editorial aesthetic inspired by Swiss typography and scientific journals — crisp whites, hairline rules, monospaced data labels. Emotional intent: precision, transparency, trust.
Probability: 0.03

### 3. "Prism Pop"
Playful gradient-spectrum aesthetic with bold saturated hues and soft glassmorphism cards. Emotional intent: fun, accessible, consumer-friendly.
Probability: 0.08

---

## CHOSEN: Darkroom Luxe

**Design Movement**: Cinematic darkroom photography aesthetic meets modern product design (think Hasselblad software, Phase One Capture One, editorial print studios).

**Core Principles**:
1. Darkness as canvas — near-black warm charcoal surfaces let photos and light be the protagonists.
2. One light source — a single warm amber accent (like a safelight) guides attention; never more than one accent color in use.
3. Instrument precision — UI elements behave like darkroom instruments: exact, tactile, minimal.
4. Photography-first — every surface yields to the image; the UI frames photos, it never competes.

**Color Philosophy**: Warm near-black (#111010-ish, oklch ~0.16) background evokes a darkroom at rest; the safelight amber (oklch 0.78 0.14 65) is the single accent — the color of a darkroom warning light, warm and alive. Muted warm greys for secondary text keep the scene hushed. Emotional intent: calm mastery, like a photographer in control of light.

**Layout Paradigm**: Asymmetric workspace layout — a tall left rail (brand + nav) and a dominant right canvas area where the upload/enhance workspace lives. No centered hero stack; the landing blends narrative left column with a large image demonstration zone.

**Signature Elements**:
1. Safelight amber glow: subtle radial amber light behind key focal points (upload dropzone, before/after slider).
2. Film-frame motif: thin hairline photo frames with corner tick marks, like a viewfinder/ enlarger mask.
3. Process metadata labels: monospaced uppercase micro-labels (e.g., "INPUT — 640×480") above photos, like lab notes.

**Interaction Philosophy**: Tactile and instant. Buttons compress subtly (scale 0.97), the before/after slider feels mechanical. Upload dropzone lights up amber on drag — like film being exposed.

**Animation**: Entrances fade+rise 300ms ease-out, staggered 50ms. Slider handle glows on drag. Progress shown as an amber exposure meter bar filling smoothly. Respect prefers-reduced-motion.

**Typography System**: Display — "Space Grotesk" (600/700) for headlines, geometric and modern. Body — "Inter"-free zone: use "IBM Plex Sans" (400/500). Metadata — "IBM Plex Mono" (400/500) for labels, stats, microcopy. Hierarchy: oversized display headlines, generous letter-spacing on uppercase micro-labels.

**Brand Essence**: A free AI darkroom — professional photo enhancement from any browser, for creators who care about image quality. Personality: precise, calm, masterful.

**Brand Voice**: Confident, technical-poetic, short. Example lines: "Pull detail from the dark." / "One upload. One safelight sweep. Sharper than you sent it."

**Wordmark & Logo**: "ENHANCER" set in Space Grotesk 700 with a widened aperture-symbol mark (amber circle with iris segments), used at visible size in the header.

**Signature Brand Color**: Safelight amber — oklch(0.78 0.14 65) / approx #E8A33D.
