document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector("#reto-aviario-app") || document.body;
  const gameGrid = app.querySelector(".ra-game-grid");
  const homeScreen = app.querySelector("#ra-home-screen");
  if (!gameGrid || !homeScreen) return;

  if (!document.getElementById("ra-siluetas-styles")) {
    const style = document.createElement("style");
    style.id = "ra-siluetas-styles";
    style.textContent = `
      .ra-sil-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.45fr) minmax(270px, 0.85fr);
        gap: 20px;
        align-items: start;
      }
      @media (max-width: 860px) {
        .ra-sil-layout {
          grid-template-columns: 1fr;
        }
      }
      .ra-sil-card {
        background: #ffffff;
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 8px 24px rgba(20, 83, 45, 0.06);
        border: 1px solid #dcfce7;
      }
      .ra-sil-stage {
        position: relative;
        width: 100%;
        max-width: 380px;
        aspect-ratio: 4 / 3;
        margin: 0 auto 18px auto;
        border-radius: 22px;
        overflow: hidden;
        border: 3px solid #16a34a;
        background: radial-gradient(circle at 50% 35%, #fef9c3 0%, #dcfce7 58%, #bbf7d0 100%);
        box-shadow: 0 10px 24px rgba(20, 83, 45, 0.14);
      }
      .ra-sil-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: filter 0.75s ease, transform 0.75s cubic-bezier(0.34, 1.45, 0.64, 1);
      }
      .ra-sil-img.is-shadow {
        filter: brightness(0) contrast(1.25) drop-shadow(0 6px 12px rgba(20, 83, 45, 0.35));
        transform: scale(1.02);
      }
      .ra-sil-img.is-revealed {
        filter: brightness(1) contrast(1);
        transform: scale(1);
      }
      .ra-sil-badge-overlay {
        position: absolute;
        top: 12px;
        left: 12px;
        background: rgba(20, 83, 45, 0.86);
        color: #ffffff;
        font-size: 0.75rem;
        font-weight: 800;
        letter-spacing: 0.06em;
        padding: 5px 12px;
        border-radius: 999px;
        backdrop-filter: blur(4px);
      }
      .ra-sil-options {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      @media (max-width: 560px) {
        .ra-sil-options {
          grid-template-columns: 1fr;
        }
      }
      .ra-sil-opt-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px;
        border-radius: 16px;
        border: 2px solid #bbf7d0;
        background: #f0fdf4;
        color: #14532d;
        font-weight: 800;
        font-size: 0.94rem;
        cursor: pointer;
        text-align: left;
        transition: all 0.18s ease;
      }
      .ra-sil-opt-btn:hover:not(:disabled) {
        background: #dcfce7;
        border-color: #16a34a;
        transform: translateY(-2px);
      }
      .ra-sil-opt-btn:disabled {
        cursor: default;
      }
      .ra-sil-opt-btn.is-correct {
        background: #15803d !important;
        border-color: #15803d !important;
        color: #ffffff !important;
        box-shadow: 0 6px 16px rgba(21, 128, 61, 0.25);
      }
      .ra-sil-opt-btn.is-wrong {
        background: #fef2f2 !important;
        border-color: #ef4444 !important;
        color: #991b1b !important;
      }
      .ra-sil-clue-item {
        background: #f0fdf4;
        border-left: 4px solid #16a34a;
        border-radius: 12px;
        padding: 10px 12px;
        margin-bottom: 10px;
        font-size: 0.92rem;
        color: #1f2937;
        line-height: 1.45;
      }
    `;
    document.head.appendChild(style);
  }

  function findBirdsArray() {
    const candidates = [
      window.BIOAVES_DATA,
      window.birdsData,
      window.BIRDS_DATA,
      window.avesData,
      window.AVES_DATA,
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
          const sample = val[0];
          if (sample.commonName || sample.scientificName || sample.nombre || sample.name) return val;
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
    const raw =
      bird.imageUrl ||
      bird.photoUrl ||
      bird.image ||
      bird.photo ||
      bird.foto ||
      bird.imagen ||
      bird.src ||
      bird.url ||
      (Array.isArray(bird.images) ? bird.images[0] : "") ||
      (Array.isArray(bird.photos) ? bird.photos[0] : "");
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
        x: window.innerWidth / 2,
        y: window.innerHeight * 0.38,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        alpha: 1
      };
    });

    let frame = 0;
    (function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;
      particles.forEach((p) => {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.3;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (frame > 55) p.alpha -= 0.02;
        if (p.alpha > 0 && p.y < window.innerHeight + 30) {
          alive += 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          ctx.restore();
        }
      });
      frame += 1;
      if (alive > 0 && frame < 140) requestAnimationFrame(tick);
      else canvas.remove();
    })();
  }

  const birds = findBirdsArray();
  const validBirds = birds.filter((b) => getImagePath(b));
  const coverBird = validBirds[Math.min(6, Math.max(0, validBirds.length - 1))] || validBirds[0];
  let coverImgSrc = coverBird ? mediaUrl(getImagePath(coverBird)) : "";
  if (!coverImgSrc) {
    const existingCardImgs = [...gameGrid.querySelectorAll("img")].map((img) => img.getAttribute("src")).filter(Boolean);
    coverImgSrc = existingCardImgs[0] || "";
  }

  // 1. Crear tarjeta JUEGO 05 en el menu principal
  gameGrid.querySelectorAll("#ra-open-siluetas-card").forEach((el) => el.remove());
  const sampleCard = gameGrid.firstElementChild;
  const siluetasCard = sampleCard ? sampleCard.cloneNode(true) : document.createElement("button");
  siluetasCard.type = "button";
  siluetasCard.removeAttribute("data-open-game");
  siluetasCard.id = "ra-open-siluetas-card";

  const visualZone = siluetasCard.firstElementChild;
  if (visualZone) {
    visualZone.style.position = "relative";
    visualZone.style.overflow = "hidden";
    visualZone.innerHTML = `
      <img src="${coverImgSrc}" alt="Detective de Siluetas" style="width:100%; height:100%; min-height:190px; object-fit:cover; display:block; filter:brightness(0.45);" />
      <div aria-hidden="true" style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(20,83,45,0.18) 0%, rgba(20,83,45,0.46) 100%); display:flex; align-items:center; justify-content:center; pointer-events:none;">
        <div style="width:74px; height:74px; border-radius:20px; background:rgba(255,255,255,0.26); backdrop-filter:blur(3px); border:2px solid rgba(255,255,255,0.62); display:flex; align-items:center; justify-content:center; box-shadow:0 8px 20px rgba(0,0,0,0.18);">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.95)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <path d="M9 11h4"></path>
            <path d="M11 9v4"></path>
          </svg>
        </div>
      </div>
    `;
  }

  siluetasCard.querySelectorAll("*").forEach((el) => {
    if (el.children.length === 0) {
      const t = el.textContent.trim();
      if (/JUEGO\s*01/i.test(t)) el.textContent = "JUEGO 05";
      else if (/3\s*NIVELES/i.test(t)) el.textContent = "6 SOMBRAS";
      else if (/Rompe\s*Cabeza/i.test(t)) el.textContent = "Detective de Siluetas";
      else if (/Arma la imagen/i.test(t)) el.textContent = "Observa la silueta en la sombra, lee las pistas y descubre qué ave se esconde.";
      else if (/Elegir dificultad/i.test(t)) el.textContent = "Jugar detective";
    }
  });

  gameGrid.appendChild(siluetasCard);

  // 2. Crear pantalla del JUEGO 05
  const existingScreen = app.querySelector("#ra-siluetas-screen");
  if (existingScreen) existingScreen.remove();

  const siluetasScreen = document.createElement("section");
  siluetasScreen.id = "ra-siluetas-screen";
  siluetasScreen.hidden = true;
  siluetasScreen.style.cssText = "max-width: 1120px; margin: 0 auto; padding: 8px 0 40px 0;";

  const sampleBackBtn = app.querySelector("#ra-puzzle-screen button, #ra-quiz-screen button");
  const backBtnClass = sampleBackBtn && sampleBackBtn.textContent.includes("Volver") ? sampleBackBtn.className : "ra-secondary-button";

  siluetasScreen.innerHTML = `
    <div class="ra-mem-top-bar" id="ra-siluetas-top-bar">
      <button type="button" id="ra-siluetas-back" class="${backBtnClass}" style="display:inline-flex; align-items:center; gap:8px; padding:10px 18px; border-radius:999px; background:#edf7ed; border:1px solid #cce7cc; color:#14532d; font-weight:700; font-size:0.9rem; cursor:pointer;">
        ← Volver a los juegos
      </button>
    </div>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; background:#ffffff; padding:20px 26px; border-radius:24px; box-shadow:0 8px 24px rgba(20,83,45,0.06); margin-bottom:18px;">
      <div>
        <span style="font-size:0.76rem; font-weight:800; letter-spacing:0.08em; color:#15803d; text-transform:uppercase;">DETECTIVE DE SILUETAS</span>
        <h2 style="margin:4px 0 0 0; font-size:1.8rem; font-weight:800; color:#14532d;">¿Quién se esconde en la sombra?</h2>
      </div>
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="background:#f0fdf4; border:1px solid #bbf7d0; color:#166534; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Sombra: <strong id="ra-sil-round">1 / 6</strong>
        </span>
        <span style="background:#fefce8; border:1px solid #fef08a; color:#854d0e; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Aciertos: <strong id="ra-sil-score">0</strong>
        </span>
        <button type="button" id="ra-sil-restart" style="padding:8px 16px; border-radius:999px; background:#ffffff; border:1px solid #d1d5db; color:#14532d; font-weight:700; font-size:0.92rem; cursor:pointer;">
          Reiniciar
        </button>
      </div>
    </div>

    <div class="ra-sil-layout">
      <div class="ra-sil-card">
        <div class="ra-sil-stage">
          <span id="ra-sil-stage-badge" class="ra-sil-badge-overlay">🌑 SILUETA MISTERIOSA</span>
          <img id="ra-sil-img" class="ra-sil-img is-shadow" src="" alt="Silueta misteriosa" />
        </div>

        <p style="text-align:center; font-weight:700; color:#14532d; margin:0 0 14px 0; font-size:0.98rem;">
          Fíjate en la forma de su pico, cola y cuerpo. ¿Cuál de estas aves es?
        </p>

        <div class="ra-sil-options" id="ra-sil-options"></div>

        <div id="ra-sil-next-wrap" style="display:none; margin-top:18px; text-align:center;">
          <button type="button" id="ra-sil-next-btn" style="padding:11px 24px; border-radius:999px; background:#15803d; color:#ffffff; border:none; font-weight:800; font-size:0.95rem; cursor:pointer; box-shadow:0 6px 16px rgba(21,128,61,0.24);">
            Siguiente silueta →
          </button>
        </div>
      </div>

      <aside style="position:sticky; top:18px; background:#ffffff; border-radius:24px; padding:20px; box-shadow:0 10px 28px rgba(20,83,45,0.08); border:1px solid #dcfce7;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
          <span style="font-size:1.35rem;">🔎</span>
          <span id="ra-sil-side-badge" style="font-size:0.75rem; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:#15803d;">
            PISTAS DEL DETECTIVE
          </span>
        </div>

        <h3 id="ra-sil-side-title" style="margin:0 0 12px 0; font-size:1.2rem; font-weight:800; color:#14532d;">
          Expediente secreto
        </h3>

        <div id="ra-sil-clues-box"></div>

        <button type="button" id="ra-sil-extra-clue-btn" style="width:100%; margin-top:4px; padding:9px 14px; border-radius:12px; background:#fefce8; border:1px solid #fde047; color:#854d0e; font-weight:800; font-size:0.86rem; cursor:pointer;">
          💡 Pedir una pista extra
        </button>
      </aside>
    </div>
  `;
  homeScreen.parentElement.appendChild(siluetasScreen);

  // 3. Conectar "🔎 Siluetas" en la barra superior "Cambiar a:" de TODOS los juegos
  function wireGlobalSwitchers() {
    app.querySelectorAll(".ra-game-switcher").forEach((switcher) => {
      if (!switcher.querySelector('[data-switch-target="siluetas"]')) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "ra-switch-pill";
        pill.setAttribute("data-switch-target", "siluetas");
        pill.innerHTML = `<span>🔎</span><span>Siluetas</span>`;
        switcher.appendChild(pill);
      }

      switcher.querySelectorAll("[data-switch-target]").forEach((btn) => {
        if (btn.dataset.silBound === "true") return;
        btn.dataset.silBound = "true";
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-switch-target");
          if (target === "siluetas") {
            startSiluetasGame();
          } else {
            siluetasScreen.hidden = true;
            if (target === "memory") {
              const memCard = gameGrid.querySelector("#ra-open-memory-card");
              if (memCard) memCard.click();
            } else {
              const otherCard = gameGrid.querySelector(`[data-open-game="${target}"]`);
              if (otherCard) otherCard.click();
            }
          }
        });
      });
    });

    const silTopBar = siluetasScreen.querySelector("#ra-siluetas-top-bar");
    const sampleSwitcher = app.querySelector("#ra-memory-screen .ra-game-switcher") || app.querySelector(".ra-game-switcher");
    if (silTopBar && sampleSwitcher && !silTopBar.querySelector(".ra-game-switcher")) {
      const clonedSwitcher = sampleSwitcher.cloneNode(true);
      clonedSwitcher.querySelectorAll("[data-switch-target]").forEach((btn) => {
        const t = btn.getAttribute("data-switch-target");
        btn.classList.toggle("is-current", t === "siluetas");
        btn.addEventListener("click", () => {
          if (t === "siluetas") return;
          siluetasScreen.hidden = true;
          if (t === "memory") {
            const memCard = gameGrid.querySelector("#ra-open-memory-card");
            if (memCard) memCard.click();
          } else {
            const otherCard = gameGrid.querySelector(`[data-open-game="${t}"]`);
            if (otherCard) otherCard.click();
          }
        });
      });
      silTopBar.appendChild(clonedSwitcher);
    }
  }

  let deck = [];
  let roundIdx = 0;
  let score = 0;
  let answered = false;
  let currentClues = [];
  let shownClues = 1;

  function renderClues() {
    const box = siluetasScreen.querySelector("#ra-sil-clues-box");
    const extraBtn = siluetasScreen.querySelector("#ra-sil-extra-clue-btn");
    box.innerHTML = currentClues
      .slice(0, shownClues)
      .map((c, i) => `<div class="ra-sil-clue-item"><strong>Pista ${i + 1}:</strong> ${c}</div>`)
      .join("");

    if (shownClues >= currentClues.length || answered) {
      extraBtn.style.display = "none";
    } else {
      extraBtn.style.display = "block";
      extraBtn.textContent = `💡 Pedir pista ${shownClues + 1} de ${currentClues.length}`;
    }
  }

  function renderRound() {
    const bird = deck[roundIdx];
    if (!bird) return;
    answered = false;

    const birdName = getBirdName(bird);
    const birdImg = mediaUrl(getImagePath(bird));
    const habitat = cleanInfo(bird.habitatLabel || bird.habitat) || "bosques y zonas verdes de Santander de Quilichao";
    const diet = cleanInfo(bird.diet || bird.alimentacion) || "frutos, semillas o pequeños insectos";
    const family = cleanInfo(bird.family || bird.familia);
    const firstLetter = birdName.charAt(0).toUpperCase();

    currentClues = [
      `Me gusta vivir en <strong>${habitat}</strong>.`,
      `Mi alimentación favorita incluye <strong>${diet.toLowerCase()}</strong>.`,
      family
        ? `Pertenezco a la familia <strong>${family}</strong> y mi nombre empieza con la letra <strong>“${firstLetter}”</strong>.`
        : `Mi nombre común empieza con la letra <strong>“${firstLetter}”</strong> y tiene <strong>${birdName.length}</strong> letras.`
    ];
    shownClues = 1;

    siluetasScreen.querySelector("#ra-sil-round").textContent = `${roundIdx + 1} / ${deck.length}`;
    siluetasScreen.querySelector("#ra-sil-score").textContent = String(score);
    siluetasScreen.querySelector("#ra-sil-stage-badge").textContent = "🌑 SILUETA MISTERIOSA";

    const imgEl = siluetasScreen.querySelector("#ra-sil-img");
    imgEl.className = "ra-sil-img is-shadow";
    imgEl.src = birdImg;
    imgEl.alt = "Silueta misteriosa";

    siluetasScreen.querySelector("#ra-sil-side-badge").textContent = `SOMBRA ${roundIdx + 1} DE ${deck.length}`;
    siluetasScreen.querySelector("#ra-sil-side-title").textContent = "Expediente secreto";
    siluetasScreen.querySelector("#ra-sil-next-wrap").style.display = "none";
    renderClues();

    // Construir 4 opciones mezcladas (1 correcta + 3 distractores)
    const pool = validBirds.length >= 4 ? validBirds : birds;
    const distractors = shuffled(pool.filter((b) => getBirdName(b) !== birdName)).slice(0, 3);
    const options = shuffled([bird, ...distractors]);

    const optionsWrap = siluetasScreen.querySelector("#ra-sil-options");
    optionsWrap.replaceChildren();

    options.forEach((optBird) => {
      const optName = getBirdName(optBird);
      const isRight = optName === birdName;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ra-sil-opt-btn";
      btn.innerHTML = `<span>${optName}</span><span style="opacity:0.45;">→</span>`;

      btn.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        shownClues = currentClues.length;
        renderClues();

        // Revelar la fotografia a todo color
        imgEl.className = "ra-sil-img is-revealed";
        imgEl.alt = birdName;
        siluetasScreen.querySelector("#ra-sil-stage-badge").textContent = `✨ ${birdName.toUpperCase()}`;

        const allBtns = [...optionsWrap.querySelectorAll(".ra-sil-opt-btn")];
        allBtns.forEach((b) => (b.disabled = true));

        if (isRight) {
          score += 1;
          siluetasScreen.querySelector("#ra-sil-score").textContent = String(score);
          btn.classList.add("is-correct");
          btn.lastElementChild.textContent = "✓";
          siluetasScreen.querySelector("#ra-sil-side-badge").textContent = "✨ ¡DESCUBIERTA!";
          siluetasScreen.querySelector("#ra-sil-side-title").textContent = `¡Es ${birdName}!`;
        } else {
          btn.classList.add("is-wrong");
          btn.lastElementChild.textContent = "✕";
          allBtns.forEach((b) => {
            if (b.firstElementChild.textContent === birdName) {
              b.classList.add("is-correct");
              b.lastElementChild.textContent = "✓";
            }
          });
          siluetasScreen.querySelector("#ra-sil-side-badge").textContent = "💡 ¡CASI LO LOGRAS!";
          siluetasScreen.querySelector("#ra-sil-side-title").textContent = `Era ${birdName}`;
        }

        if (roundIdx + 1 >= deck.length) {
          confettiBurst();
          siluetasScreen.querySelector("#ra-sil-side-badge").textContent = "🎉 ¡CASO RESUELTO!";
          siluetasScreen.querySelector("#ra-sil-side-title").textContent = `Descubriste ${score} de ${deck.length} aves`;
          siluetasScreen.querySelector("#ra-sil-next-btn").textContent = "Jugar de nuevo ↻";
        } else {
          siluetasScreen.querySelector("#ra-sil-next-btn").textContent = "Siguiente silueta →";
        }
        siluetasScreen.querySelector("#ra-sil-next-wrap").style.display = "block";
      });

      optionsWrap.appendChild(btn);
    });
  }

  function startSiluetasGame() {
    wireGlobalSwitchers();
    homeScreen.hidden = true;
    ["#ra-puzzle-screen", "#ra-quiz-screen", "#ra-memory-screen", "#ra-habitat-screen"].forEach((id) => {
      const el = app.querySelector(id);
      if (el) el.hidden = true;
    });
    siluetasScreen.hidden = false;

    const currentBirds = birds.length ? birds : findBirdsArray();
    const withPhotos = currentBirds.filter((b) => getImagePath(b));
    const pool = withPhotos.length >= 6 ? withPhotos : currentBirds;
    deck = shuffled(pool).slice(0, Math.min(6, pool.length));
    roundIdx = 0;
    score = 0;
    renderRound();
  }

  siluetasScreen.querySelector("#ra-sil-extra-clue-btn").addEventListener("click", () => {
    if (shownClues < currentClues.length) {
      shownClues += 1;
      renderClues();
    }
  });

  siluetasScreen.querySelector("#ra-sil-next-btn").addEventListener("click", () => {
    if (roundIdx + 1 >= deck.length) {
      startSiluetasGame();
    } else {
      roundIdx += 1;
      renderRound();
    }
  });

  siluetasScreen.querySelector("#ra-sil-restart").addEventListener("click", startSiluetasGame);
    function goDirectToRetoAviarioHome() {
    ["#ra-puzzle-screen", "#ra-quiz-screen", "#ra-memory-screen", "#ra-siluetas-screen"].forEach((id) => {
      const s = app.querySelector(id);
      if (s) s.hidden = true;
    });
    homeScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Interceptar cualquier clic en botones "Volver a los juegos" de cualquier juego para ir directo al menu principal
  app.addEventListener("click", (e) => {
    const backBtn = e.target.closest("#ra-memory-back, #ra-siluetas-back, [data-back-home], button");
    if (backBtn && /volver\s+a\s+los\s+juegos/i.test(backBtn.textContent || "")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      goDirectToRetoAviarioHome();
    }
  }, true);

  siluetasScreen.querySelector("#ra-siluetas-back").addEventListener("click", goDirectToRetoAviarioHome);

  siluetasCard.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    startSiluetasGame();
  });

  setTimeout(wireGlobalSwitchers, 120);
});