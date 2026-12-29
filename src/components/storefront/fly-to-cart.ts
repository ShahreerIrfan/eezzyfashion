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

  const size = 64;
  const half = size / 2;
  const startX = srcRect.left + srcRect.width / 2 - half;
  const startY = srcRect.top + srcRect.height / 2 - half;
  const endX = dstRect.left + dstRect.width / 2 - half;
  const endY = dstRect.top + dstRect.height / 2 - half;

  const dx = endX - startX;
  const dy = endY - startY;

  const flyer = document.createElement("div");
  flyer.setAttribute("aria-hidden", "true");
  flyer.style.position = "fixed";
  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  flyer.style.width = `${size}px`;
  flyer.style.height = `${size}px`;
  flyer.style.borderRadius = "16px";
  flyer.style.backgroundColor = "#FFFFFF";
  flyer.style.border = "2px solid #064725";
  flyer.style.boxShadow =
    "0 18px 38px rgba(6, 71, 37, 0.32), 0 0 0 4px rgba(245, 228, 187, 0.8)";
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
        transform: "translate3d(0, 0, 0) scale(0.95) rotate(0deg)",
        opacity: 1,
      },
      {
        transform: `translate3d(${dx * 0.14}px, ${Math.min(-56, dy * 0.18 - 44)}px, 0) scale(1.22) rotate(-6deg)`,
        opacity: 1,
        offset: 0.25,
      },
      {
        transform: `translate3d(${dx * 0.56}px, ${dy * 0.58 - 34}px, 0) scale(0.92) rotate(4deg)`,
        opacity: 0.98,
        offset: 0.62,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.24) rotate(0deg)`,
        opacity: 0.3,
      },
    ],
    {
      duration: 1250,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    }
  );

  anim.onfinish = () => {
    flyer.remove();

    // Cart icon bounce
    cartEl.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.28) translateY(-4px)", offset: 0.3 },
        { transform: "scale(0.92)", offset: 0.62 },
        { transform: "scale(1.08)", offset: 0.82 },
        { transform: "scale(1)" },
      ],
      {
        duration: 460,
        easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      }
    );

    // Floating +1 indicator above the cart button
    const updatedCartRect = cartEl.getBoundingClientRect();
    const pop = document.createElement("div");
    pop.setAttribute("aria-hidden", "true");
    pop.textContent = "+1";
    pop.style.position = "fixed";
    pop.style.left = `${updatedCartRect.left + updatedCartRect.width / 2 - 14}px`;
    pop.style.top = `${updatedCartRect.top - 8}px`;
    pop.style.padding = "2px 8px";
    pop.style.borderRadius = "9999px";
    pop.style.backgroundColor = "#064725";
    pop.style.color = "#f5e4bb";
    pop.style.fontSize = "11px";
    pop.style.fontWeight = "700";
    pop.style.boxShadow = "0 6px 14px rgba(6, 71, 37, 0.3)";
    pop.style.zIndex = "9999";
    pop.style.pointerEvents = "none";
    document.body.appendChild(pop);

    const popAnim = pop.animate(
      [
        { transform: "translate3d(0, 0, 0) scale(0.7)", opacity: 0 },
        { transform: "translate3d(0, -10px, 0) scale(1.08)", opacity: 1, offset: 0.25 },
        { transform: "translate3d(0, -26px, 0) scale(0.95)", opacity: 0 },
      ],
      {
        duration: 650,
        easing: "ease-out",
        fill: "forwards",
      }
    );
    popAnim.onfinish = () => pop.remove();
  };
}
