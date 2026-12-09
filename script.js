const themeToggle = document.querySelector('#theme-toggle');
const moonIcon = document.querySelector('#moon-icon');
const sunIcon = document.querySelector('#sun-icon');

function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    document.body.classList.toggle('light-mode', !dark);
    moonIcon.style.display = dark ? 'none' : 'block';
    sunIcon.style.display = dark ? 'block' : 'none';
    themeToggle.setAttribute('aria-pressed', String(dark));
}

try {
    setTheme(localStorage.getItem('theme') === 'dark');
} catch {
    setTheme(false);
}

themeToggle.addEventListener('click', () => {
    const dark = !document.body.classList.contains('dark-mode');
    setTheme(dark);
    try {
        localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {
        // The toggle still works when storage is disabled.
    }
});

const margins = document.querySelector('.manuscript-vines');
const honors = document.querySelector('#honors');
const wideLayout = window.matchMedia('(min-width: 64rem)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let vinesDrawn = false;
let frame = 0;
let lastScrollY = window.scrollY;
let lastMotionFrame = 0;
let knightLean = 0;

function drawVine(canvas, mirrored) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(2, 2);
    if (mirrored) {
        ctx.translate(112, 0);
        ctx.scale(-1, 1);
    }

    const stemX = y => 57 + 18 * Math.sin(y / 51) + 7 * Math.sin(y / 22);
    ctx.strokeStyle = '#4d593b';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(stemX(0), 0);
    for (let y = 4; y <= 960; y += 4) ctx.lineTo(stemX(y), y);
    ctx.stroke();

    const leafColors = ['#64724d', '#a28843', '#49616a', '#7b8152'];
    for (let i = 0; i < 25; i++) {
        const y = 17 + 38 * i;
        const x = stemX(y);
        const direction = i % 2 === 0 ? 1 : -1;
        const length = 18 + i % 4 * 3;
        const tip = x + direction * length;
        const lift = 22 + i % 3 * 4;

        ctx.strokeStyle = '#536046';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y + 11);
        ctx.bezierCurveTo(x + direction * 13, y + 3, tip, y + 1, tip, y - 10);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(tip, y - 8);
        ctx.bezierCurveTo(tip - direction * 16, y - 19, tip + direction * 11, y - lift + 6, tip, y - lift - 5);
        ctx.bezierCurveTo(tip + direction * 18, y - lift + 2, tip + direction * 16, y - 7, tip, y - 8);
        ctx.fillStyle = leafColors[i % leafColors.length];
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(tip, y - 9);
        ctx.quadraticCurveTo(tip + direction * 6, y - 16, tip + direction * 4, y - lift + 1);
        ctx.strokeStyle = '#e9cd88';
        ctx.lineWidth = .65;
        ctx.stroke();

        if (i % 4 === (mirrored ? 1 : 0)) {
            const flowerX = x - direction * 13;
            const flowerY = y + 8;
            ctx.beginPath();
            ctx.moveTo(x, y + 21);
            ctx.quadraticCurveTo(flowerX, y + 18, flowerX, flowerY);
            ctx.strokeStyle = '#536046';
            ctx.stroke();
            for (let petal = 0; petal < 5; petal++) {
                const angle = petal * Math.PI * 2 / 5;
                ctx.beginPath();
                ctx.ellipse(flowerX + 4 * Math.cos(angle), flowerY + 4 * Math.sin(angle), 4, 2.5, angle, 0, Math.PI * 2);
                ctx.fillStyle = '#8f4635';
                ctx.fill();
            }
            ctx.beginPath();
            ctx.arc(flowerX, flowerY, 2.1, 0, Math.PI * 2);
            ctx.fillStyle = '#e2bc66';
            ctx.fill();
        }
    }
}

function updateMargins(scrollY) {
    if (!wideLayout.matches) return;
    if (!vinesDrawn) {
        drawVine(margins.querySelector('.vine-left'), false);
        drawVine(margins.querySelector('.vine-right'), true);
        vinesDrawn = true;
    }

    const pageLength = document.documentElement.scrollHeight - window.innerHeight;
    const progress = pageLength > 0 ? Math.min(1, Math.max(0, scrollY / pageLength)) : 0;
    const shift = reducedMotion.matches ? 0 : (progress - .5) * 32;
    margins.style.setProperty('--vine-shift', `${shift}px`);
}

function updateScrollEffects(now) {
    frame = 0;
    const scrollY = window.scrollY;
    const elapsed = lastMotionFrame ? Math.max(8, now - lastMotionFrame) : 16;
    const speed = (scrollY - lastScrollY) / elapsed;
    lastScrollY = scrollY;

    updateMargins(scrollY);

    const bounds = honors.getBoundingClientRect();
    if (reducedMotion.matches || bounds.top >= window.innerHeight || bounds.bottom <= 0) {
        knightLean = 0;
    } else {
        const targetLean = Math.max(-5, Math.min(5, speed * 3.2));
        knightLean += (targetLean - knightLean) * (1 - Math.exp(-elapsed / 85));
        if (Math.abs(knightLean) < 0.02) knightLean = 0;
    }

    honors.style.setProperty('--knight-lean', `${knightLean.toFixed(3)}deg`);
    lastMotionFrame = knightLean ? now : 0;
    if (knightLean) queueScrollUpdate();
}

function queueScrollUpdate() {
    if (!frame) frame = requestAnimationFrame(updateScrollEffects);
}

window.addEventListener('scroll', queueScrollUpdate, { passive: true });
window.addEventListener('resize', queueScrollUpdate);
window.addEventListener('load', queueScrollUpdate);
wideLayout.addEventListener('change', queueScrollUpdate);
reducedMotion.addEventListener('change', queueScrollUpdate);
queueScrollUpdate();
