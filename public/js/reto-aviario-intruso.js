document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector("#reto-aviario-app") || document.body;
  const gameGrid = app.querySelector(".ra-game-grid");
  const homeScreen = app.querySelector("#ra-home-screen");
  if (!gameGrid || !homeScreen) return;

  if (!document.getElementById("ra-intruso-styles")) {
    const style = document.createElement("style");
    style.id = "ra-intruso-styles";
    style.textContent = `
      .ra-int-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.5fr) minmax(270px, 0.85fr);
        gap: 20px;
        align-items: start;
      }
      @media (max-width: 860px) {
        .ra-int-layout { grid-template-columns: 1fr; }
      }
      .ra-int-card {
        background: #ffffff;
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 8px 24px rgba(20, 83, 45, 0.06);
        border: 1px solid #dcfce7;
      }
      .ra-int-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }
      @media (max-width: 520px) {
        .ra-int-grid { grid-template-columns: 1fr; }
      }
      .ra-int-item {
        background: #f0fdf4;
        border: 3px solid #bbf7d0;
        border-radius: 18px;
        overflow: hidden;
        padding: 0;
        cursor: pointer;
        text-align: left;
        transition: all 0.18s ease;
        display: flex;
        flex-direction: column;
      }
      .ra-int-item:hover:not(:disabled) {
        border-color: #16a34a;
        transform: translateY(-2px);
        box-shadow: 0 8px 18px rgba(20, 83, 45, 0.12);
      }
      .ra-int-item:disabled { cursor: default; }
      .ra-int-item.is-intruder {
        border-color: #eab308 !important;
        background: #fefce8 !important;
        box-shadow: 0 0 0 3px rgba(234, 179, 8, 0.28);
      }
      .ra-int-item.is-wrong {
        border-color: #ef4444 !important;
        background: #fef2f2 !important;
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

  function getEcoGroup(bird) {
    const raw = String(bird.habitatLabel || bird.habitat || bird.ecosystem || "").toLowerCase();
    if (/humedal|r[ií]o|laguna|agua|pantano|acu[aá]tic|ci[eé]naga|quebrada|charca|orilla/.test(raw)) {
      return { id: "humedal", label: "Humedales y Ríos" };
    }
    if (/potrero|pastizal|sabana|abiert|pradera|campo|urbano|jard[ií]n|cultivo/.test(raw)) {
      return { id: "potrero", label: "Potreros y Zonas Abiertas" };
    }
    return { id: "bosque", label: "Bosques y Bordes Arbolados" };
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
  const coverBird = validBirds[Math.min(10, Math.max(0, validBirds.length - 1))] || validBirds[0];
  let coverImgSrc = coverBird ? mediaUrl(getImagePath(coverBird)) : "";
  if (!coverImgSrc) {
    const existingCardImgs = [...gameGrid.querySelectorAll("img")].map((img) => img.getAttribute("src")).filter(Boolean);
    coverImgSrc = existingCardImgs[0] || "";
  }

  // Tarjeta JUEGO 07
  gameGrid.querySelectorAll("#ra-open-intruso-card").forEach((el) => el.remove());
  const sampleCard = gameGrid.firstElementChild;
  const intrusoCard = sampleCard ? sampleCard.cloneNode(true) : document.createElement("button");
  intrusoCard.type = "button";
  intrusoCard.removeAttribute("data-open-game");
  intrusoCard.id = "ra-open-intruso-card";

  const visualZone = intrusoCard.firstElementChild;
  if (visualZone) {
    visualZone.style.position = "relative";
    visualZone.style.overflow = "hidden";
    visualZone.innerHTML = `
      <img src="${coverImgSrc}" alt="¡Atrapa al Intruso!" style="width:100%; height:100%; min-height:190px; object-fit:cover; display:block;" />
      <div aria-hidden="true" style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(20,83,45,0.14) 0%, rgba(20,83,45,0.40) 100%); display:flex; align-items:center; justify-content:center; pointer-events:none;">
        <div style="width:74px; height:74px; border-radius:20px; background:rgba(255,255,255,0.26); backdrop-filter:blur(3px); border:2px solid rgba(255,255,255,0.62); display:flex; align-items:center; justify-content:center; box-shadow:0 8px 20px rgba(0,0,0,0.16);">
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.95)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"></circle>
            <circle cx="12" cy="12" r="3"></circle>
            <line x1="12" y1="2" x2="12" y2="5"></line>
            <line x1="12" y1="19" x2="12" y2="22"></line>
          </svg>
        </div>
      </div>
    `;
  }

  intrusoCard.querySelectorAll("*").forEach((el) => {
    if (el.children.length === 0) {
      const t = el.textContent.trim();
      if (/JUEGO\s*01/i.test(t)) el.textContent = "JUEGO 07";
      else if (/3\s*NIVELES/i.test(t)) el.textContent = "4 AVES · 1 INTRUSA";
      else if (/Rompe\s*Cabeza/i.test(t)) el.textContent = "¡Atrapa al Intruso!";
      else if (/Arma la imagen/i.test(t)) el.textContent = "Observa 4 aves de Quilichao: 3 comparten hábitat y 1 no pertenece al grupo. ¡Descúbrela!";
      else if (/Elegir dificultad/i.test(t)) el.textContent = "Buscar intruso";
    }
  });
  gameGrid.appendChild(intrusoCard);

  // Pantalla JUEGO 07
  const existingScreen = app.querySelector("#ra-intruso-screen");
  if (existingScreen) existingScreen.remove();

  const intrusoScreen = document.createElement("section");
  intrusoScreen.id = "ra-intruso-screen";
  intrusoScreen.hidden = true;
  intrusoScreen.style.cssText = "max-width: 1120px; margin: 0 auto; padding: 8px 0 40px 0;";

  const sampleBackBtn = app.querySelector("#ra-puzzle-screen button, #ra-quiz-screen button");
  const backBtnClass = sampleBackBtn && sampleBackBtn.textContent.includes("Volver") ? sampleBackBtn.className : "ra-secondary-button";

  intrusoScreen.innerHTML = `
    <div class="ra-mem-top-bar" id="ra-intruso-top-bar">
      <button type="button" id="ra-intruso-back" class="${backBtnClass}" style="display:inline-flex; align-items:center; gap:8px; padding:10px 18px; border-radius:999px; background:#edf7ed; border:1px solid #cce7cc; color:#14532d; font-weight:700; font-size:0.9rem; cursor:pointer;">
        ← Volver a los juegos
      </button>
    </div>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; background:#ffffff; padding:20px 26px; border-radius:24px; box-shadow:0 8px 24px rgba(20,83,45,0.06); margin-bottom:18px;">
      <div>
        <span style="font-size:0.76rem; font-weight:800; letter-spacing:0.08em; color:#15803d; text-transform:uppercase;">OBSERVACIÓN DE ECOSISTEMAS</span>
        <h2 style="margin:4px 0 0 0; font-size:1.8rem; font-weight:800; color:#14532d;">¡Atrapa al Intruso!</h2>
      </div>
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="background:#f0fdf4; border:1px solid #bbf7d0; color:#166534; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Grupo: <strong id="ra-int-round">1 / 6</strong>
        </span>
        <span style="background:#fefce8; border:1px solid #fef08a; color:#854d0e; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Aciertos: <strong id="ra-int-score">0</strong>
        </span>
        <button type="button" id="ra-int-restart" style="padding:8px 16px; border-radius:999px; background:#ffffff; border:1px solid #d1d5db; color:#14532d; font-weight:700; font-size:0.92rem; cursor:pointer;">
          Reiniciar
        </button>
      </div>
    </div>

    <div class="ra-int-layout">
      <div class="ra-int-card">
        <p id="ra-int-prompt" style="margin:0 0 16px 0; font-size:1.02rem; font-weight:800; color:#14532d; text-align:center;">
          Tres de estas aves viven juntas en <span style="color:#15803d; text-decoration:underline;">...</span>. ¿Cuál es la intrusa?
        </p>

        <div class="ra-int-grid" id="ra-int-grid"></div>

        <div id="ra-int-next-wrap" style="display:none; margin-top:18px; text-align:center;">
          <button type="button" id="ra-int-next-btn" style="padding:11px 24px; border-radius:999px; background:#15803d; color:#ffffff; border:none; font-weight:800; font-size:0.95rem; cursor:pointer; box-shadow:0 6px 16px rgba(21,128,61,0.24);">
            Siguiente grupo →
          </button>
        </div>
      </div>

      <aside style="position:sticky; top:18px; background:#ffffff; border-radius:24px; padding:20px; box-shadow:0 10px 28px rgba(20,83,45,0.08); border:1px solid #dcfce7;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
          <span style="font-size:1.35rem;">🎯</span>
          <span id="ra-int-side-badge" style="font-size:0.75rem; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:#15803d;">
            GUÍA DEL EXPLORADOR
          </span>
        </div>

        <h3 id="ra-int-side-title" style="margin:0 0 10px 0; font-size:1.2rem; font-weight:800; color:#14532d;">
          Encuentra la que no pertenece
        </h3>

        <div id="ra-int-side-text" style="font-size:0.96rem; color:#374151; line-height:1.55; background:#f0fdf4; border-left:4px solid #16a34a; border-radius:14px; padding:12px 14px;">
          Observa las 4 aves y toca aquella cuyo hogar natural es diferente al de sus tres compañeras.
        </div>
      </aside>
    </div>
  `;
  homeScreen.parentElement.appendChild(intrusoScreen);

  function hideAllScreens() {
    ["#ra-puzzle-screen", "#ra-quiz-screen", "#ra-memory-screen", "#ra-siluetas-screen", "#ra-vf-screen", "#ra-intruso-screen", "#ra-zoom-screen", "#ra-ahorcado-screen", "#ra-ficha-screen"].forEach((id) => {
      const s = app.querySelector(id);
      if (s) s.hidden = true;
    });
  }

  function wireGlobalSwitchers() {
    app.querySelectorAll(".ra-game-switcher").forEach((switcher) => {
      if (!switcher.querySelector('[data-switch-target="intruso"]')) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "ra-switch-pill";
        pill.setAttribute("data-switch-target", "intruso");
        pill.innerHTML = `<span>🎯</span><span>Intruso</span>`;
        switcher.appendChild(pill);
      }
      switcher.querySelectorAll("[data-switch-target]").forEach((btn) => {
        if (btn.dataset.intBound === "true") return;
        btn.dataset.intBound = "true";
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-switch-target");
          if (target === "intruso") startIntrusoGame();
          else {
            intrusoScreen.hidden = true;
            const map = {
              memory: "#ra-open-memory-card", siluetas: "#ra-open-siluetas-card",
              vf: "#ra-open-vf-card", zoom: "#ra-open-zoom-card",
              ahorcado: "#ra-open-ahorcado-card", ficha: "#ra-open-ficha-card"
            };
            const el = map[target] ? gameGrid.querySelector(map[target]) : gameGrid.querySelector(`[data-open-game="${target}"]`);
            if (el) el.click();
          }
        });
      });
    });

    const topBar = intrusoScreen.querySelector("#ra-intruso-top-bar");
    const sampleSwitcher = app.querySelector("#ra-memory-screen .ra-game-switcher") || app.querySelector(".ra-game-switcher");
    if (topBar && sampleSwitcher && !topBar.querySelector(".ra-game-switcher")) {
      const cloned = sampleSwitcher.cloneNode(true);
      cloned.querySelectorAll("[data-switch-target]").forEach((btn) => {
        const t = btn.getAttribute("data-switch-target");
        btn.classList.toggle("is-current", t === "intruso");
        btn.addEventListener("click", () => {
          if (t === "intruso") return;
          intrusoScreen.hidden = true;
          const map = {
            memory: "#ra-open-memory-card", siluetas: "#ra-open-siluetas-card",
            vf: "#ra-open-vf-card", zoom: "#ra-open-zoom-card",
            ahorcado: "#ra-open-ahorcado-card", ficha: "#ra-open-ficha-card"
          };
          const el = map[t] ? gameGrid.querySelector(map[t]) : gameGrid.querySelector(`[data-open-game="${t}"]`);
          if (el) el.click();
        });
      });
      topBar.appendChild(cloned);
    }
  }

  let roundNum = 1;
  const totalRounds = 6;
  let score = 0;
  let answered = false;

  function renderRound() {
    answered = false;
    intrusoScreen.querySelector("#ra-int-round").textContent = `${roundNum} / ${totalRounds}`;
    intrusoScreen.querySelector("#ra-int-score").textContent = String(score);
    intrusoScreen.querySelector("#ra-int-next-wrap").style.display = "none";

    const currentBirds = birds.length ? birds : findBirdsArray();
    const pool = currentBirds.filter((b) => getImagePath(b));
    const groups = { bosque: [], potrero: [], humedal: [] };
    pool.forEach((b) => groups[getEcoGroup(b).id].push(b));

    const validMains = Object.keys(groups).filter((k) => groups[k].length >= 3);
    const mainKey = validMains.length ? shuffled(validMains)[0] : "bosque";
    const mainList = shuffled(groups[mainKey].length >= 3 ? groups[mainKey] : pool).slice(0, 3);
    const mainNames = new Set(mainList.map((b) => getBirdName(b)));

    const otherPool = pool.filter((b) => getEcoGroup(b).id !== mainKey && !mainNames.has(getBirdName(b)));
    const intruder = shuffled(otherPool.length ? otherPool : pool.filter((b) => !mainNames.has(getBirdName(b))))[0] || pool[0];

    const mainEco = getEcoGroup(mainList[0]);
    const intruderEco = getEcoGroup(intruder);
    const fourBirds = shuffled([...mainList.map((b) => ({ bird: b, isIntruder: false })), { bird: intruder, isIntruder: true }]);

    intrusoScreen.querySelector("#ra-int-prompt").innerHTML =
      `Tres de estas aves viven en <span style="color:#15803d; text-decoration:underline;">${mainEco.label}</span>. ¿Cuál es la intrusa?`;

    const sideBadge = intrusoScreen.querySelector("#ra-int-side-badge");
    const sideTitle = intrusoScreen.querySelector("#ra-int-side-title");
    const sideText = intrusoScreen.querySelector("#ra-int-side-text");
    sideBadge.textContent = `GRUPO ${roundNum} DE ${totalRounds}`;
    sideTitle.textContent = "Encuentra la intrusa";
    sideText.innerHTML = `Tres aves pertenecen a <strong>${mainEco.label}</strong>. Toca la que vive en otro ecosistema.`;

    const grid = intrusoScreen.querySelector("#ra-int-grid");
    grid.replaceChildren();

    fourBirds.forEach((item) => {
      const bName = getBirdName(item.bird);
      const bImg = mediaUrl(getImagePath(item.bird));

      const card = document.createElement("button");
      card.type = "button";
      card.className = "ra-int-item";
      card.innerHTML = `
        <img src="${bImg}" alt="${bName}" style="width:100%; height:148px; object-fit:cover; display:block;" />
        <div style="padding:10px 12px; font-weight:800; font-size:0.92rem; color:#14532d; display:flex; align-items:center; justify-content:space-between;">
          <span>${bName}</span>
          <span class="ra-int-tag" style="font-size:0.78rem; opacity:0.7;">Elegir</span>
        </div>
      `;

      card.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        const allCards = [...grid.querySelectorAll(".ra-int-item")];
        allCards.forEach((c) => (c.disabled = true));

        const intruderRealHab = cleanInfo(intruder.habitatLabel || intruder.habitat) || intruderEco.label;

        if (item.isIntruder) {
          score += 1;
          intrusoScreen.querySelector("#ra-int-score").textContent = String(score);
          card.classList.add("is-intruder");
          card.querySelector(".ra-int-tag").textContent = "🎯 ¡Intrusa!";
          sideBadge.textContent = "✨ ¡ATRAPADA!";
          sideTitle.textContent = `¡${bName} era la intrusa!`;
        } else {
          card.classList.add("is-wrong");
          card.querySelector(".ra-int-tag").textContent = "✕ Pertenece";
          const idxRight = fourBirds.findIndex((x) => x.isIntruder);
          if (allCards[idxRight]) {
            allCards[idxRight].classList.add("is-intruder");
            allCards[idxRight].querySelector(".ra-int-tag").textContent = "🎯 Intrusa";
          }
          sideBadge.textContent = "💡 ¡CASI!";
          sideTitle.textContent = `La intrusa era ${getBirdName(intruder)}`;
        }

        sideText.innerHTML = `<strong>${getBirdName(intruder)}</strong> vive en <strong>${intruderRealHab}</strong>, mientras que sus tres compañeras prefieren <strong>${mainEco.label}</strong>.`;

        if (roundNum >= totalRounds) {
          confettiBurst();
          sideBadge.textContent = "🎉 ¡RETO COMPLETADO!";
          sideTitle.textContent = `Atrapaste ${score} de ${totalRounds} intrusas`;
          intrusoScreen.querySelector("#ra-int-next-btn").textContent = "Jugar de nuevo ↻";
        } else {
          intrusoScreen.querySelector("#ra-int-next-btn").textContent = "Siguiente grupo →";
        }
        intrusoScreen.querySelector("#ra-int-next-wrap").style.display = "block";
      });

      grid.appendChild(card);
    });
  }

  function startIntrusoGame() {
    wireGlobalSwitchers();
    homeScreen.hidden = true;
    hideAllScreens();
    intrusoScreen.hidden = false;
    roundNum = 1;
    score = 0;
    renderRound();
  }

  intrusoScreen.querySelector("#ra-int-next-btn").addEventListener("click", () => {
    if (roundNum >= totalRounds) startIntrusoGame();
    else { roundNum += 1; renderRound(); }
  });
  intrusoScreen.querySelector("#ra-int-restart").addEventListener("click", startIntrusoGame);
  intrusoScreen.querySelector("#ra-intruso-back").addEventListener("click", () => {
    hideAllScreens();
    homeScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  intrusoCard.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    startIntrusoGame();
  });

  setTimeout(wireGlobalSwitchers, 200);
});