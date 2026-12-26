// İki odanın çizimi: Açı'da imleci izleyen bir iletki, Hayat Hikâyen'de nefes alan bir ses çizgisi.
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

function room(selector, draw) {
  const box = document.querySelector(selector), canvas = box.querySelector("canvas"), ctx = canvas.getContext("2d");
  const s = { x: .62, y: .3, near: 0, w: 0, h: 0, seen: true };
  const fit = () => {
    const r = Math.min(devicePixelRatio || 1, 2);
    s.w = box.clientWidth; s.h = box.clientHeight;
    canvas.width = s.w * r; canvas.height = s.h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    if (still) draw(ctx, s, 1200);
  };
  new ResizeObserver(fit).observe(box);
  new IntersectionObserver(e => { s.seen = e[0].isIntersecting; }).observe(box);
  box.addEventListener("pointermove", e => {
    const b = box.getBoundingClientRect();
    s.x = (e.clientX - b.left) / b.width; s.y = (e.clientY - b.top) / b.height; s.near = 1;
  });
  box.addEventListener("pointerleave", () => { s.near = 0; });
  if (!still) requestAnimationFrame(function frame(t) { if (s.seen) draw(ctx, s, t); requestAnimationFrame(frame); });
}

let angle = 126;
room(".aci", (c, s, t) => {
  const r = Math.min(s.w * .46, s.h * .52), cx = s.w * .5, cy = Math.min(s.h * .56, r + 60);
  const goal = s.near
    ? Math.min(180, Math.max(0, Math.atan2(cy - s.y * s.h, cx - s.x * s.w) * 180 / Math.PI + (s.y * s.h > cy ? (s.x > .5 ? 360 : 0) : 0)))
    : 90 + 52 * Math.sin(t / 2600);
  angle += (goal - angle) * (still ? 1 : .07);
  const at = (d, k) => [cx - k * Math.cos(d * Math.PI / 180), cy - k * Math.sin(d * Math.PI / 180)];
  const wedge = (a, b, k) => { c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, k, Math.PI + a * Math.PI / 180, Math.PI + b * Math.PI / 180); c.closePath(); c.fill(); };
  c.clearRect(0, 0, s.w, s.h);
  const lit = Math.min(4, Math.floor(angle / 36));
  for (let i = 0; i < 5; i++) { c.fillStyle = i === lit ? "#17130c" : i % 2 ? "#ffd945" : "#f4bd00"; wedge(i * 36, i * 36 + 36, i === lit ? r : r * .86); }
  c.strokeStyle = "#17130c"; c.lineWidth = 1.5; c.beginPath();
  for (let d = 0; d <= 180; d += 6) { c.moveTo(...at(d, r + 8)); c.lineTo(...at(d, r + (d % 36 ? 16 : 28))); }
  c.stroke();
  c.lineWidth = 5; c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(cx, cy); c.lineTo(...at(angle, r + 8)); c.stroke();
  c.fillStyle = "#17130c"; c.beginPath(); c.arc(cx, cy, 11, 0, 7); c.fill();
});

room(".hikaye", (c, s, t) => {
  const y = s.h * .34, k = t / 1000;
  c.clearRect(0, 0, s.w, s.h);
  const glow = c.createRadialGradient(s.w * .5, y, 0, s.w * .5, y, s.w * .6);
  glow.addColorStop(0, "rgba(255,170,90,.2)"); glow.addColorStop(1, "rgba(255,170,90,0)");
  c.fillStyle = glow; c.fillRect(0, 0, s.w, s.h);
  // Konuşma gibi: cümleler yükselir, aralarda susar. Sağa doğru çizgi satıra dönüşür.
  for (let n = 0; n < 7; n++) {
    c.beginPath();
    for (let x = 0; x <= s.w; x += 3) {
      const u = x / s.w, talk = Math.max(0, Math.sin(u * 9 - k * .9) * .6 + Math.sin(u * 4.3 + k * .5) * .6);
      const voice = Math.pow(1 - u, 1.4) * talk * (1 + s.near * .5) * s.h * .2;
      const wave = Math.sin(u * 46 - k * 5 + n * .55) * Math.sin(u * 17 + k * 2.1 + n * .3);
      const line = (n - 3) * 17 * Math.pow(u, 2.2);
      c.lineTo(x, y + wave * voice + line);
    }
    c.strokeStyle = `rgba(255,${201 - n * 6},${138 + n * 8},${n === 3 ? 1 : .42})`; c.lineWidth = n === 3 ? 2.4 : 1.2; c.stroke();
  }
});
