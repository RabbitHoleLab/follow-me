"use strict";

/*
 * RABBITHOLELAB — LOST & FOUND
 * ROOM 12 — DO NOT TOUCH
 *
 * v3 : la case ne change plus de taille, le bouton ne tourne plus (il réagit par la lumière et
 *      un tremblement intérieur), et tout est soigné pour le mobile.
 * Installation : js/room12.js + AJOUTER 12 à la liste interactiveRooms de map.js (sans la remplacer).
 */

window.roomInteractions = window.roomInteractions || {};

window.roomInteractions[12] = {
  mount(container) {
    let active = true;
    let touches = 0;
    let busy = false;
    const MAX = 4;
    const STEP_MS = 650;            // pause entre les paragraphes d'un message

    const timers = new Set();
    const later = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
      return id;
    };
    const clearTimers = () => { timers.forEach(id => clearTimeout(id)); timers.clear(); };

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // --------------------------------------------
    // TEXTES (inchangés)
    // --------------------------------------------

    const MESSAGES = [
      "OBJECT STATUS: STABLE.\n\n" +
      "DO NOT TOUCH THE ARTIFACT.\n\n" +
      "THIS IS NOT A SUGGESTION.",

      "WARNING.\n\n" +
      "UNAUTHORIZED PHYSICAL CONTACT DETECTED.\n\n" +
      "PLEASE REFRAIN FROM BEING CURIOUS.",

      "CRITICAL VIOLATION.\n\n" +
      "YOU HAVE COMPROMISED AN EXPERIMENT " +
      "THAT HAS BEEN RUNNING FOR 847 YEARS.\n\n" +
      "YOUR APOLOGY HAS BEEN AUTOMATICALLY REJECTED.",

      "EMERGENCY PROTOCOL ACTIVATED.\n\n" +
      "EVACUATING NONESSENTIAL PERSONNEL.\n\n" +
      "ALL PERSONNEL HAVE BEEN CLASSIFIED " +
      "AS NONESSENTIAL.",

      "FINAL REPORT.\n\n" +
      "THE ARTIFACT WAS NOT CONNECTED TO ANYTHING.\n\n" +
      "OBJECT STATUS: UNCHANGED.\n" +
      "SECURITY RESPONSE: EXCESSIVE.\n\n" +
      "THANK YOU FOR PARTICIPATING IN " +
      "AN EXPERIMENT THAT DID NOT EXIST."
    ];

    // Couleur de l'objet à chaque contact : l'alerte monte... puis tout redevient calme (c'était un leurre).
    const LEVELS = [
      { accent: "#c6a85c", core: "#d5b86c", mid: "#705522", glow: "#c9a04b55", amp: 0, alarm: "transparent" },
      { accent: "#d99a48", core: "#e0a552", mid: "#7a4f1c", glow: "#e0903f66", amp: 2, alarm: "transparent" },
      { accent: "#e07a42", core: "#e8814a", mid: "#7f3517", glow: "#e86a3a77", amp: 3, alarm: "#e8643a" },
      { accent: "#e0503f", core: "#ea5a47", mid: "#7a1d14", glow: "#e8483a88", amp: 4, alarm: "#e8483a" },
      { accent: "#8a8a78", core: "#a5a590", mid: "#4a4a3c", glow: "#00000000", amp: 0, alarm: "transparent" }
    ];

    // --------------------------------------------
    // INTERFACE
    // --------------------------------------------

    function el(tag, css, text) {
      const e = document.createElement(tag);
      if (css) e.style.cssText = css;
      if (text) e.textContent = text;
      return e;
    }

    const fx = el("style");
    fx.textContent = `
      @keyframes r12-breathe { 0%,100% { filter: brightness(1); } 50% { filter: brightness(1.14); } }
      @keyframes r12-alarm   { 0%,100% { opacity: 0; } 50% { opacity: .38; } }
      @keyframes r12-tremble {
        0%,100% { transform: translate(0,0); }
        15% { transform: translate(calc(var(--r12-amp) * -1px), calc(var(--r12-amp) * .5px)); }
        35% { transform: translate(calc(var(--r12-amp) *  1px), calc(var(--r12-amp) * -.6px)); }
        55% { transform: translate(calc(var(--r12-amp) * -.7px), calc(var(--r12-amp) * .4px)); }
        75% { transform: translate(calc(var(--r12-amp) * .5px), 0); }
      }
      .r12-stage { display: grid; place-items: center; width: 100%; height: 100%; perspective: 420px; }
      .r12-cube { position: relative; width: 64px; height: 64px; transform-style: preserve-3d; transform: rotateX(-24deg) rotateY(34deg); }
      .r12-face { position: absolute; inset: 0; box-sizing: border-box; border: 2px solid #80623d; border-radius: 3px; background: repeating-linear-gradient(135deg,#ffffff08 0 1px,transparent 1px 5px), linear-gradient(145deg,#8c7046,#30271d 55%,#655033); box-shadow: inset 0 0 8px #000b, inset 0 0 2px #e2bd78; display: grid; place-items: center; }
      .r12-face::before { content: ""; width: 72%; height: 72%; border: 1px solid var(--r12-accent); background: repeating-linear-gradient(90deg,transparent 0 7px,var(--r12-accent) 7px 8px,transparent 8px 13px); box-shadow: 0 0 7px var(--r12-glow), inset 0 0 8px var(--r12-glow); clip-path: polygon(0 0,100% 0,100% 100%,0 100%,0 0,12% 12%,12% 88%,88% 88%,88% 12%,12% 12%); }
      .r12-face::after { content: ""; position: absolute; width: 23px; height: 23px; border: 2px double var(--r12-accent); transform: rotate(45deg); box-shadow: 0 0 9px var(--r12-glow); }
      .r12-artifact.calm .r12-face::before, .r12-artifact.calm .r12-face::after { opacity: .25; box-shadow: none; }
      .r12-box::after { content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: 8px;
        box-shadow: inset 0 0 44px var(--r12-alarm); opacity: 0; }
      .r12-box.alarm::after { animation: r12-alarm 1.3s ease-in-out infinite; }
      .r12-artifact { animation: r12-breathe 3.6s ease-in-out infinite; }
      .r12-artifact.calm { animation: none; }
      .r12-artifact:hover:not(.calm) { filter: brightness(1.16); }
      .r12-artifact:active:not(.calm) { transform: scale(.97); }
      .r12-artifact:focus-visible, .r12-reset:focus-visible { outline: 2px solid #fff0ad; outline-offset: 4px; }
      .r12-sym.hit { animation: r12-tremble .4s linear 1; }
      .r12-msg p { margin: 0 0 .75em; }
      .r12-msg p:last-child { margin-bottom: 0; }
      .r12-reset { visibility: hidden; }
      .r12-reset.on { visibility: visible; }
      @media (prefers-reduced-motion: reduce) {
        .r12-artifact, .r12-sym.hit { animation: none !important; }
        .r12-box.alarm::after { animation: none; opacity: .3; }
      }
    `;

    const terminal = el("section", `
      position: relative;
      overflow: hidden;
      background: #10120d;
      border: 1px solid var(--r12-accent);
      border-radius: 8px;
      padding: 20px 14px;
      color: #eee3bd;
      font-family: monospace;
      text-align: center;
      transition: border-color .4s;
    `);
    terminal.className = "r12-box";

    const heading = el("div", `color: #d5bb70; font-size: 11px; letter-spacing: 1px; margin-bottom: 16px;`,
      "ARTIFACT CONTAINMENT // UNIT 12");

    // L'objet ne tourne plus et ne change jamais de taille : seul son intérieur frémit.
    const artifact = el("button", `
      display: block;
      width: min(150px, 42vw);
      min-width: 100px;
      aspect-ratio: 1;
      margin: 0 auto 10px;
      padding: 0;
      border: 0;
      border-radius: 18px;
      background: radial-gradient(ellipse, var(--r12-glow), transparent 70%);
      color: #fff0ad;
      cursor: pointer;
      box-shadow: none;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      transition: box-shadow .4s, border-color .4s;
    `);
    artifact.type = "button";
    artifact.className = "r12-artifact";
    artifact.setAttribute("aria-label", "Touch the artifact");

    const symbol = el("span", "pointer-events: none;");
    symbol.className = "r12-stage r12-sym";
    symbol.setAttribute("aria-hidden", "true");
    const cube = el("span");
    cube.className = "r12-cube";
    ["rotateY(0deg)", "rotateY(90deg)", "rotateY(180deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(-90deg)"].forEach(rotation => {
      const face = el("span", `transform: ${rotation} translateZ(32px);`);
      face.className = "r12-face";
      cube.appendChild(face);
    });
    symbol.appendChild(cube);
    artifact.appendChild(symbol);

    const count = el("div", `font-size: 10px; letter-spacing: 1px; color: #a8955a; margin-bottom: 14px;`);

    // Zone de message à hauteur stable : toutes les phrases possibles sont superposées (invisibles)
    // dans la même cellule de grille, qui prend la hauteur de la plus longue, quelle que soit la largeur.
    const screenBox = el("div", `
      display: grid;
      padding: 16px 8px;
      border-top: 1px solid #67592f;
      white-space: pre-line;
      line-height: 1.8;
      font-size: 14px;
      overflow-wrap: anywhere;
    `);
    const sizer = el("div", `grid-area: 1 / 1; display: grid; visibility: hidden; pointer-events: none;`);
    sizer.setAttribute("aria-hidden", "true");
    const paragraphsOf = i => MESSAGES[i].split("\n\n");
    function fillMessage(box, paragraphs) {
      box.replaceChildren();
      paragraphs.forEach(t => { const p = document.createElement("p"); p.textContent = t; box.appendChild(p); });
    }
    MESSAGES.forEach((_, i) => {
      const slot = el("div", `grid-area: 1 / 1;`);
      slot.className = "r12-msg";
      fillMessage(slot, paragraphsOf(i));
      sizer.appendChild(slot);
    });
    const live = el("div", `grid-area: 1 / 1; align-self: center;`);
    live.className = "r12-msg";
    live.setAttribute("role", "status");
    live.setAttribute("aria-live", "polite");
    screenBox.append(sizer, live);

    // Le bouton garde toujours sa place (invisible avant la fin) : la case ne s'agrandit pas.
    const reset = el("button", `
      display: block;
      margin: 14px auto 0;
      min-height: 44px;
      padding: 10px 18px;
      border: 1px solid #8b7843;
      border-radius: 5px;
      background: #292516;
      color: #eee3bd;
      font-family: monospace;
      cursor: pointer;
      touch-action: manipulation;
    `, "RESET EXPERIMENT");
    reset.type = "button";
    reset.className = "r12-reset";

    terminal.append(fx, heading, artifact, count, screenBox, reset);
    container.appendChild(terminal);

    // --------------------------------------------
    // ÉTATS
    // --------------------------------------------

    function applyLevel() {
      const L = LEVELS[touches];
      terminal.style.setProperty("--r12-accent", L.accent);
      terminal.style.setProperty("--r12-core", L.core);
      terminal.style.setProperty("--r12-mid", L.mid);
      terminal.style.setProperty("--r12-glow", L.glow);
      terminal.style.setProperty("--r12-alarm", L.alarm);
      terminal.classList.toggle("alarm", touches === 2 || touches === 3);
      artifact.classList.toggle("calm", touches === MAX);
      artifact.setAttribute("aria-label", touches === MAX
        ? "The artifact. It is not connected to anything."
        : "Touch the artifact");
      count.textContent = "CONTACT EVENTS: " + touches;
    }

    function tremble() {
      if (reducedMotion) return;
      symbol.style.setProperty("--r12-amp", String(LEVELS[touches].amp));
      symbol.classList.remove("hit");
      void symbol.offsetWidth;                    // relance l'animation à chaque contact
      symbol.classList.add("hit");
    }

    // Le message apparaît paragraphe par paragraphe, sans jamais changer la taille de la case.
    function showMessage(index, instant, done) {
      clearTimers();
      const paragraphs = paragraphsOf(index);
      const reveal = k => fillMessage(live, paragraphs.slice(0, k + 1));

      if (instant || reducedMotion) {
        reveal(paragraphs.length - 1);
        if (done) done();
        return;
      }
      reveal(0);
      for (let k = 1; k < paragraphs.length; k++) later(() => reveal(k), k * STEP_MS);
      if (done) later(done, (paragraphs.length - 1) * STEP_MS + 250);
    }

    function showReset() {
      reset.classList.add("on");
      reset.focus({ preventScroll: true });
    }

    function touchArtifact() {
      if (!active || busy || touches >= MAX) return;
      busy = true;
      touches++;
      applyLevel();
      tremble();
      showMessage(touches, false, () => { busy = false; if (touches === MAX) showReset(); });
    }

    function resetExperiment() {
      if (!active) return;
      clearTimers();
      touches = 0;
      busy = false;
      reset.classList.remove("on");
      applyLevel();
      showMessage(0, true);
      artifact.focus({ preventScroll: true });
    }

    artifact.addEventListener("click", touchArtifact);
    reset.addEventListener("click", resetExperiment);

    applyLevel();
    showMessage(0, true);

    return () => {
      active = false;
      clearTimers();
      artifact.removeEventListener("click", touchArtifact);
      reset.removeEventListener("click", resetExperiment);
      terminal.remove();
    };
  }
};