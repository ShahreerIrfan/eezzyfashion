export function triggerFlyToCart(
  sourceEl: HTMLElement | null,
  imageUrl: string | null
) {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const cartEl = document.getElementById("storefront-cart-trigger");
  if (!sourceEl || !cartEl) return;

  const srcRect = sourceEl.getBoundingClientRect();
  const dstRect = cartEl.getBoundingClientRect();

  const startX = srcRect.left + srcRect.width / 2 - 28;
  const startY = srcRect.top + srcRect.height / 2 - 28;
  const endX = dstRect.left + dstRect.width / 2 - 28;
  const endY = dstRect.top + dstRect.height / 2 - 28;

  const dx = endX - startX;
  const dy = endY - startY;

  const flyer = document.createElement("div");
  flyer.setAttribute("aria-hidden", "true");
  flyer.style.position = "fixed";
  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  flyer.style.width = "56px";
  flyer.style.height = "56px";
  flyer.style.borderRadius = "14px";
  flyer.style.backgroundColor = "#FFFFFF";
  flyer.style.border = "2px solid #064725";
  flyer.style.boxShadow = "0 14px 30px rgba(6, 71, 37, 0.28)";
  flyer.style.zIndex = "9999";
  flyer.style.pointerEvents = "none";
  flyer.style.overflow = "hidden";
  flyer.style.display = "flex";
  flyer.style.alignItems = "center";
  flyer.style.justifyContent = "center";

  if (imageUrl) {
    const img = document.createElement("img");
    img.src = imageUrl;
    img.alt = "";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "contain";
    img.style.padding = "4px";
    flyer.appendChild(img);
  } else {
    flyer.style.backgroundColor = "#064725";
  }

  document.body.appendChild(flyer);

  const anim = flyer.animate(
    [
      {
        transform: "translate3d(0, 0, 0) scale(0.85)",
        opacity: 0.95,
      },
      {
        transform: `translate3d(${dx * 0.22}px, ${Math.min(-42, dy * 0.28 - 32)}px, 0) scale(1.16)`,
        opacity: 1,
        offset: 0.28,
      },
      {
        transform: `translate3d(${dx * 0.72}px, ${dy * 0.78 - 18}px, 0) scale(0.72)`,
        opacity: 0.95,
        offset: 0.72,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.22)`,
        opacity: 0.25,
      },
    ],
    {
      duration: 620,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    }
  );

  anim.onfinish = () => {
    flyer.remove();
    cartEl.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.24) translateY(-3px)", offset: 0.35 },
        { transform: "scale(0.92)", offset: 0.7 },
        { transform: "scale(1)" },
      ],
      {
        duration: 320,
        easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      }
    );
  };
}
