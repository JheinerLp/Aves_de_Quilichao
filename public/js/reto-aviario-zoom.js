document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector("#reto-aviario-app") || document.body;
  const gameGrid = app.querySelector(".ra-game-grid");
  const homeScreen = app.querySelector("#ra-home-screen");
  if (!gameGrid || !homeScreen) return;

  if (!document.getElementById("ra-zoom-styles")) {
    const style = document.createElement("style");
    style.id = "ra-zoom-styles";
    style.textContent = `
      .ra-zoom-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.45fr) minmax(270px, 0.85fr);
        gap: 20px;
        align-items: start;
      }
      @media (max-width: 860px) {
        .ra-zoom-layout { grid-template-columns: 1fr; }
      }
      .ra-zoom-card {
        background: #ffffff;
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 8px 24px rgba(20, 83, 45, 0.06);
        border: 1px solid #dcfce7;
      }
      .ra-zoom-viewport {
        position: relative;
        width: 100%;
        max-width: 380px;
        aspect-ratio: 4 / 3;
        margin: 0 auto 14px auto;
        border-radius: 22px;
        overflow: hidden;
        border: 3px solid #16a34a;
        background: #14532d;
        box-shadow: 0 10px 24px rgba(20, 83, 45, 0.14);
      }
      .ra-zoom-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ra-zoom-options {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      @media (max-width: 560px) {
        .ra-zoom-options { grid-template-columns: 1fr; }
      }
      .ra-zoom-opt {
        padding: 14px 16px;
        border-radius: 16px;
        border: 2px solid #bbf7d0;
        background: #f0fdf4;
        color: #14532d;
        font-weight: 800;
        font-size: 0.94rem;
        cursor: pointer;
        text-align: left;
        display: flex;
        align-items: center;
        justify-content: space-between;
        transition: all 0.18s ease;
      }
      .ra-zoom-opt:hover:not(:disabled) {
        background: #dcfce7;
        border-color: #16a34a;
        transform: translateY(-2px);
      }
      .ra-zoom-opt:disabled { cursor: default; }
      .ra-zoom-opt.is-correct {
        background: #15803d !important;
        border-color: #15803d !important;
        color: #ffffff !important;
      }
      .ra-zoom-opt.is-wrong {
        background: #fef2f2 !important;
        border-color: #ef4444 !important;
        color: #991b1b !important;
      }
    `;
    document.head.appendChild(style);
  }

  function findBirdsArray() {
    const candidates = [
      window.BIOAVES_DATA, window.birdsData, window.BIRDS_DATA,
      window.avesData, window.AVES_DATA,
      window.BIOAVES_DATA && window.BIOAVES_DATA.birds,
      window.BIOAVES_DATA && window.BIOAVES_DATA.aves,
      window.BIOAVES_DATA && window.BIOAVES_DATA.data
    ];
    for (const c of candidates) {
      if (Array.isArray(c) && c.length > 0) return c;
    }
    for (const key of Object.keys(window)) {
      try {
        const val = window[key];
        if (Array.isArray(val) && val.length >= 4 && val[0] && typeof val[0] === "object") {
          if (val[0].commonName || val[0].scientificName || val[0].nombre || val[0].name) return val;
        }
      } catch (_) {}
    }
    return [];
  }

  function mediaUrl(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path) || path.startsWith("/") || path.startsWith("data:")) return path;
    return "/" + path.replace(/^\/+/, "");
  }

  function getImagePath(bird) {
    if (!bird) return "";
    if (typeof bird === "string") return bird;
    const raw = bird.imageUrl || bird.photoUrl || bird.image || bird.photo || bird.foto || bird.imagen || bird.src || bird.url || (Array.isArray(bird.images) ? bird.images[0] : "") || (Array.isArray(bird.photos) ? bird.photos[0] : "");
    if (raw && typeof raw === "object") return raw.url || raw.src || raw.path || "";
    return raw || "";
  }

  function getBirdName(bird) {
    return bird.commonName || bird.nombre_comun || bird.nombre || bird.name || "Ave de Quilichao";
  }

  function cleanInfo(text) {
    if (!text) return "";
    const str = String(text).trim();
    if (/pendiente|confirmaci[oó]n|sin\s+informaci[oó]n|no\s+disponible|n\/a/i.test(str)) return "";
    return str;
  }

  function shuffled(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function confettiBurst() {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed; inset:0; width:100vw; height:100vh; pointer-events:none; z-index:9999;";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const colors = ["#16a34a", "#eab308", "#22c55e", "#facc15", "#f97316", "#38bdf8"];
    const particles = Array.from({ length: 110 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 10;
      return {
        x: window.innerWidth / 2, y: window.innerHeight * 0.38,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 4,
        size: 6 + Math.random() * 6, color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360, vrot: (Math.random() - 0.5) * 14, alpha: 1
      };
    });
    let frame = 0;
    (function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;
      particles.forEach((p) => {
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.3; p.x += p.vx; p.y += p.vy; p.rot += p.vrot;
        if (frame > 55) p.alpha -= 0.02;
        if (p.alpha > 0 && p.y < window.innerHeight + 30) {
          alive += 1;
          ctx.save(); ctx.globalAlpha = Math.max(0, p.alpha); ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180); ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55); ctx.restore();
        }
      });
      frame += 1;
      if (alive > 0 && frame < 140) requestAnimationFrame(tick);
      else canvas.remove();
    })();
  }

  const birds = findBirdsArray();
  const validBirds = birds.filter((b) => getImagePath(b));
  const coverBird = validBirds[Math.min(12, Math.max(0, validBirds.length - 1))] || validBirds[0];
  let coverImgSrc = coverBird ? mediaUrl(getImagePath(coverBird)) : "";
  if (!coverImgSrc) {
    const existingCardImgs = [...gameGrid.querySelectorAll("img")].map((img) => img.getAttribute("src")).filter(Boolean);
    coverImgSrc = existingCardImgs[0] || "";
  }

  // Tarjeta JUEGO 08
  gameGrid.querySelectorAll("#ra-open-zoom-card").forEach((el) => el.remove());
  const sampleCard = gameGrid.firstElementChild;
  const zoomCard = sampleCard ? sampleCard.cloneNode(true) : document.createElement("button");
  zoomCard.type = "button";
  zoomCard.removeAttribute("data-open-game");
  zoomCard.id = "ra-open-zoom-card";

  const visualZone = zoomCard.firstElementChild;
  if (visualZone) {
    visualZone.style.position = "relative";
    visualZone.style.overflow = "hidden";
    visualZone.innerHTML = `
      <img src="${coverImgSrc}" alt="Zoom Extremo" style="width:100%; height:100%; min-height:190px; object-fit:cover; display:block; transform:scale(1.65);" />
      <div aria-hidden="true" style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(20,83,45,0.14) 0%, rgba(20,83,45,0.40) 100%); display:flex; align-items:center; justify-content:center; pointer-events:none;">
        <div style="width:74px; height:74px; border-radius:20px; background:rgba(255,255,255,0.26); backdrop-filter:blur(3px); border:2px solid rgba(255,255,255,0.62); display:flex; align-items:center; justify-content:center; box-shadow:0 8px 20px rgba(0,0,0,0.16);">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.95)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M15 3h6v6"></path>
            <path d="M9 21H3v-6"></path>
            <path d="M21 3l-7 7"></path>
            <path d="M3 21l7-7"></path>
          </svg>
        </div>
      </div>
    `;
  }

  zoomCard.querySelectorAll("*").forEach((el) => {
    if (el.children.length === 0) {
      const t = el.textContent.trim();
      if (/JUEGO\s*01/i.test(t)) el.textContent = "JUEGO 08";
      else if (/3\s*NIVELES/i.test(t)) el.textContent = "3 NIVELES ZOOM";
      else if (/Rompe\s*Cabeza/i.test(t)) el.textContent = "Zoom Extremo";
      else if (/Arma la imagen/i.test(t)) el.textContent = "Adivina el ave mirando muy de cerca sus plumas, ojo o pico, y aleja la cámara si necesitas.";
      else if (/Elegir dificultad/i.test(t)) el.textContent = "Usar lupa zoom";
    }
  });
  gameGrid.appendChild(zoomCard);

  // Pantalla JUEGO 08
  const existingScreen = app.querySelector("#ra-zoom-screen");
  if (existingScreen) existingScreen.remove();

  const zoomScreen = document.createElement("section");
  zoomScreen.id = "ra-zoom-screen";
  zoomScreen.hidden = true;
  zoomScreen.style.cssText = "max-width: 1120px; margin: 0 auto; padding: 8px 0 40px 0;";

  const sampleBackBtn = app.querySelector("#ra-puzzle-screen button, #ra-quiz-screen button");
  const backBtnClass = sampleBackBtn && sampleBackBtn.textContent.includes("Volver") ? sampleBackBtn.className : "ra-secondary-button";

  zoomScreen.innerHTML = `
    <div class="ra-mem-top-bar" id="ra-zoom-top-bar">
      <button type="button" id="ra-zoom-back" class="${backBtnClass}" style="display:inline-flex; align-items:center; gap:8px; padding:10px 18px; border-radius:999px; background:#edf7ed; border:1px solid #cce7cc; color:#14532d; font-weight:700; font-size:0.9rem; cursor:pointer;">
        ← Volver a los juegos
      </button>
    </div>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; background:#ffffff; padding:20px 26px; border-radius:24px; box-shadow:0 8px 24px rgba(20,83,45,0.06); margin-bottom:18px;">
      <div>
        <span style="font-size:0.76rem; font-weight:800; letter-spacing:0.08em; color:#15803d; text-transform:uppercase;">CÁMARA DE AVISTAMIENTO</span>
        <h2 style="margin:4px 0 0 0; font-size:1.8rem; font-weight:800; color:#14532d;">Zoom Extremo</h2>
      </div>
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="background:#f0fdf4; border:1px solid #bbf7d0; color:#166534; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Foto: <strong id="ra-zoom-round">1 / 6</strong>
        </span>
        <span style="background:#fefce8; border:1px solid #fef08a; color:#854d0e; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Aciertos: <strong id="ra-zoom-score">0</strong>
        </span>
        <button type="button" id="ra-zoom-restart" style="padding:8px 16px; border-radius:999px; background:#ffffff; border:1px solid #d1d5db; color:#14532d; font-weight:700; font-size:0.92rem; cursor:pointer;">
          Reiniciar
        </button>
      </div>
    </div>

    <div class="ra-zoom-layout">
      <div class="ra-zoom-card">
        <div class="ra-zoom-viewport">
          <img id="ra-zoom-img" class="ra-zoom-img" src="" alt="Detalle de ave" />
          <span id="ra-zoom-badge" style="position:absolute; top:12px; left:12px; background:rgba(20,83,45,0.88); color:#ffffff; font-size:0.76rem; font-weight:800; padding:5px 12px; border-radius:999px;">
            🔬 ZOOM 3.6x
          </span>
        </div>

        <div style="text-align:center; margin-bottom:16px;">
          <button type="button" id="ra-zoom-out-btn" style="padding:9px 18px; border-radius:999px; background:#fefce8; border:1px solid #fde047; color:#854d0e; font-weight:800; font-size:0.88rem; cursor:pointer;">
            🔍 Alejar cámara (2 niveles más)
          </button>
        </div>

        <div class="ra-zoom-options" id="ra-zoom-options"></div>

        <div id="ra-zoom-next-wrap" style="display:none; margin-top:18px; text-align:center;">
          <button type="button" id="ra-zoom-next-btn" style="padding:11px 24px; border-radius:999px; background:#15803d; color:#ffffff; border:none; font-weight:800; font-size:0.95rem; cursor:pointer; box-shadow:0 6px 16px rgba(21,128,61,0.24);">
            Siguiente foto →
          </button>
        </div>
      </div>

      <aside style="position:sticky; top:18px; background:#ffffff; border-radius:24px; padding:20px; box-shadow:0 10px 28px rgba(20,83,45,0.08); border:1px solid #dcfce7;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
          <span style="font-size:1.35rem;">🔬</span>
          <span id="ra-zoom-side-badge" style="font-size:0.75rem; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:#15803d;">
            LENTE MACRO
          </span>
        </div>

        <h3 id="ra-zoom-side-title" style="margin:0 0 10px 0; font-size:1.2rem; font-weight:800; color:#14532d;">
          Observa el color y textura
        </h3>

        <div id="ra-zoom-side-text" style="font-size:0.96rem; color:#374151; line-height:1.55; background:#f0fdf4; border-left:4px solid #16a34a; border-radius:14px; padding:12px 14px;">
          Fíjate en los colores de las plumas. Si está muy cerca, pulsa <strong>Alejar cámara</strong> para ver más detalles.
        </div>
      </aside>
    </div>
  `;
  homeScreen.parentElement.appendChild(zoomScreen);

  function hideAllScreens() {
    ["#ra-puzzle-screen", "#ra-quiz-screen", "#ra-memory-screen", "#ra-siluetas-screen", "#ra-vf-screen", "#ra-intruso-screen", "#ra-zoom-screen", "#ra-ahorcado-screen", "#ra-ficha-screen"].forEach((id) => {
      const s = app.querySelector(id);
      if (s) s.hidden = true;
    });
  }

  function wireGlobalSwitchers() {
    app.querySelectorAll(".ra-game-switcher").forEach((switcher) => {
      if (!switcher.querySelector('[data-switch-target="zoom"]')) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "ra-switch-pill";
        pill.setAttribute("data-switch-target", "zoom");
        pill.innerHTML = `<span>🔬</span><span>Zoom</span>`;
        switcher.appendChild(pill);
      }
      switcher.querySelectorAll("[data-switch-target]").forEach((btn) => {
        if (btn.dataset.zoomBound === "true") return;
        btn.dataset.zoomBound = "true";
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-switch-target");
          if (target === "zoom") startZoomGame();
          else {
            zoomScreen.hidden = true;
            const map = {
              memory: "#ra-open-memory-card", siluetas: "#ra-open-siluetas-card",
              vf: "#ra-open-vf-card", intruso: "#ra-open-intruso-card",
              ahorcado: "#ra-open-ahorcado-card", ficha: "#ra-open-ficha-card"
            };
            const el = map[target] ? gameGrid.querySelector(map[target]) : gameGrid.querySelector(`[data-open-game="${target}"]`);
            if (el) el.click();
          }
        });
      });
    });

    const topBar = zoomScreen.querySelector("#ra-zoom-top-bar");
    const sampleSwitcher = app.querySelector("#ra-memory-screen .ra-game-switcher") || app.querySelector(".ra-game-switcher");
    if (topBar && sampleSwitcher && !topBar.querySelector(".ra-game-switcher")) {
      const cloned = sampleSwitcher.cloneNode(true);
      cloned.querySelectorAll("[data-switch-target]").forEach((btn) => {
        const t = btn.getAttribute("data-switch-target");
        btn.classList.toggle("is-current", t === "zoom");
        btn.addEventListener("click", () => {
          if (t === "zoom") return;
          zoomScreen.hidden = true;
          const map = {
            memory: "#ra-open-memory-card", siluetas: "#ra-open-siluetas-card",
            vf: "#ra-open-vf-card", intruso: "#ra-open-intruso-card",
            ahorcado: "#ra-open-ahorcado-card", ficha: "#ra-open-ficha-card"
          };
          const el = map[t] ? gameGrid.querySelector(map[t]) : gameGrid.querySelector(`[data-open-game="${t}"]`);
          if (el) el.click();
        });
      });
      topBar.appendChild(cloned);
    }
  }

  const ZOOM_STEPS = [3.6, 2.3, 1.55];
  const ORIGINS = ["45% 38%", "55% 42%", "48% 50%", "40% 45%"];
  let deck = [];
  let roundIdx = 0;
  let score = 0;
  let zoomStep = 0;
  let answered = false;

  function applyZoomLevel() {
    const imgEl = zoomScreen.querySelector("#ra-zoom-img");
    const badgeEl = zoomScreen.querySelector("#ra-zoom-badge");
    const outBtn = zoomScreen.querySelector("#ra-zoom-out-btn");
    const scale = ZOOM_STEPS[zoomStep] || 1;
    imgEl.style.transform = `scale(${scale})`;
    badgeEl.textContent = `🔬 ZOOM ${scale.toFixed(1)}x`;

    const remaining = ZOOM_STEPS.length - 1 - zoomStep;
    if (remaining <= 0 || answered) {
      outBtn.style.display = "none";
    } else {
      outBtn.style.display = "inline-block";
      outBtn.textContent = `🔍 Alejar cámara (${remaining} ${remaining === 1 ? "nivel más" : "niveles más"})`;
    }
  }

  function renderRound() {
    const bird = deck[roundIdx];
    if (!bird) return;
    answered = false;
    zoomStep = 0;

    const birdName = getBirdName(bird);
    const birdImg = mediaUrl(getImagePath(bird));
    const imgEl = zoomScreen.querySelector("#ra-zoom-img");
    imgEl.src = birdImg;
    imgEl.alt = "Zoom de ave";
    imgEl.style.transformOrigin = ORIGINS[roundIdx % ORIGINS.length];

    zoomScreen.querySelector("#ra-zoom-round").textContent = `${roundIdx + 1} / ${deck.length}`;
    zoomScreen.querySelector("#ra-zoom-score").textContent = String(score);
    zoomScreen.querySelector("#ra-zoom-next-wrap").style.display = "none";
    zoomScreen.querySelector("#ra-zoom-side-badge").textContent = `CAPTURA ${roundIdx + 1} DE ${deck.length}`;
    zoomScreen.querySelector("#ra-zoom-side-title").textContent = "¿De qué ave es este detalle?";
    zoomScreen.querySelector("#ra-zoom-side-text").innerHTML =
      "Observa el color del plumaje o la forma que alcanza a verse. Si quieres ver más, pulsa <strong>Alejar cámara</strong>.";
    applyZoomLevel();

    const pool = validBirds.length >= 4 ? validBirds : birds;
    const distractors = shuffled(pool.filter((b) => getBirdName(b) !== birdName)).slice(0, 3);
    const options = shuffled([bird, ...distractors]);

    const optionsWrap = zoomScreen.querySelector("#ra-zoom-options");
    optionsWrap.replaceChildren();

    options.forEach((opt) => {
      const optName = getBirdName(opt);
      const isRight = optName === birdName;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ra-zoom-opt";
      btn.innerHTML = `<span>${optName}</span><span style="opacity:0.45;">→</span>`;

      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;

        imgEl.style.transform = "scale(1)";
        zoomScreen.querySelector("#ra-zoom-badge").textContent = `✨ ${birdName.toUpperCase()}`;
        zoomScreen.querySelector("#ra-zoom-out-btn").style.display = "none";

        const allBtns = [...optionsWrap.querySelectorAll(".ra-zoom-opt")];
        allBtns.forEach((b) => (b.disabled = true));

        const habitat = cleanInfo(bird.habitatLabel || bird.habitat) || "bosques y zonas verdes de Santander de Quilichao";

        if (isRight) {
          score += 1;
          zoomScreen.querySelector("#ra-zoom-score").textContent = String(score);
          btn.classList.add("is-correct");
          btn.lastElementChild.textContent = "✓";
          zoomScreen.querySelector("#ra-zoom-side-badge").textContent = "✨ ¡EXCELENTE OJO!";
          zoomScreen.querySelector("#ra-zoom-side-title").textContent = `¡Es ${birdName}!`;
        } else {
          btn.classList.add("is-wrong");
          btn.lastElementChild.textContent = "✕";
          allBtns.forEach((b) => {
            if (b.firstElementChild.textContent === birdName) {
              b.classList.add("is-correct");
              b.lastElementChild.textContent = "✓";
            }
          });
          zoomScreen.querySelector("#ra-zoom-side-badge").textContent = "💡 ¡CASI!";
          zoomScreen.querySelector("#ra-zoom-side-title").textContent = `Era ${birdName}`;
        }

        zoomScreen.querySelector("#ra-zoom-side-text").innerHTML =
          `¡Cámara abierta por completo! <strong>${birdName}</strong> habita en <strong>${habitat}</strong>.`;

        if (roundIdx + 1 >= deck.length) {
          confettiBurst();
          zoomScreen.querySelector("#ra-zoom-side-badge").textContent = "🎉 ¡RETO COMPLETADO!";
          zoomScreen.querySelector("#ra-zoom-side-title").textContent = `Acertaste ${score} de ${deck.length} fotos`;
          zoomScreen.querySelector("#ra-zoom-next-btn").textContent = "Jugar de nuevo ↻";
        } else {
          zoomScreen.querySelector("#ra-zoom-next-btn").textContent = "Siguiente foto →";
        }
        zoomScreen.querySelector("#ra-zoom-next-wrap").style.display = "block";
      });

      optionsWrap.appendChild(btn);
    });
  }

  function startZoomGame() {
    wireGlobalSwitchers();
    homeScreen.hidden = true;
    hideAllScreens();
    zoomScreen.hidden = false;

    const currentBirds = birds.length ? birds : findBirdsArray();
    const withPhotos = currentBirds.filter((b) => getImagePath(b));
    const pool = withPhotos.length >= 6 ? withPhotos : currentBirds;
    deck = shuffled(pool).slice(0, Math.min(6, pool.length));
    roundIdx = 0;
    score = 0;
    renderRound();
  }

  zoomScreen.querySelector("#ra-zoom-out-btn").addEventListener("click", () => {
    if (zoomStep < ZOOM_STEPS.length - 1 && !answered) {
      zoomStep += 1;
      applyZoomLevel();
    }
  });
  zoomScreen.querySelector("#ra-zoom-next-btn").addEventListener("click", () => {
    if (roundIdx + 1 >= deck.length) startZoomGame();
    else { roundIdx += 1; renderRound(); }
  });
  zoomScreen.querySelector("#ra-zoom-restart").addEventListener("click", startZoomGame);
  zoomScreen.querySelector("#ra-zoom-back").addEventListener("click", () => {
    hideAllScreens();
    homeScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  zoomCard.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    startZoomGame();
  });

  setTimeout(wireGlobalSwitchers, 240);
});