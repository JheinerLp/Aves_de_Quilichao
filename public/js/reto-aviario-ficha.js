document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector("#reto-aviario-app") || document.body;
  const gameGrid = app.querySelector(".ra-game-grid");
  const homeScreen = app.querySelector("#ra-home-screen");
  if (!gameGrid || !homeScreen) return;

  if (!document.getElementById("ra-ficha-styles")) {
    const style = document.createElement("style");
    style.id = "ra-ficha-styles";
    style.textContent = `
      .ra-fic-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.5fr) minmax(270px, 0.85fr);
        gap: 20px;
        align-items: start;
      }
      @media (max-width: 860px) {
        .ra-fic-layout { grid-template-columns: 1fr; }
      }
      .ra-fic-card {
        background: #ffffff;
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 8px 24px rgba(20, 83, 45, 0.06);
        border: 1px solid #dcfce7;
      }
      .ra-fic-top {
        display: grid;
        grid-template-columns: 180px 1fr;
        gap: 18px;
        align-items: center;
        margin-bottom: 18px;
      }
      @media (max-width: 560px) {
        .ra-fic-top { grid-template-columns: 1fr; }
      }
      .ra-fic-slots {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ra-fic-slot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        border: 2px dashed #86efac;
        background: #f0fdf4;
        cursor: pointer;
        text-align: left;
        transition: all 0.16s ease;
      }
      .ra-fic-slot.is-filled {
        border-style: solid;
        border-color: #16a34a;
        background: #dcfce7;
      }
      .ra-fic-slot.is-correct {
        border-color: #15803d !important;
        background: #15803d !important;
        color: #ffffff !important;
      }
      .ra-fic-slot.is-wrong {
        border-color: #ef4444 !important;
        background: #fef2f2 !important;
        color: #991b1b !important;
      }
      .ra-fic-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: center;
        padding-top: 14px;
        border-top: 1px solid #dcfce7;
      }
      .ra-fic-chip {
        padding: 10px 16px;
        border-radius: 999px;
        border: 2px solid #bbf7d0;
        background: #ffffff;
        color: #14532d;
        font-weight: 800;
        font-size: 0.9rem;
        cursor: pointer;
        box-shadow: 0 3px 10px rgba(20, 83, 45, 0.06);
        transition: all 0.16s ease;
      }
      .ra-fic-chip:hover:not(:disabled) {
        border-color: #16a34a;
        transform: translateY(-1px);
      }
      .ra-fic-chip.is-selected {
        background: #15803d;
        border-color: #15803d;
        color: #ffffff;
      }
      .ra-fic-chip:disabled { opacity: 0.45; cursor: default; }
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
  const coverBird = validBirds[Math.min(16, Math.max(0, validBirds.length - 1))] || validBirds[0];
  let coverImgSrc = coverBird ? mediaUrl(getImagePath(coverBird)) : "";
  if (!coverImgSrc) {
    const existingCardImgs = [...gameGrid.querySelectorAll("img")].map((img) => img.getAttribute("src")).filter(Boolean);
    coverImgSrc = existingCardImgs[0] || "";
  }

  // Tarjeta JUEGO 10
  gameGrid.querySelectorAll("#ra-open-ficha-card").forEach((el) => el.remove());
  const sampleCard = gameGrid.firstElementChild;
  const fichaCard = sampleCard ? sampleCard.cloneNode(true) : document.createElement("button");
  fichaCard.type = "button";
  fichaCard.removeAttribute("data-open-game");
  fichaCard.id = "ra-open-ficha-card";

  const visualZone = fichaCard.firstElementChild;
  if (visualZone) {
    visualZone.style.position = "relative";
    visualZone.style.overflow = "hidden";
    visualZone.innerHTML = `
      <img src="${coverImgSrc}" alt="Completa la Ficha" style="width:100%; height:100%; min-height:190px; object-fit:cover; display:block;" />
      <div aria-hidden="true" style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(20,83,45,0.14) 0%, rgba(20,83,45,0.40) 100%); display:flex; align-items:center; justify-content:center; pointer-events:none;">
        <div style="width:74px; height:74px; border-radius:20px; background:rgba(255,255,255,0.26); backdrop-filter:blur(3px); border:2px solid rgba(255,255,255,0.62); display:flex; align-items:center; justify-content:center; box-shadow:0 8px 20px rgba(0,0,0,0.16);">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.95)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="4" y="3" width="16" height="18" rx="2"></rect>
            <line x1="8" y1="8" x2="16" y2="8"></line>
            <line x1="8" y1="12" x2="16" y2="12"></line>
            <line x1="8" y1="16" x2="13" y2="16"></line>
          </svg>
        </div>
      </div>
    `;
  }

  fichaCard.querySelectorAll("*").forEach((el) => {
    if (el.children.length === 0) {
      const t = el.textContent.trim();
      if (/JUEGO\s*01/i.test(t)) el.textContent = "JUEGO 10";
      else if (/3\s*NIVELES/i.test(t)) el.textContent = "3 ETIQUETAS";
      else if (/Rompe\s*Cabeza/i.test(t)) el.textContent = "Completa la Ficha";
      else if (/Arma la imagen/i.test(t)) el.textContent = "Conviértete en ornitólogo y ubica cada etiqueta (Nombre, Hábitat y Alimento) en su lugar.";
      else if (/Elegir dificultad/i.test(t)) el.textContent = "Armar ficha";
    }
  });
  gameGrid.appendChild(fichaCard);

  // Pantalla JUEGO 10
  const existingScreen = app.querySelector("#ra-ficha-screen");
  if (existingScreen) existingScreen.remove();

  const fichaScreen = document.createElement("section");
  fichaScreen.id = "ra-ficha-screen";
  fichaScreen.hidden = true;
  fichaScreen.style.cssText = "max-width: 1120px; margin: 0 auto; padding: 8px 0 40px 0;";

  const sampleBackBtn = app.querySelector("#ra-puzzle-screen button, #ra-quiz-screen button");
  const backBtnClass = sampleBackBtn && sampleBackBtn.textContent.includes("Volver") ? sampleBackBtn.className : "ra-secondary-button";

  fichaScreen.innerHTML = `
    <div class="ra-mem-top-bar" id="ra-ficha-top-bar">
      <button type="button" id="ra-ficha-back" class="${backBtnClass}" style="display:inline-flex; align-items:center; gap:8px; padding:10px 18px; border-radius:999px; background:#edf7ed; border:1px solid #cce7cc; color:#14532d; font-weight:700; font-size:0.9rem; cursor:pointer;">
        ← Volver a los juegos
      </button>
    </div>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; background:#ffffff; padding:20px 26px; border-radius:24px; box-shadow:0 8px 24px rgba(20,83,45,0.06); margin-bottom:18px;">
      <div>
        <span style="font-size:0.76rem; font-weight:800; letter-spacing:0.08em; color:#15803d; text-transform:uppercase;">CUADERNO DEL ORNITÓLOGO</span>
        <h2 style="margin:4px 0 0 0; font-size:1.8rem; font-weight:800; color:#14532d;">Completa la Ficha del Científico</h2>
      </div>
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="background:#f0fdf4; border:1px solid #bbf7d0; color:#166534; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Ficha: <strong id="ra-fic-round">1 / 6</strong>
        </span>
        <span style="background:#fefce8; border:1px solid #fef08a; color:#854d0e; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Completadas: <strong id="ra-fic-score">0</strong>
        </span>
        <button type="button" id="ra-fic-restart" style="padding:8px 16px; border-radius:999px; background:#ffffff; border:1px solid #d1d5db; color:#14532d; font-weight:700; font-size:0.92rem; cursor:pointer;">
          Reiniciar
        </button>
      </div>
    </div>

    <div class="ra-fic-layout">
      <div class="ra-fic-card">
        <div class="ra-fic-top">
          <div style="border-radius:18px; overflow:hidden; border:3px solid #16a34a; aspect-ratio:1/1; background:#f0fdf4;">
            <img id="ra-fic-img" src="" alt="Ave en estudio" style="width:100%; height:100%; object-fit:cover; display:block;" />
          </div>
          <div class="ra-fic-slots" id="ra-fic-slots"></div>
        </div>

        <p style="margin:0 0 10px 0; text-align:center; font-size:0.88rem; font-weight:700; color:#15803d;">
          1. Toca una etiqueta abajo · 2. Toca la casilla donde va en la ficha
        </p>

        <div class="ra-fic-chips" id="ra-fic-chips"></div>

        <div style="margin-top:18px; text-align:center;">
          <button type="button" id="ra-fic-check-btn" style="padding:11px 24px; border-radius:999px; background:#15803d; color:#ffffff; border:none; font-weight:800; font-size:0.95rem; cursor:pointer; box-shadow:0 6px 16px rgba(21,128,61,0.24);">
            Verificar ficha ✓
          </button>
          <button type="button" id="ra-fic-next-btn" style="display:none; padding:11px 24px; border-radius:999px; background:#15803d; color:#ffffff; border:none; font-weight:800; font-size:0.95rem; cursor:pointer; box-shadow:0 6px 16px rgba(21,128,61,0.24);">
            Siguiente ficha →
          </button>
        </div>
      </div>

      <aside style="position:sticky; top:18px; background:#ffffff; border-radius:24px; padding:20px; box-shadow:0 10px 28px rgba(20,83,45,0.08); border:1px solid #dcfce7;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
          <span style="font-size:1.35rem;">📋</span>
          <span id="ra-fic-side-badge" style="font-size:0.75rem; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:#15803d;">
            GUÍA DE CAMPO
          </span>
        </div>

        <h3 id="ra-fic-side-title" style="margin:0 0 10px 0; font-size:1.2rem; font-weight:800; color:#14532d;">
          Organiza los 3 datos
        </h3>

        <div id="ra-fic-side-text" style="font-size:0.96rem; color:#374151; line-height:1.55; background:#f0fdf4; border-left:4px solid #16a34a; border-radius:14px; padding:12px 14px;">
          Selecciona una etiqueta de abajo y colócala en <strong>Nombre</strong>, <strong>Hábitat</strong> o <strong>Alimentación</strong>.
        </div>
      </aside>
    </div>
  `;
  homeScreen.parentElement.appendChild(fichaScreen);

  function hideAllScreens() {
    ["#ra-puzzle-screen", "#ra-quiz-screen", "#ra-memory-screen", "#ra-siluetas-screen", "#ra-vf-screen", "#ra-intruso-screen", "#ra-zoom-screen", "#ra-ahorcado-screen", "#ra-ficha-screen"].forEach((id) => {
      const s = app.querySelector(id);
      if (s) s.hidden = true;
    });
  }

  function wireGlobalSwitchers() {
    app.querySelectorAll(".ra-game-switcher").forEach((switcher) => {
      if (!switcher.querySelector('[data-switch-target="ficha"]')) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "ra-switch-pill";
        pill.setAttribute("data-switch-target", "ficha");
        pill.innerHTML = `<span>📋</span><span>Ficha</span>`;
        switcher.appendChild(pill);
      }
      switcher.querySelectorAll("[data-switch-target]").forEach((btn) => {
        if (btn.dataset.ficBound === "true") return;
        btn.dataset.ficBound = "true";
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-switch-target");
          if (target === "ficha") startFichaGame();
          else {
            fichaScreen.hidden = true;
            const map = {
              memory: "#ra-open-memory-card", siluetas: "#ra-open-siluetas-card",
              vf: "#ra-open-vf-card", intruso: "#ra-open-intruso-card",
              zoom: "#ra-open-zoom-card", ahorcado: "#ra-open-ahorcado-card"
            };
            const el = map[target] ? gameGrid.querySelector(map[target]) : gameGrid.querySelector(`[data-open-game="${target}"]`);
            if (el) el.click();
          }
        });
      });
    });

    const topBar = fichaScreen.querySelector("#ra-ficha-top-bar");
    const sampleSwitcher = app.querySelector("#ra-memory-screen .ra-game-switcher") || app.querySelector(".ra-game-switcher");
    if (topBar && sampleSwitcher && !topBar.querySelector(".ra-game-switcher")) {
      const cloned = sampleSwitcher.cloneNode(true);
      cloned.querySelectorAll("[data-switch-target]").forEach((btn) => {
        const t = btn.getAttribute("data-switch-target");
        btn.classList.toggle("is-current", t === "ficha");
        btn.addEventListener("click", () => {
          if (t === "ficha") return;
          fichaScreen.hidden = true;
          const map = {
            memory: "#ra-open-memory-card", siluetas: "#ra-open-siluetas-card",
            vf: "#ra-open-vf-card", intruso: "#ra-open-intruso-card",
            zoom: "#ra-open-zoom-card", ahorcado: "#ra-open-ahorcado-card"
          };
          const el = map[t] ? gameGrid.querySelector(map[t]) : gameGrid.querySelector(`[data-open-game="${t}"]`);
          if (el) el.click();
        });
      });
      topBar.appendChild(cloned);
    }
  }

  let deck = [];
  let roundIdx = 0;
  let score = 0;
  let selectedChipId = null;
  let slotValues = { name: null, habitat: null, diet: null };
  let verified = false;

  function renderRound() {
    const bird = deck[roundIdx];
    if (!bird) return;
    verified = false;
    selectedChipId = null;
    slotValues = { name: null, habitat: null, diet: null };

    const birdName = getBirdName(bird);
    const birdHabitat = cleanInfo(bird.habitatLabel || bird.habitat) || "Bosques y zonas verdes de Quilichao";
    const birdDiet = cleanInfo(bird.diet || bird.alimentacion) || "Frutos, semillas e insectos";
    const birdImg = mediaUrl(getImagePath(bird));

    const chipsData = shuffled([
      { id: "name", text: birdName },
      { id: "habitat", text: birdHabitat },
      { id: "diet", text: birdDiet }
    ]);

    const slotsMeta = [
      { key: "name", icon: "🏷️", label: "NOMBRE DEL AVE" },
      { key: "habitat", icon: "🌳", label: "HÁBITAT NATURAL" },
      { key: "diet", icon: "🍒", label: "ALIMENTACIÓN" }
    ];

    fichaScreen.querySelector("#ra-fic-round").textContent = `${roundIdx + 1} / ${deck.length}`;
    fichaScreen.querySelector("#ra-fic-score").textContent = String(score);
    fichaScreen.querySelector("#ra-fic-img").src = birdImg;
    fichaScreen.querySelector("#ra-fic-check-btn").style.display = "inline-block";
    fichaScreen.querySelector("#ra-fic-next-btn").style.display = "none";

    fichaScreen.querySelector("#ra-fic-side-badge").textContent = `FICHA ${roundIdx + 1} DE ${deck.length}`;
    fichaScreen.querySelector("#ra-fic-side-title").textContent = "Organiza los 3 datos";
    fichaScreen.querySelector("#ra-fic-side-text").innerHTML =
      "Selecciona una etiqueta de abajo y luego toca la casilla correspondiente en la ficha.";

    const slotsWrap = fichaScreen.querySelector("#ra-fic-slots");
    const chipsWrap = fichaScreen.querySelector("#ra-fic-chips");

    function redraw() {
      slotsWrap.replaceChildren();
      slotsMeta.forEach((sm) => {
        const assignedChip = chipsData.find((c) => c.id === slotValues[sm.key]);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ra-fic-slot" + (assignedChip ? " is-filled" : "");
        if (verified) {
          btn.classList.add(slotValues[sm.key] === sm.key ? "is-correct" : "is-wrong");
        }
        btn.innerHTML = `
          <span style="font-size:0.75rem; font-weight:800; letter-spacing:0.06em; opacity:0.85;">${sm.icon} ${sm.label}</span>
          <span style="font-weight:800; font-size:0.9rem;">${assignedChip ? assignedChip.text : "Toca aquí para asignar"}</span>
        `;
        btn.addEventListener("click", () => {
          if (verified) return;
          if (selectedChipId) {
            Object.keys(slotValues).forEach((k) => {
              if (slotValues[k] === selectedChipId) slotValues[k] = null;
            });
            slotValues[sm.key] = selectedChipId;
            selectedChipId = null;
          } else if (slotValues[sm.key]) {
            slotValues[sm.key] = null;
          }
          redraw();
        });
        slotsWrap.appendChild(btn);
      });

      chipsWrap.replaceChildren();
      const usedIds = new Set(Object.values(slotValues).filter(Boolean));
      chipsData.forEach((chip) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ra-fic-chip" + (selectedChipId === chip.id ? " is-selected" : "");
        btn.textContent = chip.text;
        btn.disabled = verified || usedIds.has(chip.id);
        btn.addEventListener("click", () => {
          if (verified || usedIds.has(chip.id)) return;
          selectedChipId = selectedChipId === chip.id ? null : chip.id;
          redraw();
        });
        chipsWrap.appendChild(btn);
      });
    }

    redraw();

    fichaScreen.querySelector("#ra-fic-check-btn").onclick = () => {
      if (verified) return;
      if (!slotValues.name || !slotValues.habitat || !slotValues.diet) {
        fichaScreen.querySelector("#ra-fic-side-title").textContent = "¡Faltan casillas por llenar!";
        fichaScreen.querySelector("#ra-fic-side-text").innerHTML = "Asigna las 3 etiquetas antes de verificar la ficha.";
        return;
      }
      verified = true;
      const allGood = slotValues.name === "name" && slotValues.habitat === "habitat" && slotValues.diet === "diet";
      if (allGood) {
        score += 1;
        fichaScreen.querySelector("#ra-fic-score").textContent = String(score);
        fichaScreen.querySelector("#ra-fic-side-badge").textContent = "✨ ¡FICHA PERFECTA!";
        fichaScreen.querySelector("#ra-fic-side-title").textContent = `¡Excelente, ${birdName}!`;
      } else {
        fichaScreen.querySelector("#ra-fic-side-badge").textContent = "💡 REVISA LOS DATOS";
        fichaScreen.querySelector("#ra-fic-side-title").textContent = `Ficha de ${birdName}`;
      }
      fichaScreen.querySelector("#ra-fic-side-text").innerHTML =
        `<strong>Nombre:</strong> ${birdName}<br><strong>Hábitat:</strong> ${birdHabitat}<br><strong>Alimento:</strong> ${birdDiet}`;

      fichaScreen.querySelector("#ra-fic-check-btn").style.display = "none";
      const nextBtn = fichaScreen.querySelector("#ra-fic-next-btn");
      if (roundIdx + 1 >= deck.length) {
        confettiBurst();
        fichaScreen.querySelector("#ra-fic-side-badge").textContent = "🎉 ¡CUADERNO COMPLETO!";
        fichaScreen.querySelector("#ra-fic-side-title").textContent = `Completaste ${score} de ${deck.length} fichas`;
        nextBtn.textContent = "Jugar de nuevo ↻";
      } else {
        nextBtn.textContent = "Siguiente ficha →";
      }
      nextBtn.style.display = "inline-block";
      redraw();
    };
  }

  function startFichaGame() {
    wireGlobalSwitchers();
    homeScreen.hidden = true;
    hideAllScreens();
    fichaScreen.hidden = false;

    const currentBirds = birds.length ? birds : findBirdsArray();
    const withPhotos = currentBirds.filter((b) => getImagePath(b));
    const pool = withPhotos.length >= 6 ? withPhotos : currentBirds;
    deck = shuffled(pool).slice(0, Math.min(6, pool.length));
    roundIdx = 0;
    score = 0;
    renderRound();
  }

  fichaScreen.querySelector("#ra-fic-next-btn").addEventListener("click", () => {
    if (roundIdx + 1 >= deck.length) startFichaGame();
    else { roundIdx += 1; renderRound(); }
  });
  fichaScreen.querySelector("#ra-fic-restart").addEventListener("click", startFichaGame);
  fichaScreen.querySelector("#ra-ficha-back").addEventListener("click", () => {
    hideAllScreens();
    homeScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  fichaCard.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    startFichaGame();
  });

  setTimeout(wireGlobalSwitchers, 320);
});