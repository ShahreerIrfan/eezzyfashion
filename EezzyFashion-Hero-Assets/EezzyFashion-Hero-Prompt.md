# EezzyFashion — Next.js Header & Hero implementation

Act as a senior frontend engineer and UI designer. Implement the EezzyFashion Zakat saree and lungi wholesale landing page's **header and hero section only**, matching the supplied `reference/hero-reference.png` as closely as possible. Do not use the screenshot as a full-page background. Build actual accessible, responsive HTML and UI.

## Stack and integration
- Next.js App Router, TypeScript, Tailwind CSS, next/image, next/font. Reuse the existing project conventions and dependencies where possible; do not overwrite unrelated functionality. Lucide icons if already available.
- Use the provided assets under `public/images/`. Do not generate replacement products, recolor, stretch or distort them.
- Keep header, hero, text, product grouping, language switch and mobile menu modular. No additional landing sections, footer, fake statistics, invented prices or decorative badges beyond the reference.

## Assets
- `/images/hero-background.png` — cream background with subtle Islamic geometry on the left, sunlight and tabletop texture on the right. It contains no product or text.
- `/images/saree-bundle.webp` — original five-saree product cutout.
- `/images/lungi-bundle.webp` — original five-lungi product cutout.
- `reference/hero-reference.png` — visual reference only.

## Desktop design
- Aim for the supplied 1672×941 reference proportions. White header about 90px at that width, hero filling the remaining first viewport. Use a fluid full-width layout and horizontal gutters of about 4.5–5vw.
- Header: dark forest green serif wordmark **EezzyFashion** aligned left, navigation Home / Saree / Lungi / Bulk Orders centered, outlined EN | বাংলা language selector and green Contact Us button right. Active Home has a slim green underline. Vertically center everything; avoid oversized rounded corners.
- Hero background covers the entire region below the header. Preserve subtle warm cream tones and the right-side photo-like lighting. Left text column around 44% of width, right product composition around 56%. Keep text clear of products.
- Warm cream palette (#fff5e7 approximate background), deep green heading (#073c22), primary button (#034b27), dark neutral body (#303640), gold cream label (#f5e4bb), white header. Adjust sampled colors to match reference.
- Use a sturdy editorial serif (e.g. Libre Baskerville bold or a closely matching local font) for heading and logo; use Inter or an existing sans serif for navigation, body and buttons. Use Noto Sans Bengali or a compatible Bengali font when Bangla is selected. Typography should feel polished, not overly condensed.
- Label: ZAKAT & BULK COLLECTION. Soft pale gold background, dark green uppercase text, moderate tracking, compact rectangular rounded corners.
- H1 desktop: very large fluid font (clamp roughly 42px–100px), bold, tight line-height, two intentional lines: “Give with care.” / “Buy in bulk.”
- Body text: “Quality sarees and lungis for Zakat, charity and bulk distribution — at wholesale prices.” Use balanced two-line wrapping where space permits.
- Two CTAs side-by-side: solid forest-green Explore Collection with arrow-right icon; outlined Get Bulk Quote. Strong visible hover/focus states and generous tap areas.
- Product composition: position the saree stack at rear-left of the right visual column, and the lungi bundle slightly in front at the bottom-right. Both must retain their original five folded layers, fabric patterns and natural proportions. The lungi bundle should be smaller and lower than the saree bundle; no puffy or oversized fabric. Keep both fully visible with gentle realistic contact shadows. Use a relative stage with independently positioned next/image elements, object-fit: contain, and z-index. Fine-tune the positioning against the screenshot; do not crop the product itself.

## Language and mobile behavior
- Implement a working EN/বাংলা toggle, persist the chosen language locally, set document language, and translate every visible UI label. Default to EN.
- Suggested Bangla text: হোম, শাড়ি, লুঙ্গি, বাল্ক অর্ডার, যোগাযোগ করুন, যাকাত ও পাইকারি সংগ্রহ, যত্নের সঙ্গে দান করুন। / পাইকারি দামে কিনুন।, যাকাত, দান ও বড় পরিসরে বিতরণের জন্য মানসম্মত শাড়ি ও লুঙ্গি — পাইকারি দামে।, সংগ্রহ দেখুন, পাইকারি মূল্য জানুন।
- At tablet widths reduce type and spacing gracefully. At mobile widths use a compact logo, language switch and accessible hamburger menu. Stack the hero text above the bundles; retain the relative overlap for the two products within the available width. Allow buttons to wrap or stack. No horizontal scrolling or clipping.
- Make nav and CTA links use existing matching routes/sections or configurable route constants. If no destinations exist yet, clearly document that they need to be wired; do not create fake order or payment functionality.

## Performance and acceptance
- Set appropriate next/image sizes, priority/preload for above-the-fold visuals, and explicit aspect ratios to avoid layout shifts. Keep the background purely decorative. Use descriptive alt text for each bundle. Preserve transparent WebP files.
- No external stock assets. Use local fonts or next/font, and minimal client-side JavaScript. Avoid unnecessary animation and heavy libraries.
- Test desktop 1672px/1440px, tablet 768px and mobile 390px; test both languages, keyboard menu accessibility and CTA destinations. Verify no overlaps, broken images, clipped text, layout shift or sideways scrolling. Run the project's lint/typecheck/build commands and report results.
- Deliver clean production-ready components and styles. Do not add unrelated sections unless later requested.
