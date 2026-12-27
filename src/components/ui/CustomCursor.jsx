import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const isTouchDevice = () =>
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (isTouchDevice()) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let visible = false;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    };

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    };

    const handleHoverable = (e) => {
      const target = e.target.closest("a, button, .group, [data-cursor-hover]");
      if (target) {
        ring.style.width = "40px";
        ring.style.height = "40px";
        ring.style.borderColor = "rgba(177,90,43,0.6)";
      } else {
        ring.style.width = "24px";
        ring.style.height = "24px";
        ring.style.borderColor = "rgba(255,255,255,0.3)";
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseover", handleHoverable);
    animateRing();

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseover", handleHoverable);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className="cursor-dot fixed w-2 h-2 bg-accent rounded-full pointer-events-none z-[9999] transform -translate-x-1/2 -translate-y-1/2 opacity-0"
      />
      <div
        ref={ringRef}
        className="cursor-ring fixed w-6 h-6 border border-white/30 rounded-full pointer-events-none z-[9998] transform -translate-x-1/2 -translate-y-1/2 opacity-0 transition-[width,height,border-color] duration-200"
      />
    </>
  );
}