document.addEventListener("DOMContentLoaded", () => {
  const homeScreen = document.querySelector("#ra-home-screen");
  if (!homeScreen) return;

  if (!document.getElementById("ra-fit-styles")) {
    const style = document.createElement("style");
    style.id = "ra-fit-styles";
    style.textContent = `
      @media (min-width: 900px) {
        html.ra-in-game-mode {
          zoom: var(--ra-game-zoom, 0.74);
        }
      }

      /* Quitar cualquier position: sticky o fixed del encabezado "ROMPE CABEZA / Arma el ave" y del tablero para que NO baje al hacer scroll */
      #ra-puzzle-screen header,
      #ra-puzzle-screen div,
      #ra-puzzle-screen section,
      #ra-puzzle-screen [class*="header"],
      #ra-puzzle-screen [class*="sticky"],
      #ra-puzzle-screen [class*="top"] {
        position: static !important;
        top: auto !important;
        animation: none !important;
        transition: none !important;
        transform: none !important;
      }

      /* Mantener fijo el ancho de la columna derecha para que el tablero izquierdo nunca se mueva */
      #ra-puzzle-screen .ra-puzzle-layout,
      #ra-puzzle-screen [class*="layout"] {
        display: grid !important;
        grid-template-columns: minmax(0, 1fr) 320px !important;
        gap: 20px !important;
        align-items: start !important;
      }

      @media (max-width: 860px) {
        #ra-puzzle-screen .ra-puzzle-layout,
        #ra-puzzle-screen [class*="layout"] {
          grid-template-columns: 1fr !important;
        }
      }

      html.ra-in-game-mode #ra-puzzle-screen .ra-win-card-docked {
        position: static !important;
        inset: auto !important;
        transform: none !important;
        margin: 0 0 14px 0 !important;
        width: 100% !important;
        max-width: 100% !important;
        box-sizing: border-box !important;
      }

      html.ra-in-game-mode #ra-puzzle-screen canvas,
      html.ra-in-game-mode #ra-puzzle-screen [class*="board"],
      html.ra-in-game-mode #ra-puzzle-screen [class*="grid"] {
        max-width: 420px;
        margin-left: auto !important;
        margin-right: auto !important;
      }

      .ra-zoom-toggle-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid #bbf7d0;
        background: #fefce8;
        color: #854d0e;
        font-size: 0.78rem;
        font-weight: 800;
        cursor: pointer;
      }
      .ra-zoom-toggle-pill:hover {
        background: #fef08a;
      }
    `;
    document.head.appendChild(style);
  }

  const GAME_SCREEN_IDS = [
    "#ra-puzzle-screen",
    "#ra-quiz-screen",
    "#ra-memory-screen",
    "#ra-siluetas-screen",
    "#ra-vf-screen",
    "#ra-intruso-screen",
    "#ra-zoom-screen",
    "#ra-ahorcado-screen",
    "#ra-ficha-screen"
  ];

  let compactMode = true;
  let isProcessing = false;
  document.documentElement.style.setProperty("--ra-game-zoom", "0.74");

  function unstickPuzzleHeaders() {
    const puzzle = document.querySelector("#ra-puzzle-screen");
    if (!puzzle) return;
    puzzle.querySelectorAll("*").forEach((el) => {
      const pos = window.getComputedStyle(el).position;
      if (pos === "sticky" || pos === "fixed") {
        el.style.setProperty("position", "static", "important");
        el.style.setProperty("top", "auto", "important");
      }
    });
  }

  function dockPuzzleMessageCard() {
    const puzzle = document.querySelector("#ra-puzzle-screen");
    if (!puzzle || puzzle.hidden) return;

    unstickPuzzleHeaders();

    const candidates = [...puzzle.querySelectorAll("div, aside, section")];
    const winCard = candidates.find(
      (el) =>
        el.textContent &&
        /JUEGO\s+TERMINADO|Mensaje\s+del\s+ave/i.test(el.textContent) &&
        el.offsetWidth > 180 &&
        el.offsetWidth < 460
    );

    if (!winCard || winCard.dataset.raDocked === "true") return;

    const guideCard = candidates.find(
      (el) =>
        el.textContent &&
        /Cómo\s+se\s+juega/i.test(el.textContent) &&
        el.offsetWidth > 180 &&
        el.offsetWidth < 460
    );

    const savedScrollY = window.scrollY;

    winCard.dataset.raDocked = "true";
    winCard.classList.add("ra-win-card-docked");
    winCard.style.position = "static";
    winCard.style.left = "auto";
    winCard.style.top = "auto";
    winCard.style.transform = "none";
    winCard.style.margin = "0 0 14px 0";
    winCard.style.width = "100%";
    winCard.style.maxWidth = "100%";

    if (guideCard && guideCard.parentElement && winCard.parentElement !== guideCard.parentElement) {
      guideCard.parentElement.insertBefore(winCard, guideCard);
    }

    window.scrollTo(window.scrollX, savedScrollY);
  }

  function injectZoomToggleButtons() {
    document.querySelectorAll(".ra-game-switcher").forEach((switcher) => {
      if (switcher.querySelector(".ra-zoom-toggle-pill")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ra-zoom-toggle-pill";
      btn.textContent = compactMode ? "🔍 Vista: Compacta" : "🔍 Vista: 100%";

      btn.addEventListener("click", () => {
        compactMode = !compactMode;
        document.documentElement.style.setProperty("--ra-game-zoom", compactMode ? "0.74" : "1");
        document.querySelectorAll(".ra-zoom-toggle-pill").forEach((b) => {
          b.textContent = compactMode ? "🔍 Vista: Compacta" : "🔍 Vista: 100%";
        });
      });

      switcher.appendChild(btn);
    });
  }

  function syncGameViewportState() {
    if (isProcessing) return;
    isProcessing = true;
    try {
      const anyGameOpen = GAME_SCREEN_IDS.some((id) => {
        const el = document.querySelector(id);
        return el && !el.hidden && el.style.display !== "none";
      });

      const isInGame = anyGameOpen && (homeScreen.hidden || homeScreen.style.display === "none");
      document.documentElement.classList.toggle("ra-in-game-mode", isInGame);
      injectZoomToggleButtons();
      if (isInGame) dockPuzzleMessageCard();
    } finally {
      isProcessing = false;
    }
  }

  const screenObserver = new MutationObserver(() => {
    syncGameViewportState();
  });

  [homeScreen, ...GAME_SCREEN_IDS.map((id) => document.querySelector(id)).filter(Boolean)].forEach((screenEl) => {
    screenObserver.observe(screenEl, { attributes: true, attributeFilter: ["hidden"] });
  });

  const puzzleEl = document.querySelector("#ra-puzzle-screen");
  if (puzzleEl) {
    const puzzleObserver = new MutationObserver(() => {
      if (!isProcessing) {
        isProcessing = true;
        try {
          dockPuzzleMessageCard();
        } finally {
          isProcessing = false;
        }
      }
    });
    puzzleObserver.observe(puzzleEl, { childList: true, subtree: true });
  }

  syncGameViewportState();
  setTimeout(syncGameViewportState, 300);
});