(() => {
  const canvas = document.querySelector("#star-cursor");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  const image = new Image();
  image.src = "./images/mouse_curser.png"; // 별 이미지 경로

  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0, y: 0, active: false };
  const particles = [];

  let lastX = 0;
  let lastY = 0;
  let lastEmit = 0;
  let previousTime = 0;

  function resizeCanvas() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * ratio);
    canvas.height = Math.round(innerHeight * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function onPointerMove(event) {
    if (!finePointer.matches || event.pointerType === "touch") return;

    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;

    // 별 이미지가 로드된 경우에만 기본 커서를 숨김
    if (image.complete && image.naturalWidth) {
      document.documentElement.classList.add("star-cursor-active");
    }

    const distance = Math.hypot(pointer.x - lastX, pointer.y - lastY);
    const now = performance.now();

    if (!reducedMotion.matches && distance > 8 && now - lastEmit > 25) {
      particles.push({
        x: pointer.x,
        y: pointer.y,
        life: 0.55,
        size: 3 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 18,
        vy: 8 + Math.random() * 16
      });

      if (particles.length > 30) particles.shift();
      lastEmit = now;
    }

    lastX = pointer.x;
    lastY = pointer.y;
  }

  function hidePointer() {
    pointer.active = false;
    particles.length = 0;
    document.documentElement.classList.remove("star-cursor-active");
  }

  function drawTrailStar(x, y, size, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#fff2a6";
    ctx.shadowColor = "#fff0a0";
    ctx.shadowBlur = 12;

    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const radius = i % 2 === 0 ? size : size * 0.28;
      ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function animate(time) {
    const delta = Math.min((time - previousTime) / 1000 || 0, 0.04);
    previousTime = time;
    ctx.clearRect(0, 0, innerWidth, innerHeight);

    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];
      particle.life -= delta;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;

      if (particle.life <= 0) {
        particles.splice(i, 1);
      } else {
        drawTrailStar(
          particle.x,
          particle.y,
          particle.size,
          particle.life / 0.55
        );
      }
    }

    if (pointer.active) {
      const pulse = reducedMotion.matches
        ? 0.5
        : (Math.sin(time / 280) + 1) / 2;
      const radius = 25 + pulse * 9;

      ctx.save();

      const glow = ctx.createRadialGradient(
        pointer.x, pointer.y, 5,
        pointer.x, pointer.y, radius
      );

      glow.addColorStop(0, `rgba(255, 249, 201, ${0.35 + pulse * 0.2})`);
      glow.addColorStop(0.45, `rgba(255, 224, 100, ${0.18 + pulse * 0.16})`);
      glow.addColorStop(1, "rgba(255, 221, 95, 0)");

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
      ctx.fill();

      if (image.complete && image.naturalWidth) {
        ctx.shadowColor = "#fff0a0";
        ctx.shadowBlur = 12 + pulse * 15;
        ctx.drawImage(image, pointer.x - 17, pointer.y - 17, 34, 34);
      }

      ctx.restore();
    }

    requestAnimationFrame(animate);
  }

  resizeCanvas();
  addEventListener("resize", resizeCanvas);
  addEventListener("pointermove", onPointerMove, { passive: true });
  addEventListener("blur", hidePointer);
  document.documentElement.addEventListener("pointerleave", hidePointer);

  image.onerror = () => console.error("별 커서 이미지 경로를 확인하세요:", image.src);

  requestAnimationFrame(animate);
})();
