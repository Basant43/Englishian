const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

window.addEventListener("load", () => {
  setTimeout(() => $("#loader")?.classList.add("hidden"), 450);
});

const navbar = $("#navbar");
const navLinks = $("#navLinks");
const menuToggle = $("#menuToggle");
const themeToggle = $("#themeToggle");
const chatToggle = $("#chatToggle");
const chatbot = $("#chatbot");
const cursorGlow = $("#cursorGlow");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 22);
});

menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
$$(".nav-links a").forEach((link) => link.addEventListener("click", () => navLinks.classList.remove("open")));

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  localStorage.setItem("englishian-theme", document.body.classList.contains("light") ? "light" : "dark");
});

if (localStorage.getItem("englishian-theme") === "light") {
  document.body.classList.add("light");
}

chatToggle.addEventListener("click", () => chatbot.classList.toggle("open"));

document.addEventListener("mousemove", (event) => {
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: 0.14 });

$$(".reveal").forEach((el) => revealObserver.observe(el));

let countersStarted = false;
const statsObserver = new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting || countersStarted) return;
  countersStarted = true;
  $$("[data-count]").forEach((counter) => {
    const target = Number(counter.dataset.count);
    const duration = 1300;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(target * eased);
      counter.textContent = target >= 1000 ? `${value.toLocaleString()}+` : value;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: 0.3 });
statsObserver.observe($("#stats"));

const slides = $$(".story-card");
const dotsWrap = $("#sliderDots");
let activeSlide = 0;

slides.forEach((_, index) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", `Show success story ${index + 1}`);
  dot.addEventListener("click", () => setSlide(index));
  dotsWrap.appendChild(dot);
});

function setSlide(index) {
  activeSlide = index;
  slides.forEach((slide, slideIndex) => slide.classList.toggle("active", slideIndex === index));
  $$("#sliderDots button").forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === index));
}

setSlide(0);
setInterval(() => setSlide((activeSlide + 1) % slides.length), 4200);

const countdown = $("#countdown");
const countdownTarget = Date.now() + 24 * 60 * 60 * 1000;
setInterval(() => {
  const diff = Math.max(countdownTarget - Date.now(), 0);
  const hours = Math.floor(diff / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);
  countdown.innerHTML = [hours, minutes, seconds].map((value) => `<span>${String(value).padStart(2, "0")}</span>`).join("");
}, 1000);

const canvas = $("#starfield");
const ctx = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth * devicePixelRatio;
  canvas.height = window.innerHeight * devicePixelRatio;
  particles = Array.from({ length: Math.min(130, Math.floor(window.innerWidth / 8)) }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    z: Math.random() * 1.4 + 0.3,
    vx: (Math.random() - 0.5) * 0.18,
    vy: (Math.random() - 0.5) * 0.18,
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach((p, index) => {
    p.x += p.vx * devicePixelRatio;
    p.y += p.vy * devicePixelRatio;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.z * devicePixelRatio, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(102, 233, 255, .72)";
    ctx.fill();
    for (let j = index + 1; j < particles.length; j++) {
      const q = particles[j];
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 130 * devicePixelRatio) {
        ctx.strokeStyle = `rgba(29, 140, 255, ${0.16 * (1 - distance / (130 * devicePixelRatio))})`;
        ctx.lineWidth = 1 * devicePixelRatio;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
  });
  requestAnimationFrame(drawParticles);
}

resizeCanvas();
drawParticles();
window.addEventListener("resize", resizeCanvas);

document.querySelector(".inquiry").addEventListener("submit", (event) => {
  event.preventDefault();
  alert("Thank you! Englishian Academy will contact you soon.");
});
