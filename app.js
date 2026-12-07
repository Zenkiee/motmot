(function () {
  "use strict";

  const content = window.WEBSITE_CONTENT;
  const stage = document.getElementById("scene-viewport");
  const journeyControls = document.querySelector(".journey-controls");
  const nextButton = document.getElementById("next-scene");
  const nextLabel = document.getElementById("next-label");
  const progressBar = document.getElementById("progress-bar");
  const progressFill = document.getElementById("progress-fill");
  const progressLabel = document.getElementById("progress-label");
  const svgNamespace = "http://www.w3.org/2000/svg";
  let scenes = [];
  let currentIndex = 0;
  let touchStartX = null;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function svgElement(tag, attributes) {
    const node = document.createElementNS(svgNamespace, tag);
    Object.keys(attributes).forEach(function (name) {
      node.setAttribute(name, attributes[name]);
    });
    return node;
  }

  function createScene(className, label) {
    const scene = element("section", "scene " + className);
    scene.setAttribute("aria-label", label);
    return scene;
  }

  function createPageHeading(data, className) {
    const heading = element("header", className || "scene-heading");
    heading.append(
      element("p", "eyebrow", data.label),
      element("h1", "scene-title", data.title)
    );
    if (data.subtitle) heading.appendChild(element("p", "scene-copy", data.subtitle));
    return heading;
  }

  function createGreetingDoodle() {
    const doodle = svgElement("svg", {
      class: "greeting-doodle",
      viewBox: "0 0 360 300",
      "aria-hidden": "true",
      focusable: "false"
    });
    const branch = svgElement("path", {
      class: "doodle-stem",
      d: "M182 276 C170 228 219 197 191 152 C164 108 206 70 237 29"
    });
    doodle.appendChild(branch);

    [
      "M177 235 C129 216 122 188 130 176 C151 178 171 201 177 235",
      "M195 192 C242 179 255 151 249 138 C227 137 204 159 195 192",
      "M177 120 C132 105 122 81 129 68 C150 68 171 91 177 120"
    ].forEach(function (path) {
      doodle.appendChild(svgElement("path", { class: "doodle-leaf", d: path }));
    });

    [
      { x: 237, y: 29, size: 1 },
      { x: 130, y: 48, size: 0.72 },
      { x: 267, y: 123, size: 0.65 }
    ].forEach(function (flower) {
      const group = svgElement("g", {
        class: "doodle-flower",
        transform: "translate(" + flower.x + " " + flower.y + ") scale(" + flower.size + ")"
      });
      for (let petal = 0; petal < 6; petal += 1) {
        group.appendChild(svgElement("ellipse", {
          class: "doodle-petal",
          cx: "0",
          cy: "-10",
          rx: "4.5",
          ry: "9",
          transform: "rotate(" + (petal * 60) + ")"
        }));
      }
      group.appendChild(svgElement("circle", { class: "doodle-center", cx: "0", cy: "0", r: "3.5" }));
      doodle.appendChild(group);
    });

    doodle.appendChild(svgElement("path", {
      class: "doodle-swish",
      d: "M32 256 C57 233 48 203 71 195 M49 273 C67 257 80 255 91 257"
    }));
    return doodle;
  }

  function createGreetingScene(data) {
    const scene = createScene("scene--greeting", data.title + " " + data.accent);
    const celebration = element("div", "celebration-field");
    const sparklePositions = [
      [12, 19], [21, 76], [34, 13], [42, 84], [58, 12], [67, 82],
      [79, 18], [88, 72], [9, 54], [91, 44], [29, 90], [73, 8]
    ];
    celebration.setAttribute("aria-hidden", "true");
    sparklePositions.forEach(function (position, index) {
      const sparkle = element("span", "sparkle sparkle--" + (index % 3));
      sparkle.style.left = position[0] + "%";
      sparkle.style.top = position[1] + "%";
      sparkle.style.animationDelay = (index * -0.27) + "s";
      celebration.appendChild(sparkle);
    });
    const doodle = createGreetingDoodle();

    const copy = element("div", "greeting-copy");
    copy.appendChild(element("p", "eyebrow", data.label));

    const title = element("h1", "scene-title greeting-title");
    title.append(
      element("span", "greeting-title-main", data.title),
      element("span", "greeting-title-accent", data.accent)
    );
    copy.append(
      title,
      element("p", "scene-copy greeting-description", data.body),
      element("p", "greeting-note", data.note)
    );

    scene.append(celebration, doodle, copy);
    return scene;
  }

  function createEnvelopeIllustration() {
    const illustration = svgElement("svg", {
      class: "envelope-art",
      viewBox: "0 0 400 270",
      "aria-hidden": "true",
      focusable: "false"
    });
    illustration.append(
      svgElement("path", {
        class: "envelope-shadow",
        d: "M43 73 Q44 64 54 64 L346 64 Q356 64 357 74 L352 218 Q351 228 341 228 L59 228 Q49 228 48 218 Z"
      }),
      svgElement("path", {
        class: "envelope-note",
        d: "M87 204 L87 45 Q87 36 96 36 L304 36 Q313 36 313 45 L313 204 Z"
      }),
      svgElement("path", {
        class: "envelope-back",
        d: "M50 76 L200 177 L350 76 L350 216 Q350 226 340 226 L60 226 Q50 226 50 216 Z"
      }),
      svgElement("path", {
        class: "envelope-pocket",
        d: "M50 78 L200 181 L350 78 L350 216 Q350 226 340 226 L60 226 Q50 226 50 216 Z"
      }),
      svgElement("path", {
        class: "envelope-flap",
        d: "M50 76 Q50 67 60 67 L340 67 Q350 67 350 76 L200 184 Z"
      }),
      svgElement("path", {
        class: "envelope-seam",
        d: "M57 213 Q114 158 199 184 Q278 157 343 213"
      }),
      svgElement("path", {
        class: "envelope-heart",
        d: "M200 177 C190 167 178 158 178 148 C178 136 193 133 200 144 C207 133 222 136 222 148 C222 158 210 167 200 177 Z"
      })
    );
    return illustration;
  }

  function createLetterScene(data) {
    const scene = createScene("scene--letter", data.title);
    const heading = createPageHeading(data);
    const envelopeStage = element("div", "envelope-stage");
    const paper = element("article", "letter-paper");
    paper.id = "letter-paper";
    paper.hidden = true;
    paper.setAttribute("aria-label", "Your letter");
    paper.setAttribute("aria-live", "polite");

    const closeButton = element("button", "letter-close", "Fold it back?");
    closeButton.type = "button";
    const letterBody = element("div", "letter-body");
    letterBody.appendChild(element("p", "letter-greeting", data.greeting));
    data.paragraphs.forEach(function (paragraph) {
      letterBody.appendChild(element("p", "letter-paragraph", paragraph));
    });
    letterBody.append(
      element("p", "letter-signoff", data.signoff),
      element("p", "letter-signature", data.signature)
    );
    paper.append(closeButton, letterBody);

    const envelopeButton = element("button", "envelope-trigger");
    envelopeButton.type = "button";
    envelopeButton.setAttribute("aria-controls", paper.id);
    envelopeButton.setAttribute("aria-expanded", "false");
    envelopeButton.setAttribute("aria-label", "Open my letter");
    envelopeButton.appendChild(createEnvelopeIllustration());
    const hint = element("p", "envelope-hint", "Open when you're ready. I wrote you something!");
    envelopeStage.append(paper, envelopeButton);
    scene.append(heading, envelopeStage, hint);

    function setLetterOpen(isOpen) {
      paper.hidden = !isOpen;
      envelopeButton.hidden = isOpen;
      envelopeButton.setAttribute("aria-expanded", String(isOpen));
      envelopeButton.setAttribute("aria-label", isOpen ? "Close my letter" : "Open my letter");
      hint.textContent = isOpen
        ? "you can fold it back whenever you want!"
        : "Open when you're ready. I wrote you something!";
    }

    envelopeButton.addEventListener("click", function () {
      setLetterOpen(paper.hidden);
      closeButton.focus();
    });
    closeButton.addEventListener("click", function () {
      setLetterOpen(false);
      envelopeButton.focus();
    });

    return scene;
  }

  function createBouquetIllustration() {
    const illustration = svgElement("svg", {
      class: "bouquet-stems",
      viewBox: "0 0 400 360",
      "aria-hidden": "true",
      focusable: "false"
    });
    const stems = [
      "M200 302 C197 230 199 154 200 50",
      "M184 303 C146 232 91 169 56 97",
      "M216 303 C254 232 309 169 344 97",
      "M192 303 C179 253 153 211 140 162",
      "M208 303 C221 253 247 211 260 162"
    ];
    stems.forEach(function (path) {
      illustration.appendChild(svgElement("path", { class: "bouquet-stem", d: path }));
    });

    const leaves = [
      "M151 201 C115 159 88 168 104 192 C118 208 138 206 151 201",
      "M166 238 C174 196 151 180 140 199 C135 215 150 231 166 238",
      "M249 203 C285 161 312 170 296 194 C282 210 262 208 249 203",
      "M235 241 C226 199 250 183 261 202 C266 218 251 234 235 241"
    ];
    leaves.forEach(function (path) {
      illustration.appendChild(svgElement("path", { class: "bouquet-leaf", d: path }));
    });

    illustration.append(
      svgElement("path", { class: "bouquet-wrap", d: "M112 187 Q200 211 288 187 L247 326 Q200 350 153 326 Z" }),
      svgElement("path", { class: "bouquet-wrap-fold", d: "M112 187 L200 245 L153 326 M288 187 L200 245 L247 326" }),
      svgElement("path", { class: "bouquet-ribbon", d: "M174 274 Q200 257 226 274 Q200 298 174 274 Z" }),
      svgElement("path", { class: "bouquet-ribbon-tail", d: "M187 286 L181 321 L200 308 L219 321 L213 286" })
    );
    return illustration;
  }

  function createBouquetScene(data) {
    const scene = createScene("scene--bouquet", data.title);
    scene.appendChild(createPageHeading(data, "scene-heading bouquet-heading"));

    const bouquet = element("div", "bouquet-stage");
    bouquet.setAttribute("role", "group");
    bouquet.setAttribute("aria-label", "Pick a flower to read its little message, babyyy.");
    bouquet.appendChild(createBouquetIllustration());

    const positions = [
      [50, 14], [14, 27], [86, 27], [35, 45], [65, 45]
    ];
    const notePanel = element("div", "flower-note");
    notePanel.setAttribute("role", "status");
    notePanel.setAttribute("aria-live", "polite");
    const noteLabel = element("p", "flower-note-label", data.prompt);
    const noteMessage = element("p", "flower-note-message");
    notePanel.append(noteLabel, noteMessage);

    data.notes.forEach(function (note, index) {
      const flower = element("button", "bouquet-flower flower--" + index % 5);
      flower.type = "button";
      flower.setAttribute("aria-label", "Read my flower note: " + note.label);
      flower.setAttribute("aria-pressed", "false");
      flower.style.setProperty("--flower-x", positions[index % positions.length][0] + "%");
      flower.style.setProperty("--flower-y", positions[index % positions.length][1] + "%");

      const head = element("span", "flower-head");
      head.setAttribute("aria-hidden", "true");
      for (let petal = 0; petal < 6; petal += 1) {
        head.appendChild(element("span", "flower-petal"));
      }
      head.appendChild(element("span", "flower-center"));
      flower.appendChild(head);
      flower.addEventListener("click", function () {
        bouquet.querySelectorAll(".bouquet-flower").forEach(function (otherFlower) {
          otherFlower.setAttribute("aria-pressed", "false");
          otherFlower.classList.remove("is-selected");
        });
        flower.setAttribute("aria-pressed", "true");
        flower.classList.add("is-selected");
        noteLabel.textContent = note.label;
        noteMessage.textContent = note.message;
      });
      bouquet.appendChild(flower);
    });

    scene.append(bouquet, notePanel);
    return scene;
  }

  function createEndingScene(data) {
    const scene = createScene("scene--ending", data.title);
    const ornament = element("div", "ending-connection");
    ornament.setAttribute("aria-hidden", "true");
    ornament.append(
      element("span", "ending-point ending-point--left"),
      element("span", "ending-thread"),
      element("span", "ending-point ending-point--right")
    );

    const copy = element("div", "ending-copy");
    copy.append(
      element("p", "eyebrow", data.label),
      element("h1", "scene-title ending-title", data.title),
      element("p", "scene-copy ending-description", data.body),
      element("p", "ending-note", data.note)
    );
    scene.append(ornament, copy);
    return scene;
  }

  function hasValidContent() {
    return content &&
      content.greeting &&
      content.letter &&
      Array.isArray(content.letter.paragraphs) &&
      content.bouquet &&
      Array.isArray(content.bouquet.notes) &&
      content.bouquet.notes.length > 0 &&
      content.ending;
  }

  function buildScenes() {
    return [
      createGreetingScene(content.greeting),
      createLetterScene(content.letter),
      createBouquetScene(content.bouquet),
      createEndingScene(content.ending)
    ];
  }

  function showScene(index, direction) {
    currentIndex = index;
    const scene = scenes[currentIndex];
    scene.dataset.direction = direction;
    scene.appendChild(journeyControls);
    stage.replaceChildren(scene);

    nextLabel.textContent = ["done na babe? click here!", "alright, next", "one last thing!", "You can look back at it again"][currentIndex];
    nextButton.setAttribute("aria-label", nextLabel.textContent);
    progressLabel.textContent = String(currentIndex + 1).padStart(2, "0") + " / 04";
    progressFill.style.width = ((currentIndex + 1) / scenes.length * 100) + "%";
    progressBar.setAttribute("aria-valuenow", String(currentIndex + 1));
  }

  function nextScene() {
    showScene(currentIndex === scenes.length - 1 ? 0 : currentIndex + 1, "forward");
  }

  if (!hasValidContent()) {
    stage.appendChild(element("p", "loading-error", "Aww, my surprise didn't load properly. Check that content.js is there and all four pages are included."));
    nextButton.disabled = true;
    stage.appendChild(journeyControls);
    console.error("Monthsary content is incomplete. Check content.js.");
    return;
  }

  scenes = buildScenes();
  progressBar.setAttribute("aria-valuemax", String(scenes.length));
  showScene(0, "forward");

  nextButton.addEventListener("click", nextScene);

  document.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      nextScene();
    }
  });

  stage.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "touch") return;
    if (event.target instanceof Element && event.target.closest("button, a, input, textarea, select")) {
      touchStartX = null;
      return;
    }
    touchStartX = event.clientX;
  });
  stage.addEventListener("pointerup", function (event) {
    if (touchStartX === null) return;
    const distance = event.clientX - touchStartX;
    touchStartX = null;
    if (distance < -55) nextScene();
  });
  stage.addEventListener("pointercancel", function () {
    touchStartX = null;
  });
})();
