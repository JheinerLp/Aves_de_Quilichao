/* Lógica independiente de la página Reto Aviario. */
(() => {
  "use strict";

  const app = document.getElementById("ra-app");
  if (!app || typeof BIOAVES_DATA === "undefined") return;

  const birds = BIOAVES_DATA.filter((bird) => bird && bird.commonName && getImagePath(bird));
  const birdsWithSongs = birds.filter((bird) => getSongPaths(bird).length > 0);
  const screens = {
    home: app.querySelector("#ra-home-screen"),
    quiz: app.querySelector("#ra-quiz-screen"),
    puzzle: app.querySelector("#ra-puzzle-screen"),
  };
  const quizQuestionPanel = app.querySelector(".ra-question-panel");
  const answerGrid = app.querySelector("#ra-answer-grid");
  const quizFeedback = app.querySelector("#ra-quiz-feedback");
  const quizFinish = app.querySelector("#ra-quiz-finish");
  let quizDeck = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizMode = "clue";
  let activePuzzleBird = null;
  let puzzleSize = 3;
  let puzzleMoves = 0;
  let selectedTile = null;

  function getImagePath(bird) {
    return bird.image || bird.multimedia?.photos?.find((photo) => photo.src)?.src || null;
  }

  function mediaUrl(path) {
    if (!path) return "";
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    const prefix = window.location.pathname.endsWith(".html") ? "public/" : "/";
    return `${prefix}${path.split("/").map((part) => encodeURIComponent(part)).join("/")}`;
  }

  function getAudioPaths(bird) {
    const media = bird.multimedia || {};
    const localSoundFiles = {
      "piojito-pardo": "video/piojito pardo sonido .mp4",
      "suiriri-piquirrojo": "video/pico rojo sonido.mp4",
      "suiriri-cariblanco": "video/carablanca sonido.mp4",
      "polluela-sora": "video/polluela sora sonido .mp4",
    };
    const videos = [...(media.videos || []), ...(media.video?.src ? [media.video] : [])]
      .filter((item) => item.src);
    const local = (path) => path && !/^(https?:|data:|blob:)/i.test(path);
    const localSample = local(media.audioSample) ? [media.audioSample] : [];
    const localSongVideos = videos
      .filter((item) => local(item.src) && /canto|cantando|sonido|song/i.test(`${item.src} ${item.label || ""}`))
      .map((item) => item.src);
    const mappedLocalSound = localSoundFiles[bird.id] ? [localSoundFiles[bird.id]] : [];
    const remoteSample = media.audioSample && !local(media.audioSample) ? [media.audioSample] : [];
    const otherVideos = videos.map((item) => item.src);
    return [...new Set([...localSample, ...localSongVideos, ...mappedLocalSound, ...remoteSample, ...otherVideos])];
  }

  function getSongPaths(bird) {
    const media = bird.multimedia || {};
    const videos = [...(media.videos || []), ...(media.video?.src ? [media.video] : [])]
      .filter((item) => item.src && /canto|cantando|sonido|song/i.test(`${item.src} ${item.label || ""}`))
      .map((item) => item.src);
    return [...new Set([media.audioSample, ...videos].filter(Boolean))];
  }

  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([key, screen]) => { screen.hidden = key !== name; });
    stopAudio();
  }

  function returnToGames() {
    showScreen("home");
    const gameGrid = app.querySelector(".ra-game-grid");
    requestAnimationFrame(() => {
      const header = document.querySelector("#main-navbar") || app.querySelector(".ra-topbar");
      const offset = (header ? header.getBoundingClientRect().height : 0) + 16;
      const top = gameGrid.getBoundingClientRect().top + window.scrollY - offset;
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      window.scrollTo({ top: Math.max(0, top), behavior });
    });
  }

  function isGameState(state) {
    return state && ["puzzle", "quiz", "song"].includes(state.raGame);
  }

  function startGame(game) {
    if (game === "quiz") startQuiz();
    else if (game === "song") startQuiz("song");
    else if (game === "puzzle") startPuzzle();
  }

  function openGame(game) {
    const currentState = window.history.state;
    const nextState = currentState && typeof currentState === "object" ? { ...currentState } : {};
    nextState.raGame = game;
    window.history.pushState(nextState, "", window.location.href);
    startGame(game);
  }

  function backToGames() {
    if (isGameState(window.history.state)) {
      window.history.back();
      return;
    }
    returnToGames();
  }

  function stopAudio() {
    app.querySelectorAll("audio").forEach((audio) => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    });
  }

  function setAudioSources(audio, fallback, sources, emptyMessage, failedMessage) {
    audio.pause();
    audio.onerror = null;
    audio.removeAttribute("src");
    audio.load();
    fallback.hidden = true;
    if (!sources.length) {
      audio.hidden = true;
      fallback.hidden = false;
      fallback.textContent = emptyMessage;
      return;
    }

    let sourceIndex = 0;
    const tryNextSource = () => {
      if (sourceIndex >= sources.length) {
        audio.onerror = null;
        audio.hidden = true;
        fallback.hidden = false;
        fallback.textContent = failedMessage;
        return;
      }
      const source = sources[sourceIndex++];
      audio.hidden = false;
      fallback.hidden = true;
      audio.onerror = tryNextSource;
      audio.src = mediaUrl(source);
      audio.load();
    };
    tryNextSource();
  }

  function setAudio(audioId, fallbackId, bird) {
    setAudioSources(
      app.querySelector(`#${audioId}`),
      app.querySelector(`#${fallbackId}`),
      getAudioPaths(bird),
      "El canto de esta especie no está cargado en el catálogo.",
      "No se pudo cargar el canto. Revisa la conexión e inténtalo de nuevo."
    );
  }

  function setQuestionSong(bird) {
    setAudioSources(
      app.querySelector("#ra-question-audio"),
      app.querySelector("#ra-question-audio-message"),
      getSongPaths(bird),
      "Esta especie no tiene un canto registrado.",
      "No se pudo cargar el canto. Puedes continuar con las opciones."
    );
  }

  function setReveal({ bird, photoId, nameId, scientificId, audioId, fallbackId }) {
    const photo = app.querySelector(`#${photoId}`);
    const imagePath = getImagePath(bird);
    photo.src = mediaUrl(imagePath);
    photo.alt = bird.commonName;
    photo.hidden = false;
    photo.onerror = () => { photo.hidden = true; };
    app.querySelector(`#${nameId}`).textContent = bird.commonName;
    app.querySelector(`#${scientificId}`).textContent = bird.scientificName || "";
    setAudio(audioId, fallbackId, bird);
  }

  function clueFor(bird) {
    const text = bird.physicalCharacteristics || bird.description || bird.habitatLabel || "Ave registrada en el catálogo BioAves.";
    const name = bird.commonName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return text.replace(new RegExp(name, "gi"), "esta ave").trim();
  }

  function startQuiz(mode = "clue") {
    quizMode = mode;
    const questionBirds = mode === "song" ? birdsWithSongs : birds;
    const isSongQuiz = mode === "song";
    app.querySelector("#ra-quiz-mode").textContent = isSongQuiz ? "Adivina por el Canto" : "Acierta el Nombre del Ave";
    app.querySelector("#ra-quiz-title").textContent = isSongQuiz ? "¿De quién es este canto?" : "¿Quién soy?";
    if (questionBirds.length < 4) {
      app.querySelector("#ra-clue").hidden = false;
      app.querySelector("#ra-song-player").hidden = true;
      app.querySelector("#ra-clue").textContent = isSongQuiz
        ? "Se necesitan al menos cuatro cantos disponibles para iniciar este reto."
        : "Se necesitan al menos cuatro aves en el catálogo para iniciar el reto.";
      answerGrid.hidden = true;
      answerGrid.replaceChildren();
      quizFeedback.hidden = true;
      quizFinish.hidden = true;
      quizQuestionPanel.hidden = false;
      showScreen("quiz");
      return;
    }
    quizDeck = shuffled(questionBirds).slice(0, Math.min(10, questionBirds.length));
    quizIndex = 0;
    quizScore = 0;
    quizFinish.hidden = true;
    quizQuestionPanel.hidden = false;
    app.querySelector("#ra-quiz-score").textContent = "0";
    showScreen("quiz");
    renderQuestion();
  }

  function renderQuestion() {
    stopAudio();
    const bird = quizDeck[quizIndex];
    if (!bird) return finishQuiz();
    quizFeedback.hidden = true;
    answerGrid.hidden = false;
    answerGrid.replaceChildren();
    const percent = Math.round((quizIndex / quizDeck.length) * 100);
    app.querySelector("#ra-question-count").textContent = `Pregunta ${quizIndex + 1} de ${quizDeck.length}`;
    app.querySelector("#ra-progress-text").textContent = `${percent}%`;
    app.querySelector(".ra-progress-track").setAttribute("aria-valuenow", String(percent));
    app.querySelector("#ra-progress-bar").style.width = `${percent}%`;
    const isSongQuiz = quizMode === "song";
    app.querySelector("#ra-question-instruction").textContent = isSongQuiz ? "ESCUCHA EL CANTO" : "LEE LA PISTA";
    app.querySelector("#ra-clue").hidden = isSongQuiz;
    app.querySelector("#ra-song-player").hidden = !isSongQuiz;
    if (isSongQuiz) {
      setQuestionSong(bird);
    } else {
      app.querySelector("#ra-clue").textContent = clueFor(bird);
    }

    const alternatives = shuffled(birds.filter((item) => item.id !== bird.id)).slice(0, 3);
    const options = shuffled([...alternatives, bird]);
    options.forEach((option) => {
      const button = document.createElement("button");
      button.className = "ra-answer-option";
      button.type = "button";
      button.textContent = option.commonName;
      button.addEventListener("click", () => chooseAnswer(button, option, bird));
      answerGrid.append(button);
    });
  }

  function buildQuizBirdComment(bird, isCorrect, chosenBird, mode = "clue") {
    const habitat = bird.habitatLabel || "los bosques, humedales y zonas verdes de Santander de Quilichao";
    const trait = bird.physicalCharacteristics || bird.description || "Soy una especie clave para la biodiversidad local.";
    const isSong = mode === "song";

    if (isCorrect) {
      return isSong
        ? `¡Excelente oído! Reconociste mi canto. Soy ${bird.commonName} y habito en ${habitat}. ${trait} Gracias por escucharme y ayudar a conservar silenciosos y sanos los bosques donde canto en Quilichao.`
        : `¡Excelente! Me reconociste muy bien. Soy ${bird.commonName} y habito en ${habitat}. ${trait} Gracias por aprender sobre mí y ayudar a cuidar mi hogar en Quilichao.`;
    }

    return isSong
      ? `Casi lo logras (elegiste el canto de ${chosenBird.commonName}), pero ese canto es mío: soy ${bird.commonName}. Vivo en ${habitat}. ${trait} ¡Vuelve a escuchar mi melodía para reconocerme y protege los árboles y fuentes de agua donde habito!`
      : `Casi lo logras (elegiste ${chosenBird.commonName}), pero en realidad soy ${bird.commonName}. Vivo en ${habitat}. ${trait} ¡Obsérvame bien para la próxima y protege los árboles y fuentes de agua donde vivo!`;
  }

  function chooseAnswer(button, choice, correctBird) {
    if (!answerGrid || answerGrid.hidden) return;
    const correct = choice.id === correctBird.id;
    if (correct) { quizScore += 1; launchPinataConfetti(); }
    app.querySelector("#ra-question-audio").pause();
    app.querySelector("#ra-song-player").hidden = true;
    app.querySelector("#ra-quiz-score").textContent = String(quizScore);
    [...answerGrid.children].forEach((option) => {
      option.disabled = true;
      if (option.textContent === correctBird.commonName) option.classList.add("ra-correct");
    });
    if (!correct) button.classList.add("ra-incorrect");

    const feedbackLabel = app.querySelector("#ra-feedback-label");
    feedbackLabel.textContent = correct
      ? `✅ ¡ACERTASTE! Es ${correctBird.commonName}`
      : `La respuesta correcta era ${correctBird.commonName}`;
    feedbackLabel.style.color = correct ? "#15803d" : "#b91c1c";

    setReveal({
      bird: correctBird,
      photoId: "ra-quiz-photo",
      nameId: "ra-quiz-bird-name",
      scientificId: "ra-quiz-bird-scientific",
      audioId: "ra-quiz-audio",
      fallbackId: "ra-quiz-no-audio"
    });

    // Asegurar que la foto del ave siempre sea visible y destacada
    const quizPhoto = app.querySelector("#ra-quiz-photo");
    if (quizPhoto) {
      quizPhoto.hidden = false;
      quizPhoto.style.display = "block";
    }

    // Mostrar comentario educativo/ambiental tanto en Acierta el Nombre como en Adivina por el Canto
    let commentBox = quizFeedback.querySelector("#ra-quiz-bird-comment");
    if (!commentBox) {
      commentBox = document.createElement("div");
      commentBox.id = "ra-quiz-bird-comment";
      const nextBtn = quizFeedback.querySelector("#ra-next-question");
      if (nextBtn && nextBtn.parentElement) {
        nextBtn.parentElement.insertBefore(commentBox, nextBtn);
      } else {
        quizFeedback.appendChild(commentBox);
      }
    }

    commentBox.hidden = false;
    commentBox.style.cssText = correct
      ? "margin: 14px 0; padding: 14px 16px; border-radius: 14px; background: #f0fdf4; border: 2px solid #16a34a; border-left: 6px solid #16a34a; color: #14532d; text-align: left; font-size: 0.94rem; line-height: 1.5;"
      : "margin: 14px 0; padding: 14px 16px; border-radius: 14px; background: #fef2f2; border: 2px solid #dc2626; border-left: 6px solid #eab308; color: #7f1d1d; text-align: left; font-size: 0.94rem; line-height: 1.5;";
    commentBox.innerHTML = `
      <strong style="display:block; margin-bottom:4px; font-size:0.98rem;">
        ${correct ? "🎉 ¡Acertaste! Mensaje de " + correctBird.commonName + ":" : "🐦 Mensaje de " + correctBird.commonName + ":"}
      </strong>
      <span>“${buildQuizBirdComment(correctBird, correct, choice, quizMode)}”</span>
    `;

    answerGrid.hidden = true;
    quizFeedback.hidden = false;
  }

  function finishQuiz() {
    quizQuestionPanel.hidden = true;
    quizFinish.hidden = false;
    const total = quizDeck.length;
    quizFinish.replaceChildren();
    const heading = document.createElement("h2");
    heading.textContent = "¡Reto terminado!";
    const result = document.createElement("p");
    result.textContent = `Acertaste ${quizScore} de ${total} aves.`;
    const replay = document.createElement("button");
    replay.className = "ra-primary-button";
    replay.type = "button";
    replay.textContent = "Jugar otra vez";
    replay.addEventListener("click", () => startQuiz(quizMode));
    quizFinish.append(heading, result, replay);
    const percent = 100;
    app.querySelector("#ra-progress-text").textContent = `${percent}%`;
    app.querySelector(".ra-progress-track").setAttribute("aria-valuenow", String(percent));
    app.querySelector("#ra-progress-bar").style.width = `${percent}%`;
  }

  function startPuzzle() {
    showScreen("puzzle");
    app.querySelector("#ra-puzzle-reveal").hidden = true;
    app.querySelector("#ra-puzzle-hint-text").hidden = true;
    activePuzzleBird = shuffled(birds)[0];
    puzzleSize = Number(app.querySelector("#ra-difficulty").value) || 3;
    makePuzzle();
  }

  function makePuzzle() {
    document.getElementById("ra-puzzle-complete-box")?.remove();
    const board = app.querySelector("#ra-puzzle-board");
    board.replaceChildren();
    board.style.gridTemplateColumns = `repeat(${puzzleSize}, minmax(0, 1fr))`;
    board.setAttribute("aria-label", `Rompecabezas de ${puzzleSize} por ${puzzleSize} piezas`);
    const total = puzzleSize * puzzleSize;
    let pieces = shuffled(Array.from({ length: total }, (_, index) => index));
    if (pieces.every((piece, index) => piece === index)) pieces = [pieces[1], pieces[0], ...pieces.slice(2)];
    puzzleMoves = 0;
    selectedTile = null;
    app.querySelector("#ra-puzzle-moves").textContent = "0";
    app.querySelector("#ra-puzzle-status").textContent = "Selecciona dos piezas para intercambiarlas.";
    app.querySelector("#ra-puzzle-bird-label").textContent = `Ave misteriosa · nivel ${puzzleSize} × ${puzzleSize}`;
    app.querySelector("#ra-puzzle-hint-text").textContent = clueFor(activePuzzleBird);

    pieces.forEach((piece, index) => {
      const tile = document.createElement("button");
      tile.className = "ra-puzzle-tile";
      tile.type = "button";
      tile.dataset.index = String(index);
      tile.dataset.piece = String(piece);
      tile.setAttribute("aria-label", `Pieza ${index + 1}`);
      tile.style.backgroundImage = `url("${mediaUrl(getImagePath(activePuzzleBird))}")`;
      tile.style.backgroundSize = `${puzzleSize * 100}% ${puzzleSize * 100}%`;
      setPiecePosition(tile, piece);
      tile.addEventListener("click", () => selectPuzzleTile(tile));
      board.append(tile);
    });
  }

  function setPiecePosition(tile, piece) {
    const column = piece % puzzleSize;
    const row = Math.floor(piece / puzzleSize);
    const x = puzzleSize === 1 ? 0 : (column / (puzzleSize - 1)) * 100;
    const y = puzzleSize === 1 ? 0 : (row / (puzzleSize - 1)) * 100;
    tile.style.backgroundPosition = `${x}% ${y}%`;
  }

  function selectPuzzleTile(tile) {
    if (app.querySelector("#ra-puzzle-reveal").hidden === false) return;
    if (!selectedTile) {
      selectedTile = tile;
      tile.classList.add("is-selected");
      return;
    }
    if (selectedTile === tile) {
      selectedTile.classList.remove("is-selected");
      selectedTile = null;
      return;
    }
    const firstPiece = selectedTile.dataset.piece;
    selectedTile.dataset.piece = tile.dataset.piece;
    tile.dataset.piece = firstPiece;
    setPiecePosition(selectedTile, Number(selectedTile.dataset.piece));
    setPiecePosition(tile, Number(tile.dataset.piece));
    selectedTile.classList.remove("is-selected");
    selectedTile = null;
    puzzleMoves += 1;
    app.querySelector("#ra-puzzle-moves").textContent = String(puzzleMoves);
    checkPuzzleSolved();
  }

  function launchPinataConfetti() {
    const existing = document.getElementById("ra-confetti-canvas");
    if (existing) existing.remove();

    const canvas = document.createElement("canvas");
    canvas.id = "ra-confetti-canvas";
    canvas.style.cssText = "position:fixed; inset:0; width:100vw; height:100vh; pointer-events:none; z-index:9999;";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);

    const colors = ["#16a34a", "#eab308", "#22c55e", "#facc15", "#f97316", "#38bdf8", "#ec4899"];
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight * 0.38;
    const particles = [];

    for (let i = 0; i < 115; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 11;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        size: 6 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 14,
        gravity: 0.28 + Math.random() * 0.12,
        drag: 0.985,
        alpha: 1,
        shape: Math.random() > 0.35 ? "rect" : "circle"
      });
    }

    let frame = 0;
    function animate() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;

      particles.forEach((p) => {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        if (frame > 55) p.alpha -= 0.02;

        if (p.alpha > 0 && p.y < window.innerHeight + 30) {
          alive += 1;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          if (p.shape === "rect") {
            ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      });

      frame += 1;
      if (alive > 0 && frame < 140) {
        requestAnimationFrame(animate);
      } else {
        canvas.remove();
      }
    }

    requestAnimationFrame(animate);
  }

  function buildBirdEcoMessage(bird) {
    const habitat = bird.habitatLabel || "los bosques, humedales y zonas verdes de Santander de Quilichao";
    const diet = bird.diet ? ` Me alimento principalmente de ${bird.diet.toLowerCase()}, ayudando al equilibrio del ecosistema.` : " Cumplo un papel vital manteniendo el equilibrio natural de mi entorno.";
    return `¡Hola! Soy ${bird.commonName}. Gracias por armar mi rompecabezas. Vivo en ${habitat}.${diet} Cuida los árboles nativos, evita contaminar las fuentes de agua y respeta mi hogar para que sigas escuchando mi canto en Quilichao.`;
  }

  function checkPuzzleSolved() {
    const tiles = [...app.querySelectorAll(".ra-puzzle-tile")];
    const solved = tiles.every((tile, index) => Number(tile.dataset.piece) === index);
    if (!solved) return;
    launchPinataConfetti();

    app.querySelector("#ra-puzzle-status").textContent = `¡Rompecabezas terminado en ${puzzleMoves} movimientos!`;
    app.querySelector("#ra-puzzle-bird-label").textContent = `¡Completado! ${activePuzzleBird.commonName}`;

    const reveal = app.querySelector("#ra-puzzle-reveal");
    setReveal({
      bird: activePuzzleBird,
      photoId: "ra-puzzle-photo",
      nameId: "ra-puzzle-bird-name",
      scientificId: "ra-puzzle-bird-scientific",
      audioId: "ra-puzzle-audio",
      fallbackId: "ra-puzzle-no-audio"
    });

    // Ubicar la tarjeta blanca del rompecabezas como ancla relativa (sin overflow:hidden)
    const board = app.querySelector("#ra-puzzle-board");
    const mainCard = board.parentElement;
    mainCard.style.position = "relative";
    mainCard.style.overflow = "visible";

    let style = document.getElementById("ra-puzzle-side-style");
    if (!style) {
      style = document.createElement("style");
      style.id = "ra-puzzle-side-style";
      document.head.appendChild(style);
    }
    style.textContent = `
      #ra-puzzle-complete-box {
        margin: 18px auto 0 auto;
        max-width: 480px;
        padding: 18px;
        border-radius: 22px;
        background: #ffffff;
        border: 2px solid #16a34a;
        box-shadow: 0 12px 28px rgba(20, 83, 45, 0.12);
        color: #14532d;
        text-align: left;
        z-index: 30;
        box-sizing: border-box;
      }
      @media (min-width: 1150px) {
        #ra-puzzle-complete-box {
          position: absolute;
          top: 0;
          right: calc(100% + 24px);
          width: 280px;
          margin: 0;
        }
      }
    `;

    const oldBox = document.getElementById("ra-puzzle-complete-box");
    if (oldBox) oldBox.remove();

    const finishBox = document.createElement("div");
    finishBox.id = "ra-puzzle-complete-box";

    finishBox.innerHTML = `
      <div style="display:inline-flex; align-items:center; gap:6px; background:#16a34a; color:#ffffff; font-weight:700; font-size:0.75rem; padding:4px 10px; border-radius:999px; margin-bottom:10px;">
        <span>🎉 ¡JUEGO TERMINADO!</span>
      </div>
      <h3 style="margin:0 0 4px 0; font-size:1.15rem; font-weight:800; color:#14532d;">
        ${activePuzzleBird.commonName}
      </h3>
      <p style="margin:0 0 12px 0; font-size:0.82rem; color:#4b5563;">
        Completado en <strong>${puzzleMoves} movimientos</strong>
      </p>
      <div style="background:#f0fdf4; border-left:4px solid #eab308; padding:12px; border-radius:10px; font-size:0.88rem; line-height:1.45; color:#1f2937; margin-bottom:14px;">
        <strong style="display:block; color:#15803d; margin-bottom:4px;">🐦 Mensaje del ave:</strong>
        “${buildBirdEcoMessage(activePuzzleBird)}”
      </div>
      <button type="button" id="ra-puzzle-play-again" class="ra-primary-button" style="width:100%; justify-content:center; cursor:pointer;">
        Jugar otro rompecabezas
      </button>
    `;

    mainCard.appendChild(finishBox);
    finishBox.querySelector("#ra-puzzle-play-again").addEventListener("click", startPuzzle);
    reveal.hidden = false;
  }

  app.querySelectorAll("[data-open-game]").forEach((button) => {
    button.addEventListener("click", () => openGame(button.dataset.openGame));
  });
  app.querySelectorAll("[data-back-to-games]").forEach((button) => button.addEventListener("click", backToGames));
  window.addEventListener("popstate", (event) => {
    if (isGameState(event.state)) startGame(event.state.raGame);
    else returnToGames();
  });
  app.querySelector("#ra-next-question").addEventListener("click", () => {
    quizIndex += 1;
    renderQuestion();
  });
  app.querySelector("#ra-difficulty").addEventListener("change", () => {
    puzzleSize = Number(app.querySelector("#ra-difficulty").value) || 3;
    app.querySelector("#ra-puzzle-reveal").hidden = true;
    makePuzzle();
  });
  app.querySelector("#ra-new-puzzle").addEventListener("click", startPuzzle);
  app.querySelector("#ra-puzzle-hint").addEventListener("click", () => {
    app.querySelector("#ra-puzzle-hint-text").hidden = false;
    app.querySelector("#ra-puzzle-status").textContent = "Pista disponible junto al tablero.";
  });

  if (isGameState(window.history.state)) startGame(window.history.state.raGame);
})();
