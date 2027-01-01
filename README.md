# Priyanka Bhatnagar — The Journey of Sindoor

Private phase-two demo. Scope: offering, Kali yantra, bindi/portrait reveal and Kamakhya Sindoor. No other scenes or backend.

## Start locally
Install Node.js 20.19+ or 22.12+. In VS Code, open this folder and run:
```sh
npm install
npm run dev
```
Open the local URL that Vite prints. For a production build: `npm run build` and `npm run preview`.

## Structure
- `index.html`: selectable HTML copy, links, and panels.
- `src/cinema.js`: one Three.js renderer, one shader-driven particle cloud, responsive photo coordinates, SVG sampling, light reveal and procedural jar.
- `src/main.js`: GSAP ScrollTrigger timeline, desktop Lenis, scene visibility, still/reduced-motion fallback, thali and WhatsApp URLs.
- `src/style.css`: responsive design, exact kajal/sindoor/kora palette, original typography via locally bundled Fontsource packages.
- `public/assets/kali-yantra.svg`: editable draft, five nested downward triangles, eight lotus petals, circle, gated square and bindu. Requires client review.

## Asset provenance
Portrait: https://priyanka-bhatnagar-dark.vercel.app/images/priyanka-cutout.png (original 923x1200 PNG, converted to WebP; no facial alteration).
Product image and derived label, marble crop and fallback crop: https://priyanka-bhatnagar-dark.vercel.app/images/products/kamakhya-sindoor.jpg (1000x1000).

Product model is a provisional Three.js interpretation from a single product photo, not a scanned 3D asset. No invented product labels or generated likeness. The full 3D scene does not use the loose powder shown in the original product photo. Original high-resolution portrait, front/side/top/open jar views, hibiscus cutouts, full marble texture and other scene assets are still requested. Client should confirm rights to use site imagery before public launch.

## Checkpoint verification
- Vite production build: passed.
- Desktop cloud browser: WebGL creation unavailable; no-WebGL still version appeared, visual inspected.
- Product navigation, details, add-to-thali, quantity change and calculated total: manually verified in still version; generated WhatsApp message inspected (not sent).
- GPU animation, 3D jar appearance/accuracy, exact particle landing, real mobile/iOS/Android/Instagram browsers, actual FPS, reduced-motion media test, WhatsApp link preview rendering: not yet verified.
- Booking and out-of-scope desktop navigation use original site/official YouTube destinations for now. No remaining scenes implemented.
- Price, copy and product details use supplied DESIGN.md and Facts&Voice.pdf (OCR) and live-site confirmation.
- The final visual of the recording is the first product, not the dawn finale.

## Cinematic refinement (v2)
The same scoped story and authentic assets are retained. The live shader now has more varied granular texture, staged arcs and ordered gathering, a restrained red light bloom at the bindi, a depth-aware tilted yantra, a material-textured jar and powder/label lighting, a contact shadow on the original marble texture, and a thali add animation with count/diya feedback. Procedural stills are included for WebGL-free and reduced-motion browsers. The still artwork derives from the same editable Kali yantra or deterministic airborne sindoor geometry rather than stock imagery.
Research looked at the published Tabasco/Hilo Studio product narrative, CONSEI/ARASS fragrance showcase, Chanel Bleu de Chanel/60fps and Intangible Matter/Stink Studios. Only broad principles (continuous spatial story, sensory material detail, cinematic pacing) were adopted; no third-party designs or assets were copied.
A new production build was verified; live GPU and actual phone/in-app browser testing remain outstanding.

## Editorial cinematic refinement (v3)
The opening keeps the required centered silhouette and sindoor statement. Subsequent compositions alternate between a spacious yantra stage, full-height authentic portrait with a focused belief statement, and a premium product presentation with a clear visual purchase hierarchy. The four chapter links support direct navigation without removing scroll-driven storytelling. The same GPU particle cloud and reversible GSAP timeline are retained, with the post-landing portrait moving left on desktop to make space for readable copy. The no-WebGL and reduced-motion version presents the same story in four normally scrolling chapters.

References reviewed: Cartier Watches & Wonders 2024 (Immersive Garden) for spatial product presentation and The Boat (Distil) for editorial visual contrast and layered storytelling. No third-party layouts or assets were copied.

Desktop still version: all four chapters visually inspected, chapter links, product details, add-to-thali and calculated total verified. Build passes. GPU rendering and actual phone testing are still required. The preliminary jar geometry and yantra require client approval; do not publish authentic imagery publicly until rights are confirmed.

## V4 — continuous camera and authentic material pass
This revision replaces the stationary orthographic scene with the approved camera study's perspective path, including the fixed bindi hold. For readable portrait and product presentation, a continuous gentle pullback was inserted after the bindi hold and the table was placed farther to the right; the camera travels to it rather than changing the portrait's opacity or cutting away. The original portrait's alpha channel is retained throughout; the scene changes RGB illumination from dark directional red to a soft light spreading from the documented bindi coordinate (44.2%, 11.8%). No hair-parting animation.

One deterministic particle array moves from the brass bowl into the ordered paths of the fixed upright Kali yantra, then into the bindu and existing forehead mark. After the hold the same array starts at the folded hands and gathers into the fixed plane of the real product cutout, which reveals progressively upward. There is no procedural 3D jar. The tabletop uses the original marble crop. It is a prototype photo-based representation, not a scanned object.

Both WebGL and a Canvas 2D perspective renderer use the same Three.js PerspectiveCamera and world-space points. The software renderer projects flat images and surfaces through subdivided triangles and supports continuous reversible movement instead of falling back to static panels. Reduced motion retains the earlier accessible still version. The CPU path was exercised in the desktop cloud browser; visual review and live GPU/mobile performance remain outstanding. Product details and cart were manually checked, no order sent. The old camera-only preview remains unchanged.
