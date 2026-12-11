
(() => {
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const pointerPreference = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  );

  if (motionPreference.matches || !pointerPreference.matches) {
    return;
  }

  const root = document.body;

  // Maximum movement in pixels
  const maxX = 18;
  const maxY = 10;

  // Smaller value = smoother, slower following
  const easing = 0.065;

  let targetX = 0;
  let targetY = 0;

  let currentX = 0;
  let currentY = 0;

  let animationFrame = null;

  function animate() {
    currentX += (targetX - currentX) * easing;
    currentY += (targetY - currentY) * easing;

    root.style.setProperty(
      "--parallax-x",
      `${currentX.toFixed(2)}px`
    );

    root.style.setProperty(
      "--parallax-y",
      `${currentY.toFixed(2)}px`
    );

    const moving =
      Math.abs(targetX - currentX) > 0.05 ||
      Math.abs(targetY - currentY) > 0.05;

    if (moving) {
      animationFrame = requestAnimationFrame(animate);
    } else {
      animationFrame = null;
    }
  }

  function handlePointerMove(event) {
    const normalizedX =
      (event.clientX / window.innerWidth - 0.5) * 2;

    const normalizedY =
      (event.clientY / window.innerHeight - 0.5) * 2;

    // Move opposite to cursor direction
    targetX = -normalizedX * maxX;
    targetY = -normalizedY * maxY;

    if (animationFrame === null) {
      animationFrame = requestAnimationFrame(animate);
    }
  }

  window.addEventListener(
    "pointermove",
    handlePointerMove,
    { passive: true }
  );
})();
