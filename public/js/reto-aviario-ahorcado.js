document.addEventListener("DOMContentLoaded", () => {
  const app = document.querySelector("#reto-aviario-app") || document.body;
  const gameGrid = app.querySelector(".ra-game-grid");
  const homeScreen = app.querySelector("#ra-home-screen");
  if (!gameGrid || !homeScreen) return;

  if (!document.getElementById("ra-ahorcado-styles")) {
    const style = document.createElement("style");
    style.id = "ra-ahorcado-styles";
    style.textContent = `
      .ra-aho-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.5fr) minmax(270px, 0.85fr);
        gap: 20px;
        align-items: start;
      }
      @media (max-width: 860px) {
        .ra-aho-layout { grid-template-columns: 1fr; }
      }
      .ra-aho-card {
        background: #ffffff;
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 8px 24px rgba(20, 83, 45, 0.06);
        border: 1px solid #dcfce7;
      }
      .ra-aho-photo-box {
        width: 100%;
        max-width: 310px;
        aspect-ratio: 4 / 3;
        margin: 0 auto 16px auto;
        border-radius: 20px;
        overflow: hidden;
        border: 3px solid #16a34a;
        background: #f0fdf4;
      }
      .ra-aho-word {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 14px;
        margin: 14px 0 20px 0;
      }
      .ra-aho-word-group {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
      }
      .ra-aho-slot {
        width: 34px;
        height: 42px;
        border-bottom: 3px solid #15803d;
        background: #f0fdf4;
        border-radius: 8px 8px 0 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;
        font-weight: 800;
        color: #14532d;
      }
      .ra-aho-kb {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
        max-width: 540px;
        margin: 0 auto;
      }
      .ra-aho-key {
        width: 38px;
        height: 40px;
        border-radius: 10px;
        border: 1px solid #bbf7d0;
        background: #f0fdf4;
        color: #14532d;
        font-weight: 800;
        font-size: 0.92rem;
        cursor: pointer;
        transition: all 0.14s ease;
      }
      .ra-aho-key:hover:not(:disabled) {
        background: #dcfce7;
        border-color: #16a34a;
        transform: translateY(-1px);
      }
      .ra-aho-key:disabled { cursor: default; opacity: 0.85; }
      .ra-aho-key.is-hit {
        background: #15803d !important;
        border-color: #15803d !important;
        color: #ffffff !important;
      }
      .ra-aho-key.is-miss {
        background: #fee2e2 !important;
        border-color: #fca5a5 !important;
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

  function normalizeLetter(ch) {
    return ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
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
  const coverBird = validBirds[Math.min(14, Math.max(0, validBirds.length - 1))] || validBirds[0];
  let coverImgSrc = coverBird ? mediaUrl(getImagePath(coverBird)) : "";
  if (!coverImgSrc) {
    const existingCardImgs = [...gameGrid.querySelectorAll("img")].map((img) => img.getAttribute("src")).filter(Boolean);
    coverImgSrc = existingCardImgs[0] || "";
  }

  // Tarjeta JUEGO 09
  gameGrid.querySelectorAll("#ra-open-ahorcado-card").forEach((el) => el.remove());
  const sampleCard = gameGrid.firstElementChild;
  const ahorcadoCard = sampleCard ? sampleCard.cloneNode(true) : document.createElement("button");
  ahorcadoCard.type = "button";
  ahorcadoCard.removeAttribute("data-open-game");
  ahorcadoCard.id = "ra-open-ahorcado-card";

  const visualZone = ahorcadoCard.firstElementChild;
  if (visualZone) {
    visualZone.style.position = "relative";
    visualZone.style.overflow = "hidden";
    visualZone.innerHTML = `
      <img src="${coverImgSrc}" alt="Palabra Oculta" style="width:100%; height:100%; min-height:190px; object-fit:cover; display:block;" />
      <div aria-hidden="true" style="position:absolute; inset:0; background:linear-gradient(180deg, rgba(20,83,45,0.14) 0%, rgba(20,83,45,0.40) 100%); display:flex; align-items:center; justify-content:center; pointer-events:none;">
        <div style="width:74px; height:74px; border-radius:20px; background:rgba(255,255,255,0.26); backdrop-filter:blur(3px); border:2px solid rgba(255,255,255,0.62); display:flex; align-items:center; justify-content:center; box-shadow:0 8px 20px rgba(0,0,0,0.16); color:rgba(255,255,255,0.95); font-weight:900; font-size:1.55rem; letter-spacing:0.04em;">
          A_C
        </div>
      </div>
    `;
  }

  ahorcadoCard.querySelectorAll("*").forEach((el) => {
    if (el.children.length === 0) {
      const t = el.textContent.trim();
      if (/JUEGO\s*01/i.test(t)) el.textContent = "JUEGO 09";
      else if (/3\s*NIVELES/i.test(t)) el.textContent = "6 HOJAS DE VIDA";
      else if (/Rompe\s*Cabeza/i.test(t)) el.textContent = "Palabra Oculta";
      else if (/Arma la imagen/i.test(t)) el.textContent = "Descubre letra por letra el nombre del ave antes de que caigan las 6 hojas del árbol.";
      else if (/Elegir dificultad/i.test(t)) el.textContent = "Adivinar palabra";
    }
  });
  gameGrid.appendChild(ahorcadoCard);

  // Pantalla JUEGO 09
  const existingScreen = app.querySelector("#ra-ahorcado-screen");
  if (existingScreen) existingScreen.remove();

  const ahorcadoScreen = document.createElement("section");
  ahorcadoScreen.id = "ra-ahorcado-screen";
  ahorcadoScreen.hidden = true;
  ahorcadoScreen.style.cssText = "max-width: 1120px; margin: 0 auto; padding: 8px 0 40px 0;";

  const sampleBackBtn = app.querySelector("#ra-puzzle-screen button, #ra-quiz-screen button");
  const backBtnClass = sampleBackBtn && sampleBackBtn.textContent.includes("Volver") ? sampleBackBtn.className : "ra-secondary-button";

  ahorcadoScreen.innerHTML = `
    <div class="ra-mem-top-bar" id="ra-ahorcado-top-bar">
      <button type="button" id="ra-ahorcado-back" class="${backBtnClass}" style="display:inline-flex; align-items:center; gap:8px; padding:10px 18px; border-radius:999px; background:#edf7ed; border:1px solid #cce7cc; color:#14532d; font-weight:700; font-size:0.9rem; cursor:pointer;">
        ← Volver a los juegos
      </button>
    </div>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; background:#ffffff; padding:20px 26px; border-radius:24px; box-shadow:0 8px 24px rgba(20,83,45,0.06); margin-bottom:18px;">
      <div>
        <span style="font-size:0.76rem; font-weight:800; letter-spacing:0.08em; color:#15803d; text-transform:uppercase;">AHORCADO ECOLÓGICO</span>
        <h2 style="margin:4px 0 0 0; font-size:1.8rem; font-weight:800; color:#14532d;">Palabra Oculta</h2>
      </div>
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <span style="background:#f0fdf4; border:1px solid #bbf7d0; color:#166534; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Ave: <strong id="ra-aho-round">1 / 6</strong>
        </span>
        <span style="background:#fefce8; border:1px solid #fef08a; color:#854d0e; font-weight:700; padding:8px 16px; border-radius:999px; font-size:0.92rem;">
          Aciertos: <strong id="ra-aho-score">0</strong>
        </span>
        <button type="button" id="ra-aho-restart" style="padding:8px 16px; border-radius:999px; background:#ffffff; border:1px solid #d1d5db; color:#14532d; font-weight:700; font-size:0.92rem; cursor:pointer;">
          Reiniciar
        </button>
      </div>
    </div>

    <div class="ra-aho-layout">
      <div class="ra-aho-card">
        <div style="text-align:center; margin-bottom:10px; font-size:1.25rem;" id="ra-aho-leaves" aria-label="Hojas restantes">
          🍃🍃🍃🍃🍃🍃
        </div>

        <div class="ra-aho-photo-box">
          <img id="ra-aho-img" src="" alt="Ave oculta" style="width:100%; height:100%; object-fit:cover; display:block; transition:filter 0.4s ease;" />
        </div>

        <div class="ra-aho-word" id="ra-aho-word"></div>
        <div class="ra-aho-kb" id="ra-aho-kb"></div>

        <div id="ra-aho-next-wrap" style="display:none; margin-top:18px; text-align:center;">
          <button type="button" id="ra-aho-next-btn" style="padding:11px 24px; border-radius:999px; background:#15803d; color:#ffffff; border:none; font-weight:800; font-size:0.95rem; cursor:pointer; box-shadow:0 6px 16px rgba(21,128,61,0.24);">
            Siguiente palabra →
          </button>
        </div>
      </div>

      <aside style="position:sticky; top:18px; background:#ffffff; border-radius:24px; padding:20px; box-shadow:0 10px 28px rgba(20,83,45,0.08); border:1px solid #dcfce7;">
        <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
          <span style="font-size:1.35rem;">🔤</span>
          <span id="ra-aho-side-badge" style="font-size:0.75rem; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:#15803d;">
            PISTA DE NOMBRE
          </span>
        </div>

        <h3 id="ra-aho-side-title" style="margin:0 0 10px 0; font-size:1.2rem; font-weight:800; color:#14532d;">
          Completa las letras
        </h3>

        <div id="ra-aho-side-text" style="font-size:0.96rem; color:#374151; line-height:1.55; background:#f0fdf4; border-left:4px solid #16a34a; border-radius:14px; padding:12px 14px;">
          Cada letra correcta aclara un poco más la foto del ave. ¡Tienes 6 hojas de oportunidad!
        </div>
      </aside>
    </div>
  `;
  homeScreen.parentElement.appendChild(ahorcadoScreen);

  function hideAllScreens() {
    ["#ra-puzzle-screen", "#ra-quiz-screen", "#ra-memory-screen", "#ra-siluetas-screen", "#ra-vf-screen", "#ra-intruso-screen", "#ra-zoom-screen", "#ra-ahorcado-screen", "#ra-ficha-screen"].forEach((id) => {
      const s = app.querySelector(id);
      if (s) s.hidden = true;
    });
  }

  function wireGlobalSwitchers() {
    app.querySelectorAll(".ra-game-switcher").forEach((switcher) => {
      if (!switcher.querySelector('[data-switch-target="ahorcado"]')) {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "ra-switch-pill";
        pill.setAttribute("data-switch-target", "ahorcado");
        pill.innerHTML = `<span>🔤</span><span>Palabra</span>`;
        switcher.appendChild(pill);
      }
      switcher.querySelectorAll("[data-switch-target]").forEach((btn) => {
        if (btn.dataset.ahoBound === "true") return;
        btn.dataset.ahoBound = "true";
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-switch-target");
          if (target === "ahorcado") startAhorcadoGame();
          else {
            ahorcadoScreen.hidden = true;
            const map = {
              memory: "#ra-open-memory-card", siluetas: "#ra-open-siluetas-card",
              vf: "#ra-open-vf-card", intruso: "#ra-open-intruso-card",
              zoom: "#ra-open-zoom-card", ficha: "#ra-open-ficha-card"
            };
            const el = map[target] ? gameGrid.querySelector(map[target]) : gameGrid.querySelector(`[data-open-game="${target}"]`);
            if (el) el.click();
          }
        });
      });
    });

    const topBar = ahorcadoScreen.querySelector("#ra-ahorcado-top-bar");
    const sampleSwitcher = app.querySelector("#ra-memory-screen .ra-game-switcher") || app.querySelector(".ra-game-switcher");
    if (topBar && sampleSwitcher && !topBar.querySelector(".ra-game-switcher")) {
      const cloned = sampleSwitcher.cloneNode(true);
      cloned.querySelectorAll("[data-switch-target]").forEach((btn) => {
        const t = btn.getAttribute("data-switch-target");
        btn.classList.toggle("is-current", t === "ahorcado");
        btn.addEventListener("click", () => {
          if (t === "ahorcado") return;
          ahorcadoScreen.hidden = true;
          const map = {
            memory: "#ra-open-memory-card", siluetas: "#ra-open-siluetas-card",
            vf: "#ra-open-vf-card", intruso: "#ra-open-intruso-card",
            zoom: "#ra-open-zoom-card", ficha: "#ra-open-ficha-card"
          };
          const el = map[t] ? gameGrid.querySelector(map[t]) : gameGrid.querySelector(`[data-open-game="${t}"]`);
          if (el) el.click();
        });
      });
      topBar.appendChild(cloned);
    }
  }

  const ALPHABET = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("");
  let deck = [];
  let roundIdx = 0;
  let score = 0;
  let guessed = new Set();
  let lives = 6;
  let finishedRound = false;

  function renderRound() {
    const bird = deck[roundIdx];
    if (!bird) return;

    // Limpiar parentesis largos si existen para que sea amigable para ninos
    const fullBirdName = getBirdName(bird);
    const targetName = fullBirdName.replace(/\s*\([^)]*\)/g, "").trim();
    const birdImg = mediaUrl(getImagePath(bird));
    const habitat = cleanInfo(bird.habitatLabel || bird.habitat) || "los bosques y zonas verdes de Santander de Quilichao";

    guessed = new Set();
    lives = 6;
    finishedRound = false;

    const lettersInName = [...targetName].filter((ch) => /[A-ZÑ]/i.test(normalizeLetter(ch)));
    const uniqueLetters = [...new Set(lettersInName.map((ch) => normalizeLetter(ch)))];
    if (uniqueLetters.length > 0) guessed.add(uniqueLetters[0]);

    ahorcadoScreen.querySelector("#ra-aho-round").textContent = `${roundIdx + 1} / ${deck.length}`;
    ahorcadoScreen.querySelector("#ra-aho-score").textContent = String(score);
    ahorcadoScreen.querySelector("#ra-aho-next-wrap").style.display = "none";
    ahorcadoScreen.querySelector("#ra-aho-side-badge").textContent = `PALABRA ${roundIdx + 1} DE ${deck.length}`;
    ahorcadoScreen.querySelector("#ra-aho-side-title").textContent = "Pista del ave";
    ahorcadoScreen.querySelector("#ra-aho-side-text").innerHTML =
      `Esta ave vive en <strong>${habitat}</strong>. Ya te regalamos su primera letra.`;

    const imgEl = ahorcadoScreen.querySelector("#ra-aho-img");
    imgEl.src = birdImg;
    imgEl.alt = "Ave oculta";

    const wordWrap = ahorcadoScreen.querySelector("#ra-aho-word");
    const kbWrap = ahorcadoScreen.querySelector("#ra-aho-kb");

    function updateBoard() {
      const leavesEl = ahorcadoScreen.querySelector("#ra-aho-leaves");
      leavesEl.textContent = "🍃".repeat(Math.max(0, lives)) + "🍂".repeat(Math.max(0, 6 - lives));

      const totalUniq = uniqueLetters.length || 1;
      const hitCount = uniqueLetters.filter((l) => guessed.has(l)).length;
      const ratio = hitCount / totalUniq;
      const blurPx = finishedRound ? 0 : Math.max(0, Math.round((1 - ratio) * 12));
      imgEl.style.filter = `blur(${blurPx}px)`;

      wordWrap.replaceChildren();
      targetName.split(/\s+/).forEach((word) => {
        const grp = document.createElement("div");
        grp.className = "ra-aho-word-group";
        [...word].forEach((ch) => {
          const norm = normalizeLetter(ch);
          const isLetter = /[A-ZÑ]/.test(norm);
          const slot = document.createElement("span");
          slot.className = "ra-aho-slot";
          if (!isLetter) {
            slot.textContent = ch;
            slot.style.borderBottomColor = "transparent";
            slot.style.background = "transparent";
            slot.style.width = "16px";
          } else {
            slot.textContent = guessed.has(norm) || finishedRound ? ch.toUpperCase() : "";
          }
          grp.appendChild(slot);
        });
        wordWrap.appendChild(grp);
      });

      const won = uniqueLetters.every((l) => guessed.has(l));
      if (!finishedRound && (won || lives <= 0)) {
        finishedRound = true;
        imgEl.style.filter = "blur(0px)";
        [...kbWrap.querySelectorAll("button")].forEach((b) => (b.disabled = true));

        if (won) {
          score += 1;
          ahorcadoScreen.querySelector("#ra-aho-score").textContent = String(score);
          ahorcadoScreen.querySelector("#ra-aho-side-badge").textContent = "✨ ¡PALABRA DESCUBIERTA!";
          ahorcadoScreen.querySelector("#ra-aho-side-title").textContent = `¡Es ${fullBirdName}!`;
        } else {
          ahorcadoScreen.querySelector("#ra-aho-side-badge").textContent = "🍂 ¡SE ACABARON LAS HOJAS!";
          ahorcadoScreen.querySelector("#ra-aho-side-title").textContent = `Era ${fullBirdName}`;
        }

        ahorcadoScreen.querySelector("#ra-aho-side-text").innerHTML =
          `<strong>${fullBirdName}</strong> habita en <strong>${habitat}</strong>.`;

        if (roundIdx + 1 >= deck.length) {
          confettiBurst();
          ahorcadoScreen.querySelector("#ra-aho-side-badge").textContent = "🎉 ¡RETO COMPLETADO!";
          ahorcadoScreen.querySelector("#ra-aho-side-title").textContent = `Completaste ${score} de ${deck.length} palabras`;
          ahorcadoScreen.querySelector("#ra-aho-next-btn").textContent = "Jugar de nuevo ↻";
        } else {
          ahorcadoScreen.querySelector("#ra-aho-next-btn").textContent = "Siguiente palabra →";
        }
        ahorcadoScreen.querySelector("#ra-aho-next-wrap").style.display = "block";
        updateBoard();
      }
    }

    kbWrap.replaceChildren();
    ALPHABET.forEach((letter) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ra-aho-key";
      btn.textContent = letter;
      if (guessed.has(letter)) {
        btn.disabled = true;
        btn.classList.add("is-hit");
      }

      btn.addEventListener("click", () => {
        if (finishedRound || guessed.has(letter)) return;
        guessed.add(letter);
        btn.disabled = true;
        if (uniqueLetters.includes(letter)) {
          btn.classList.add("is-hit");
        } else {
          btn.classList.add("is-miss");
          lives -= 1;
        }
        updateBoard();
      });
      kbWrap.appendChild(btn);
    });

    updateBoard();
  }

  function startAhorcadoGame() {
    wireGlobalSwitchers();
    homeScreen.hidden = true;
    hideAllScreens();
    ahorcadoScreen.hidden = false;

    const currentBirds = birds.length ? birds : findBirdsArray();
    const withPhotos = currentBirds.filter((b) => getImagePath(b));
    const pool = withPhotos.length >= 6 ? withPhotos : currentBirds;
    deck = shuffled(pool).slice(0, Math.min(6, pool.length));
    roundIdx = 0;
    score = 0;
    renderRound();
  }

  ahorcadoScreen.querySelector("#ra-aho-next-btn").addEventListener("click", () => {
    if (roundIdx + 1 >= deck.length) startAhorcadoGame();
    else { roundIdx += 1; renderRound(); }
  });
  ahorcadoScreen.querySelector("#ra-aho-restart").addEventListener("click", startAhorcadoGame);
  ahorcadoScreen.querySelector("#ra-ahorcado-back").addEventListener("click", () => {
    hideAllScreens();
    homeScreen.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  ahorcadoCard.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    startAhorcadoGame();
  });

  setTimeout(wireGlobalSwitchers, 280);
});