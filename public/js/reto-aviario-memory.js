document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector("#reto-aviario-app") || document.body;
  const gameGrid = app.querySelector(".ra-game-grid");
  const homeScreen = app.querySelector("#ra-home-screen");
  if (!gameGrid || !homeScreen) return;

  // Inyectar estilos 3D + barra superior de cambio entre juegos + layout lateral
  if (!document.getElementById("ra-memory-3d-styles")) {
    const style = document.createElement("style");
    style.id = "ra-memory-3d-styles";
    style.textContent = `
      .ra-mem-top-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 16px;
        width: 100%;
      }
      .ra-game-switcher {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        background: #ffffff;
        padding: 6px 10px;
        border-radius: 999px;
        border: 1px solid #dcfce7;
        box-shadow: 0 4px 14px rgba(20, 83, 45, 0.06);
      }
      .ra-switch-label {
        font-size: 0.78rem;
        font-weight: 800;
        color: #15803d;
        padding: 0 6px 0 8px;
        letter-spacing: 0.03em;
      }
      .ra-switch-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 14px;
        border-radius: 999px;
        border: 1px solid transparent;
        background: #f0fdf4;
        color: #166534;
        font-size: 0.85rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.18s ease;
      }
      .ra-switch-pill:hover {
        background: #dcfce7;
        transform: translateY(-1px);
      }
      .ra-switch-pill.is-current {
        background: #15803d;
        color: #ffffff;
        box-shadow: 0 4px 10px rgba(21, 128, 61, 0.25);
        cursor: default;
      }
      .ra-mem-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(270px, 0.85fr);
        gap: 20px;
        align-items: start;
      }
      @media (max-width: 860px) {
        .ra-mem-layout {
          grid-template-columns: 1fr;
        }
      }
      #ra-memory-grid {
        perspective: 1100px;
      }
      .ra-mem-card {
        background: transparent !important;
        border: none !important;
        padding: 0 !important;
        cursor: pointer;
        aspect-ratio: 1 / 1;
        perspective: 1000px;
      }
      .ra-mem-inner {
        position: relative;
        width: 100%;
        height: 100%;
        transition: transform 0.42s cubic-bezier(0.34, 1.45, 0.64, 1);
        transform-style: preserve-3d;
        border-radius: 18px;
        box-shadow: 0 6px 14px rgba(20, 83, 45, 0.14);
      }
      .ra-mem-card.is-flipped .ra-mem-inner,
      .ra-mem-card.is-matched .ra-mem-inner {
        transform: rotateY(180deg);
      }
      .ra-mem-face {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border-radius: 18px;
        overflow: hidden;
        -webkit-backface-visibility: hidden;
        backface-visibility: hidden;
        border: 3px solid #16a34a;
        box-sizing: border-box;
      }
      .ra-mem-back {
        background: linear-gradient(135deg, #15803d 0%, #166534 100%);
        color: #ffffff;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }
      .ra-mem-front {
        background: #ffffff;
        display: flex;
        flex-direction: column;
        transform: rotateY(180deg);
      }
      .ra-mem-card.is-matched .ra-mem-face {
        border-color: #eab308;
        box-shadow: 0 0 0 3px rgba(234, 179, 8, 0.28);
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
          if (sample.commonName || sample.scientificName || sample.nombre || sample.name) {
            return val;
          }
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

  function getAvailableGames() {
    const friendlyNames = {
      puzzle: { label: "Rompe Cabeza", icon: "🧩" },
      quiz: { label: "Acierta el Nombre del Ave", icon: "🔍" },
      clue: { label: "Acierta el Nombre del Ave", icon: "🔍" },
      song: { label: "Adivina por el Canto", icon: "🎵" },
      sound: { label: "Adivina por el Canto", icon: "🎵" }
    };

    const list = [];
    gameGrid.querySelectorAll("[data-open-game]").forEach((card) => {
      const key = card.getAttribute("data-open-game");
      if (!key) return;
      const preset = friendlyNames[key.toLowerCase()];
      const titleEl = card.querySelector("h2, h3, .ra-game-title");
      const rawTitle = titleEl ? titleEl.textContent.trim() : "";
      const label = preset ? preset.label : (rawTitle || key);
      const icon = preset ? preset.icon : "🎮";
      list.push({ key, label, icon });
    });
    list.push({ key: "memory", label: "Memorama Parlante", icon: "🃏" });
    return list;
  }

  function buildSwitcherHtml(activeKey) {
    const games = getAvailableGames();
    const pills = games
      .map(
        (g) => `
        <button type="button" class="ra-switch-pill ${g.key === activeKey ? "is-current" : ""}" data-switch-target="${g.key}">
          <span>${g.icon}</span>
          <span>${g.label}</span>
        </button>`
      )
      .join("");
    return `
      <div class="ra-game-switcher" role="navigation" aria-label="Cambiar de juego">
        <span class="ra-switch-label">Cambiar a:</span>
        ${pills}
      </div>
    `;
  }

  function switchToGame(targetKey) {
    if (targetKey === "memory") {
      startMemory();
      return;
    }
    memoryScreen.hidden = true;
    const targetCard = gameGrid.querySelector(`[data-open-game="${targetKey}"]`);
    if (targetCard) {
      targetCard.click();
    } else {
      homeScreen.hidden = false;
    }
  }

  const birds = findBirdsArray();
  const validBirds = birds.filter((b) => getImagePath(b));
  const coverBird = validBirds[Math.min(3, Math.max(0, validBirds.length - 1))] || validBirds[0];
  let coverImgSrc = coverBird ? mediaUrl(getImagePath(coverBird)) : "";

  if (!coverImgSrc) {
    const existingCardImgs = [...gameGrid.querySelectorAll("img")].map((img) => img.getAttribute("src")).filter(Boolean);
    coverImgSrc = existingCardImgs[existingCardImgs.length - 1] || existingCardImgs[0] || "";
  }

  // 1. Crear tarjeta JUEGO 04 con imagen real del ave + logo semitransparente
  gameGrid.querySelectorAll("#ra-open-memory-card").forEach((el) => el.remove());
  const sampleCard = gameGrid.firstElementChild;
  const memoryCard = sampleCard ? sampleCard.cloneNode(true) : document.createElement("button");
  memoryCard.type = "button";
  memoryCard.removeAttribute("data-open-game");
  memoryCard.id = "ra-open-memory-card";

  const visualZone = memoryCard.firstElementChild;
  if (visualZone) {
    visualZone.style.position = "relative";
    visualZone.style.overflow = "hidden";
    visualZone.innerHTML = `
      <img src="${coverImgSrc}" alt="Memorama Parlante" style="width:100%; height:100%; min-height:190px; object-fit:cover; display:block;" />
      <div aria-hidden="true" style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(20,83,45,0.14) 0%, rgba(20,83,45,0.38) 100%); display:flex; align-items:center; justify-content:center; pointer-events:none;">
        <div style="width:74px; height:74px; border-radius:20px; background:rgba(255,255,255,0.26); backdrop-filter:blur(3px); border:2px solid rgba(255,255,255,0.62); display:flex; align-items:center; justify-content:center; box-shadow:0 8px 20px rgba(0,0,0,0.15);">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.92)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="11" height="14" rx="2.5"></rect>
            <path d="M10 2h8a2.5 2.5 0 0 1 2.5 2.5v11a2.5 2.5 0 0 1-2.5 2.5H17"></path>
            <path d="M7.5 11.5l1.5 1.5 2.5-3"></path>
          </svg>
        </div>
      </div>
    `;
  }

  memoryCard.querySelectorAll("*").forEach((el) => {
    if (el.children.length === 0) {
      const t = el.textContent.trim();
      if (/JUEGO\s*01/i.test(t)) el.textContent = "JUEGO 04";
      else if (/3\s*NIVELES/i.test(t)) el.textContent = "6 PAREJAS";
      else if (/Rompe\s*Cabeza/i.test(t)) el.textContent = "Memorama Parlante";
      else if (/Arma la imagen/i.test(t)) el.textContent = "Encuentra las parejas de aves y escucha cómo cada una se presenta y te cuenta un secreto.";
      else if (/Elegir dificultad/i.test(t)) el.textContent = "Jugar memorama";
    }
  });

  gameGrid.appendChild(memoryCard);

  // 2. Instalar la barra "Cambiar a:" en Puzzle y Quiz envolviendo SOLO el boton Volver (sin desacomodar nada)
  function attachTopBarToScreen(scr, defaultKey) {
    if (!scr || scr.querySelector(".ra-mem-top-bar")) return;
    const backBtn = [...scr.querySelectorAll("button")].find((b) => /Volver/i.test(b.textContent));
    if (!backBtn || !backBtn.parentNode) return;

    const topBar = document.createElement("div");
    topBar.className = "ra-mem-top-bar";
    backBtn.parentNode.insertBefore(topBar, backBtn);
    topBar.appendChild(backBtn);

    const wrap = document.createElement("div");
    wrap.innerHTML = buildSwitcherHtml(defaultKey);
    const switcher = wrap.firstElementChild;
    switcher.querySelectorAll("[data-switch-target]").forEach((pill) => {
      pill.addEventListener("click", () => {
        const target = pill.getAttribute("data-switch-target");
        if (target === "memory") {
          scr.hidden = true;
          startMemory();
        } else {
          switchToGame(target);
        }
      });
    });
    topBar.appendChild(switcher);
  }

  const puzzleScreenEl = app.querySelector("#ra-puzzle-screen");
  const quizScreenEl = app.querySelector("#ra-quiz-screen");
  attachTopBarToScreen(puzzleScreenEl, "puzzle");
  attachTopBarToScreen(quizScreenEl, "quiz");

  // Actualizar automaticamente que boton queda resaltado en #ra-quiz-screen (Adivina el Ave vs Adivina el Canto)
  if (quizScreenEl) {
    const syncQuizSwitcher = () => {
      const text = quizScreenEl.textContent || "";
      const isSong = /canto|escucha/i.test(text);
      const activeKey = isSong ? "song" : "quiz";
      quizScreenEl.querySelectorAll("[data-switch-target]").forEach((pill) => {
        const t = pill.getAttribute("data-switch-target");
        const matches = t === activeKey || (activeKey === "song" && t === "sound") || (activeKey === "quiz" && t === "clue");
        pill.classList.toggle("is-current", matches);
      });
    };
    const obs = new MutationObserver(syncQuizSwitcher);
    obs.observe(quizScreenEl, { childList: true, subtree: true, attributes: true });
  }

  // 3. Crear pantalla del Memorama Parlante con la misma barra superior
  const existingScreen = app.querySelector("#ra-memory-screen");
  if (existingScreen) existingScreen.remove();

  const memoryScreen = document.createElement("section");
  memoryScreen.id = "ra-memory-screen";
  memoryScreen.hidden = true;
  memoryScreen.style.cssText = "max-width: 1120px; margin: 0 auto; padding: 8px 0 40px 0;";

  const sampleBackBtn = app.querySelector("#ra-puzzle-screen button, #ra-quiz-screen button");
  const backBtnClass = sampleBackBtn && sampleBackBtn.textContent.includes("Volver") ? sampleBackBtn.className : "ra-secondary-button";

  memoryScreen.innerHTML = `
    <div class="ra-mem-top-bar">
      <button type="button" id="ra-memory-back" class="${backBtnClass}" style="display:inline-flex; align-items:center; gap:8px; padding:10px 18px; border-radius:999px; background:#edf7ed; border:1px solid #cce7cc; color:#14532d; font-weight:700; font-size:0.9rem; cursor:pointer;">
        ← Volver a los juegos
      </button>
      ${buildSwitcherHtml("memory")}
    </div>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; background:#ffffff; padding:20px 26px; border-radius:24px; box-shadow:0 8px 24px rgba(20,83,45,0.06); margin-bottom:18px;">
      <div>
        <span style="font-size:0.76rem; font-weight:800; letter-spacing:0.08em; color:#15803d; text-transform:uppercase;">MEMORAMA PARLANTE</span>
        <h2 style="margin:4px 0 0 0; font-size:1.8rem; font-weight:800; color:#14532d;">Encuentra la pareja del ave</h2>
      </div>
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="background:#f0fdf4; border:1px solid #bbf7d0; color:#166534; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Parejas: <strong id="ra-memory-pairs">0 / 6</strong>
        </span>
        <span style="background:#fefce8; border:1px solid #fef08a; color:#854d0e; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Intentos: <strong id="ra-memory-tries">0</strong>
        </span>
        <button type="button" id="ra-memory-restart" style="padding:8px 16px; border-radius:999px; background:#ffffff; border:1px solid #d1d5db; color:#14532d; font-weight:700; font-size:0.92rem; cursor:pointer;">
          Reiniciar
        </button>
      </div>
    </div>

    <div class="ra-mem-layout">
      <div id="ra-memory-grid" style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:14px;"></div>

      <aside id="ra-memory-side-panel" style="position:sticky; top:18px; background:#ffffff; border-radius:24px; padding:20px; box-shadow:0 10px 28px rgba(20,83,45,0.08); border:1px solid #dcfce7;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
          <span style="font-size:1.35rem;">🦜</span>
          <span id="ra-memory-side-badge" style="font-size:0.75rem; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:#15803d;">
            GUÍA DEL EXPLORADOR
          </span>
        </div>

        <div id="ra-memory-side-photo-wrap" style="display:none; margin-bottom:14px; border-radius:16px; overflow:hidden; border:2px solid #bbf7d0; aspect-ratio:16/10; background:#f0fdf4;">
          <img id="ra-memory-side-photo" src="" alt="" style="width:100%; height:100%; object-fit:cover; display:block;" />
        </div>

        <h3 id="ra-memory-side-title" style="margin:0 0 8px 0; font-size:1.25rem; font-weight:800; color:#14532d;">
          ¡Hola explorador!
        </h3>

        <div id="ra-memory-talk-text" style="font-size:0.96rem; color:#374151; line-height:1.55; background:#f0fdf4; border-left:4px solid #16a34a; border-radius:14px; padding:12px 14px;">
          Toca dos cartas para voltearlas. Cuando encuentres dos iguales, el ave aparecerá aquí para contarte quién es y cómo vive en Santander de Quilichao.
        </div>
      </aside>
    </div>
  `;
  homeScreen.parentElement.appendChild(memoryScreen);

  memoryScreen.querySelectorAll("[data-switch-target]").forEach((pill) => {
    pill.addEventListener("click", () => {
      const target = pill.getAttribute("data-switch-target");
      if (target !== "memory") switchToGame(target);
    });
  });

  let flipped = [];
  let lock = false;
  let pairsFound = 0;
  let tries = 0;

  function startMemory() {
    homeScreen.hidden = true;
    const quizScreen = app.querySelector("#ra-quiz-screen");
    const puzzleScreen = app.querySelector("#ra-puzzle-screen");
    if (quizScreen) quizScreen.hidden = true;
    if (puzzleScreen) puzzleScreen.hidden = true;
    memoryScreen.hidden = false;

    const grid = memoryScreen.querySelector("#ra-memory-grid");
    const sideBadge = memoryScreen.querySelector("#ra-memory-side-badge");
    const sidePhotoWrap = memoryScreen.querySelector("#ra-memory-side-photo-wrap");
    const sidePhoto = memoryScreen.querySelector("#ra-memory-side-photo");
    const sideTitle = memoryScreen.querySelector("#ra-memory-side-title");
    const talkText = memoryScreen.querySelector("#ra-memory-talk-text");

    grid.replaceChildren();
    flipped = [];
    lock = false;
    pairsFound = 0;
    tries = 0;

    grid.style.gridTemplateColumns = window.innerWidth < 560 ? "repeat(3, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))";

    const currentBirds = birds.length ? birds : findBirdsArray();
    const withPhotos = currentBirds.filter((b) => getImagePath(b));
    const pool = withPhotos.length >= 6 ? withPhotos : currentBirds;
    const selected = shuffled(pool).slice(0, Math.min(6, pool.length));
    const deck = shuffled([...selected, ...selected]);

    memoryScreen.querySelector("#ra-memory-pairs").textContent = `0 / ${selected.length}`;
    memoryScreen.querySelector("#ra-memory-tries").textContent = "0";

    sideBadge.textContent = "GUÍA DEL EXPLORADOR";
    sidePhotoWrap.style.display = "none";
    sideTitle.textContent = "¡Hola explorador!";
    talkText.innerHTML = "Toca dos cartas para voltearlas. Cuando encuentres dos iguales, el ave aparecerá aquí para contarte quién es y cómo vive en Santander de Quilichao.";

    deck.forEach((bird, idx) => {
      const birdKey = String(bird.id || getBirdName(bird) + "_" + idx);
      const birdName = getBirdName(bird);
      const birdImg = mediaUrl(getImagePath(bird));

      const card = document.createElement("button");
      card.type = "button";
      card.className = "ra-mem-card";
      card.dataset.birdKey = birdKey;
      card.dataset.matched = "false";
      card.dataset.flipped = "false";

      card.innerHTML = `
        <div class="ra-mem-inner">
          <div class="ra-mem-face ra-mem-back">
            <span style="font-size:2.1rem;">🌿</span>
            <span style="font-size:0.76rem; font-weight:800; letter-spacing:0.08em; opacity:0.92;">BIOAVES</span>
          </div>
          <div class="ra-mem-face ra-mem-front">
            <img src="${birdImg}" alt="${birdName}" style="width:100%; height:76%; object-fit:cover; display:block;" />
            <div style="height:24%; display:flex; align-items:center; justify-content:center; padding:2px 6px; background:#f0fdf4; color:#14532d; font-weight:800; font-size:0.78rem; text-align:center; line-height:1.1;">
              ${birdName}
            </div>
          </div>
        </div>
      `;

      const setFace = (targetCard, showFront) => {
        targetCard.dataset.flipped = showFront ? "true" : "false";
        targetCard.classList.toggle("is-flipped", showFront);
      };

      card.addEventListener("click", () => {
        if (lock) return;
        if (card.dataset.matched === "true") return;
        if (card.dataset.flipped === "true") return;

        setFace(card, true);
        flipped.push(card);

        if (flipped.length === 2) {
          lock = true;
          tries += 1;
          memoryScreen.querySelector("#ra-memory-tries").textContent = String(tries);
          const [first, second] = flipped;

          if (first.dataset.birdKey === second.dataset.birdKey) {
            first.dataset.matched = "true";
            second.dataset.matched = "true";
            first.classList.add("is-matched");
            second.classList.add("is-matched");
            flipped = [];
            pairsFound += 1;
            memoryScreen.querySelector("#ra-memory-pairs").textContent = `${pairsFound} / ${selected.length}`;

            const habitat = cleanInfo(bird.habitatLabel || bird.habitat) || "los bosques y zonas verdes de Santander de Quilichao";
            const rawDiet = cleanInfo(bird.diet || bird.alimentacion);
            const dietSentence = rawDiet ? ` Me encanta comer ${rawDiet.toLowerCase()}.` : "";

            if (birdImg) {
              sidePhoto.src = birdImg;
              sidePhoto.alt = birdName;
              sidePhotoWrap.style.display = "block";
            }

            if (pairsFound === selected.length) {
              confettiBurst();
              sideBadge.textContent = "🎉 ¡RETO COMPLETADO!";
              sideTitle.textContent = `¡Ganaste en ${tries} intentos!`;
              talkText.innerHTML = `<strong>${birdName}</strong> dice: “¡Felicidades explorador! Vivo en ${habitat}.${dietSentence} Gracias por cuidar a todas las aves de Quilichao.”`;
            } else {
              sideBadge.textContent = `✨ PAREJA ${pairsFound} DE ${selected.length}`;
              sideTitle.textContent = `¡Encontraste a ${birdName}!`;
              talkText.innerHTML = `“¡Hola! Vivo en ${habitat}.${dietSentence} ¡Sigue buscando a mis amigas en el tablero!”`;
            }
            lock = false;
          } else {
            setTimeout(() => {
              setFace(first, false);
              setFace(second, false);
              flipped = [];
              lock = false;
            }, 680);
          }
        }
      });

      grid.appendChild(card);
    });
  }

  memoryCard.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    startMemory();
  });

  memoryScreen.querySelector("#ra-memory-restart").addEventListener("click", startMemory);
  memoryScreen.querySelector("#ra-memory-back").addEventListener("click", () => {
    ["#ra-puzzle-screen", "#ra-quiz-screen", "#ra-memory-screen", "#ra-siluetas-screen"].forEach((id) => {
      const s = app.querySelector(id);
      if (s) s.hidden = true;
    });
    homeScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});