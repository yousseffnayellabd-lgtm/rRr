const petalsLayer = document.getElementById("petalsLayer");
const sparklesLayer = document.getElementById("sparklesLayer");
const nameReveal = document.getElementById("nameReveal");
const musicBtn = document.getElementById("musicBtn");
const bgMusic = document.getElementById("bgMusic");

// إظهار اسم WEIZHEN بعد ما البوكيه يطلع كله
setTimeout(() => {
  nameReveal.classList.add("visible");
}, 2200);

// بتلات متساقطة
function spawnPetal() {
  const p = document.createElement("span");
  p.className = "falling-petal";
  p.style.left = `${Math.random() * 100}vw`;
  p.style.setProperty("--drift", `${(Math.random() - 0.5) * 180}px`);
  p.style.animationDuration = `${5 + Math.random() * 4}s`;
  petalsLayer.appendChild(p);
  setTimeout(() => p.remove(), 9500);
}

// لمعات ضوئية ناعمة
function spawnSparkle() {
  const s = document.createElement("span");
  s.className = "sparkle";
  s.style.left = `${15 + Math.random() * 70}vw`;
  s.style.top = `${15 + Math.random() * 70}vh`;
  const dur = 2 + Math.random() * 2.5;
  s.style.animationDuration = `${dur}s`;
  sparklesLayer.appendChild(s);
  setTimeout(() => s.remove(), dur * 1000);
}

setInterval(spawnPetal, 450);
setInterval(spawnSparkle, 380);

// زر الموسيقى
musicBtn.addEventListener("click", async () => {
  if (bgMusic.paused) {
    try {
      await bgMusic.play();
      musicBtn.textContent = "⏸ إيقاف الموسيقى";
    } catch {
      musicBtn.textContent = "تأكد من music.mpeg";
    }
  } else {
    bgMusic.pause();
    musicBtn.textContent = "🎵 تشغيل الموسيقى";
  }
});