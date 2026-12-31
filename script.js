(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const KL_TIMEZONE = "Asia/Kuala_Lumpur";
  const RELATIONSHIP_START = new Date(CONTENT.milestones.relationship).getTime();
  const actualNewYear = new Date(CONTENT.milestones.newYear).getTime();
  const capsuleTarget = new Date(CONTENT.milestones.capsule).getTime();
  const countdownTarget = TEST_MODE ? Date.now() + 15000 : actualNewYear;
  const bucketStorageKey = "a-little-note-new-year-bucket-2027-v1";
  let previousSeconds = null;
  let celebrationStarted = false;
  let activeSlide = 0;
  let introTimers = [];
  let letterTimer = null;
  let letterComplete = false;
  let focusedBeforeModal = null;
  let bucketStorageWarning = "";
  let bucketItems = loadBucketItems();
  let launchFirework = () => {};
  let fireworkAudioContext = null;
  let youtubePlayer = null;
  let youtubeApiLoading = false;

  function create(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function initPasswordGate() {
    const gate = $("#site-password-gate");
    const form = $("#site-password-form");
    const input = $("#site-password");
    const feedback = $("#site-password-feedback");
    const pageContent = $$("body > :not(#site-password-gate)");
    pageContent.forEach((element) => element.inert = true);
    input.focus();
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const password = input.value.trim().toLowerCase();
      if (password !== "baby" && password !== "sayang") {
        feedback.textContent = "Not quite, sayang. Try again.";
        input.value = "";
        input.focus();
        return;
      }
      gate.hidden = true;
      document.body.classList.remove("password-locked");
      pageContent.forEach((element) => element.inert = false);
      feedback.textContent = "";
      input.value = "";
      startConfiguredMusic();
      document.dispatchEvent(new Event("password-unlocked"));
      $("#intro-copy").focus({ preventScroll: true });
    });
  }

  function validSource(key) {
    const source = PHOTOS[key];
    return typeof source === "string" && source.trim() ? source.trim() : "";
  }

  function addPhoto(container, key, alt, options = {}) {
    const source = validSource(key);
    if (source) {
      const image = create("img");
      image.src = source;
      image.alt = alt || "";
      image.loading = options.eager ? "eager" : "lazy";
      image.decoding = "async";
      image.addEventListener("load", () => container.classList.add("has-image"), { once: true });
      image.addEventListener("error", () => {
        image.remove();
        container.classList.remove("has-image");
      }, { once: true });
      container.append(image);
      if (options.caption) {
        const caption = create("span", "photo-caption", options.caption);
        container.append(caption);
      }
    }
    if (options.interactive) {
      container.tabIndex = 0;
      container.setAttribute("role", "button");
      container.setAttribute("aria-label", alt || "Open photo");
      container.dataset.photoKey = key;
      container.addEventListener("click", () => openPhoto(key, alt));
      container.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openPhoto(key, alt);
        }
      });
    }
    return source;
  }

  function openPhoto(key, alt) {
    const source = validSource(key);
    const content = $("#lightbox-content");
    content.replaceChildren();
    if (source) {
      const image = create("img");
      image.src = source;
      image.alt = alt || "A memory";
      image.addEventListener("error", () => {
        content.replaceChildren(create("div", "photo-empty", "A  ♡  H"));
      }, { once: true });
      content.append(image);
    } else {
      content.append(create("div", "photo-empty", "A  ♡  H"));
    }
    showDialog($("#lightbox"), $("#lightbox-close"));
  }

  function showDialog(dialog, focusTarget) {
    focusedBeforeModal = document.activeElement;
    dialog.hidden = false;
    focusTarget?.focus();
  }

  function closeDialog(dialog) {
    dialog.hidden = true;
    if (focusedBeforeModal instanceof HTMLElement) focusedBeforeModal.focus();
  }

  function showMessage(message) {
    $("#modal-message-title").textContent = message;
    showDialog($("#message-modal"), $(".modal-close", $("#message-modal")));
  }

  function showSecretMessages(target, messages) {
    target.replaceChildren();
    messages.split("|").forEach((line) => target.append(create("p", "", line)));
    target.hidden = false;
  }

  function setupPhotos() {
    addPhoto($("#hero-photo"), "hero", "A favorite photo of Adam and Hanah", { eager: true });
    addPhoto($("#countdown-photo"), "countdownPhoto", "A photo for our New Year's countdown");
    addPhoto($("#love-letter-photo"), "loveLetterPhoto", "A photo beside Adam's letter", { interactive: true });
    addPhoto($("#future-photo"), "futureTogether", "A photo of our future together");
    addPhoto($("#prompt-photo"), "futureTogether", "A photo to accompany our question about the year ahead");
    addPhoto($("#celebration-photo"), "finalPhoto", "A New Year's photo of us");
    addPhoto($("#beginning-photo"), "beginning", "A clearer screenshot of our first I love you conversation");
    ["finalPhoto", "hero", "favouritePictureOfUs"].forEach((key, index) => {
      const photo = create("div", `float-photo photo-stage float-photo-${index + 1}`);
      addPhoto(photo, key, "", { eager: true });
      $("#floating-photos").append(photo);
    });
  }

  function initIntro() {
    const overlay = $("#intro-screen");
    const lines = [
      "Before 2026 ends...",
      "There's someone I want to thank.",
      "Someone who made this year a little more beautiful.",
      "Someone who became my favourite person.",
      "Someone I never expected to mean this much to me.",
      "And yes, baby.",
      "I'm talking about you."
    ];
    const copy = $("#intro-copy");
    const signature = $("#intro-signature");
    const actions = $("#intro-actions");
    let cursor = 0;
    const addNextLine = () => {
      if (cursor >= lines.length) {
        introTimers.push(window.setTimeout(() => {
          signature.classList.add("is-visible");
          introTimers.push(window.setTimeout(() => actions.classList.add("is-visible"), 1300));
        }, 850));
        return;
      }
      const line = create("span", "", lines[cursor]);
      copy.append(line);
      cursor += 1;
      const pause = cursor === 5 ? 1900 : cursor === 6 ? 1200 : 1550;
      introTimers.push(window.setTimeout(addNextLine, pause));
    };
    const dismiss = (startMusic) => {
      introTimers.forEach(window.clearTimeout);
      introTimers = [];
      overlay.classList.add("is-leaving");
      window.setTimeout(() => overlay.hidden = true, reducedMotion.matches ? 1 : 1300);
      if (startMusic) {
        prepareFireworkAudio();
        startConfiguredMusic();
      }
      if (Date.now() >= countdownTarget) updateCountdown();
    };
    const beginIntro = () => introTimers.push(window.setTimeout(addNextLine, 700));
    if (document.body.classList.contains("password-locked")) {
      document.addEventListener("password-unlocked", beginIntro, { once: true });
    } else {
      beginIntro();
    }
    $("#enter-button").addEventListener("click", () => dismiss(true));
    $("#skip-intro").addEventListener("click", () => dismiss(true));
    $("#replay-intro").addEventListener("click", () => {
      overlay.hidden = false;
      overlay.classList.remove("is-leaving");
      copy.replaceChildren();
      signature.classList.remove("is-visible");
      actions.classList.remove("is-visible");
      cursor = 0;
      introTimers.forEach(window.clearTimeout);
      introTimers = [window.setTimeout(addNextLine, 500)];
      overlay.scrollIntoView({ behavior: "smooth" });
    });
    if (reducedMotion.matches) {
      introTimers.forEach(window.clearTimeout);
      copy.replaceChildren(...lines.map((line) => create("span", "", line)));
      signature.classList.add("is-visible");
      actions.classList.add("is-visible");
    }
  }

  function initWrapped() {
    const scene = $("#wrapped-scene");
    const indicators = $("#slide-indicators");
    CONTENT.wrapped.forEach((_, index) => {
      const dot = create("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to story ${index + 1}`);
      dot.addEventListener("click", () => renderSlide(index));
      indicators.append(dot);
    });
    function renderSlide(index) {
      activeSlide = (index + CONTENT.wrapped.length) % CONTENT.wrapped.length;
      const slide = CONTENT.wrapped[activeSlide];
      const card = create("div", "wrapped-slide");
      card.setAttribute("aria-label", `Story ${activeSlide + 1} of ${CONTENT.wrapped.length}`);
      card.append(create("p", "eyebrow", activeSlide === 0 ? "Our first year together" : "A little more about us"));
      const title = create("h3", "", slide.title);
      card.append(title);
      if (slide.photo) {
        const row = create("div", "wrapped-photo-row");
        const photoKeys = [slide.photo, ...(slide.optionalPhotos || []).filter(validSource)];
        row.classList.toggle("is-multi", photoKeys.length > 1);
        photoKeys.forEach((key) => {
          const photo = create("div", "wrapped-photo photo-stage");
          addPhoto(photo, key, slide.label || slide.title, { interactive: true });
          row.append(photo);
        });
        card.append(row);
      }
      if (slide.kind === "duration") {
        const duration = create("div", "duration-counter");
        ["days", "hours", "minutes", "seconds"].forEach((unit) => {
          const cell = create("div");
          cell.append(create("strong", "", "0"), create("span", "", unit));
          cell.dataset.elapsed = unit;
          duration.append(cell);
        });
        card.append(duration);
      }
      if (slide.kind === "nicknames") {
        const rank = create("ol", "nickname-rank");
        ["Baby", "Sayang", "Manja", "My Pretty Girl", "My Everything"].forEach((name) => {
          const item = create("li", "", name);
          item.append(create("span", "nickname-heart", "♡"));
          rank.append(item);
        });
        card.append(rank);
      }
      if (slide.kind === "stats") {
        const stats = create("div", "wrapped-stats");
        const pairs = [
          ["Arguments survived", "Enough to help us understand each other better."],
          ["Random conversations", "Too many to count."],
          ["Times I missed you", "Probably more than you realise."]
        ];
        pairs.forEach(([label, value]) => {
          const cell = create("div");
          cell.append(create("strong", "", label), create("span", "", value));
          stats.append(cell);
        });
        card.append(stats);
      }
      card.append(create("p", "", slide.copy));
      if (slide.extra && slide.kind !== "stats") card.append(create("p", "wrapped-extra", slide.extra));
      if (activeSlide === 6) card.append(create("p", "wrapped-extra", "HANAH ♡"));
      scene.replaceChildren(card);
      $$(".slide-indicators button", indicators).forEach((button, dotIndex) => {
        button.setAttribute("aria-current", String(dotIndex === activeSlide));
      });
      $("#slide-count").textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${CONTENT.wrapped.length}`;
      updateElapsed();
    }
    $("#wrapped-prev").addEventListener("click", () => renderSlide(activeSlide - 1));
    $("#wrapped-next").addEventListener("click", () => renderSlide(activeSlide + 1));
    document.addEventListener("keydown", (event) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const rect = $("#wrapped-player").getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < innerHeight;
      if (!visible) return;
      if (event.key === "ArrowLeft") renderSlide(activeSlide - 1);
      if (event.key === "ArrowRight") renderSlide(activeSlide + 1);
    });
    const player = $("#wrapped-player");
    let startX = null;
    player.addEventListener("touchstart", (event) => startX = event.changedTouches[0].clientX, { passive: true });
    player.addEventListener("touchend", (event) => {
      if (startX === null) return;
      const delta = event.changedTouches[0].clientX - startX;
      if (Math.abs(delta) > 50) renderSlide(activeSlide + (delta < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
    renderSlide(0);
  }

  function initMemories() {
    const strip = $("#film-strip");
    CONTENT.memories.forEach((memory) => {
      const card = create("article", "film-card");
      const frame = create("div", "film-frame");
      const holes = create("div", "film-holes");
      for (let index = 0; index < 8; index += 1) holes.append(create("span"));
      const photo = create("div", "film-photo photo-stage");
      addPhoto(photo, memory.photo, memory.title, { interactive: true });
      const caption = create("div", "film-caption");
      caption.append(create("h3", "", memory.title));
      const note = create("button", "film-note", "Tap for my little note ♡");
      note.type = "button";
      note.setAttribute("aria-label", `Reveal note: ${memory.title}`);
      note.addEventListener("click", () => showMessage(memory.note));
      caption.append(note);
      frame.append(holes, photo, create("div", "film-holes"), caption);
      card.append(frame);
      strip.append(card);
    });
    const gallery = $("#scrapbook-grid");
    const columns = [create("div", "scrapbook-column"), create("div", "scrapbook-column")];
    CONTENT.gallery.forEach((key, index) => {
      const tile = create("div", "scrapbook-tile photo-stage");
      tile.style.setProperty("--tilt", `${index % 2 ? "-1.2" : "1.2"}deg`);
      addPhoto(tile, key, `Scrapbook memory ${index + 1}`, { interactive: true });
      columns[Math.floor(index / Math.ceil(CONTENT.gallery.length / 2))].append(tile);
    });
    gallery.append(...columns);
  }

  function initLanterns() {
    const garden = $("#lantern-garden");
    const completed = new Set();
    CONTENT.lanterns.forEach((item, index) => {
      const wrapper = create("div", "lantern-item");
      const button = create("button", "lantern-button");
      button.type = "button";
      button.setAttribute("aria-label", `Release ${item.burden}`);
      button.append(create("span", "", item.burden));
      wrapper.append(button, create("p", "", item.burden));
      button.addEventListener("click", () => {
        if (completed.has(index)) return;
        completed.add(index);
        button.classList.add("lit");
        button.setAttribute("aria-pressed", "true");
        const release = create("p", "", item.release);
        $("#lantern-revelation").append(release);
        window.setTimeout(() => button.classList.add("released"), reducedMotion.matches ? 0 : 380);
        if (completed.size === CONTENT.lanterns.length) {
          const final = create("div", "lantern-final");
          [
            "We cannot change everything that happened in 2026.",
            "But we can choose how we love each other in 2027.",
            "Let's keep the memories, learn from our mistakes and grow together."
          ].forEach((line) => final.append(create("p", "", line)));
          final.append(create("p", "", "Let's move forward, together ♡"));
          $("#lantern-revelation").append(final);
        }
      });
      garden.append(wrapper);
    });
  }

  function loadBucketItems() {
    try {
      const saved = localStorage.getItem(bucketStorageKey);
      if (!saved) return CONTENT.bucketList.map((text, index) => ({ id: `initial-${index}`, text, done: false }));
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.some((item) => !item || typeof item.text !== "string" || typeof item.done !== "boolean" || typeof item.id !== "string")) {
        bucketStorageWarning = "saved";
        return CONTENT.bucketList.map((text, index) => ({ id: `initial-${index}`, text, done: false }));
      }
      return parsed;
    } catch (error) {
      bucketStorageWarning = "saved";
      return CONTENT.bucketList.map((text, index) => ({ id: `initial-${index}`, text, done: false }));
    }
  }

  function persistBucket() {
    try {
      localStorage.setItem(bucketStorageKey, JSON.stringify(bucketItems));
      bucketStorageWarning = "";
      $("#bucket-done-message").dataset.storageWarning = "";
    } catch (error) {
      bucketStorageWarning = "storage";
      $("#bucket-done-message").dataset.storageWarning = "storage";
    }
  }

  function renderBucket() {
    const list = $("#bucket-items");
    list.replaceChildren();
    bucketItems.forEach((item) => {
      const row = create("li", `bucket-item${item.done ? " is-done" : ""}`);
      const check = create("input", "bucket-check");
      check.type = "checkbox";
      check.checked = item.done;
      check.setAttribute("aria-label", `Mark ${item.text} ${item.done ? "not done" : "done"}`);
      check.addEventListener("change", () => {
        item.done = check.checked;
        persistBucket();
        renderBucket();
      });
      row.append(check, create("span", "bucket-label", item.text));
      const remove = create("button", "remove-item", "×");
      remove.type = "button";
      remove.setAttribute("aria-label", `Remove ${item.text}`);
      remove.addEventListener("click", () => {
        bucketItems = bucketItems.filter((candidate) => candidate.id !== item.id);
        persistBucket();
        renderBucket();
      });
      row.append(remove);
      list.append(row);
    });
    const done = bucketItems.filter((item) => item.done).length;
    const percent = bucketItems.length ? Math.round(done / bucketItems.length * 100) : 0;
    $("#bucket-count").textContent = `${done} of ${bucketItems.length} done`;
    $("#bucket-percent").textContent = `${percent}%`;
    $("#bucket-progress").setAttribute("aria-valuenow", String(percent));
    $("#bucket-progress-fill").style.width = `${percent}%`;
    const allDone = bucketItems.length > 0 && done === bucketItems.length;
    const status = $("#bucket-done-message");
    status.textContent = allDone ? CONTENT.allDone : "";
    if (bucketStorageWarning === "saved") {
      status.textContent = "Your saved list couldn't be read, so this visit starts fresh.";
    } else if (bucketStorageWarning === "storage") {
      status.textContent = allDone ? `${CONTENT.allDone} (This browser couldn't save your list, so it will only last this visit.)` : "Your changes are available for this visit, but this browser couldn't save them.";
    }
  }

  function initBucketList() {
    renderBucket();
    $("#add-item-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("#new-bucket-item");
      const text = input.value.trim();
      if (!text) {
        input.focus();
        return;
      }
      bucketItems.push({ id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text, done: false });
      input.value = "";
      persistBucket();
      renderBucket();
      input.focus();
    });
  }

  function todayInKualaLumpur() {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: KL_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const part = (type) => parts.find((entry) => entry.type === type).value;
    return `${part("year")}-${part("month")}-${part("day")}`;
  }

  function initPromises() {
    const grid = $("#envelope-grid");
    const year = 2027;
    CONTENT.promises.forEach((promise, index) => {
      const monthNumber = String(index + 1).padStart(2, "0");
      const unlockTime = new Date(`${year}-${monthNumber}-01T00:00:00+08:00`).getTime();
      const button = create("button", "envelope");
      button.type = "button";
      const seal = create("span", "envelope-seal");
      const month = create("span", "envelope-month", promise.month);
      const date = create("span", "envelope-date");
      button.append(seal, month, date);
      button.addEventListener("click", () => {
        if (Date.now() < unlockTime) return;
        $("#envelope-modal-month").textContent = `${promise.month} · ${year}`;
        $("#envelope-modal-title").textContent = promise.promise;
        $("#envelope-modal-copy").textContent = promise.note;
        showDialog($("#envelope-modal"), $(".modal-close", $("#envelope-modal")));
      });
      button.dataset.unlock = String(unlockTime);
      grid.append(button);
    });
    updatePromiseLocks();
    schedulePromiseRefresh();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) updatePromiseLocks();
    });
  }

  function schedulePromiseRefresh() {
    const now = Date.now();
    const nextUnlock = $$(".envelope", $("#envelope-grid"))
      .map((button) => Number(button.dataset.unlock))
      .filter((time) => time > now)
      .sort((left, right) => left - right)[0];
    if (nextUnlock) window.setTimeout(() => {
      updatePromiseLocks();
      schedulePromiseRefresh();
    }, Math.max(0, nextUnlock - now + 5));
  }

  function updatePromiseLocks() {
    const now = Date.now();
    $$(".envelope", $("#envelope-grid")).forEach((button) => {
      const unlocked = now >= Number(button.dataset.unlock);
      button.disabled = !unlocked;
      $(".envelope-seal", button).textContent = unlocked ? "♡" : "⌑";
      $(".envelope-date", button).textContent = unlocked ? "Open your promise" : `Unlocks ${new Intl.DateTimeFormat("en", { timeZone: KL_TIMEZONE, month: "short", day: "numeric" }).format(new Date(Number(button.dataset.unlock)))}`;
      button.setAttribute("aria-label", unlocked ? `Open ${$(".envelope-month", button).textContent} promise` : `${$(".envelope-month", button).textContent} promise, not yet unlocked`);
    });
  }

  function updateElapsed() {
    const difference = Math.max(0, Date.now() - RELATIONSHIP_START);
    const units = {
      days: Math.floor(difference / 86400000),
      hours: Math.floor(difference / 3600000) % 24,
      minutes: Math.floor(difference / 60000) % 60,
      seconds: Math.floor(difference / 1000) % 60
    };
    $$("[data-elapsed]").forEach((cell) => {
      const unit = cell.dataset.elapsed;
      const strong = $("strong", cell);
      strong.textContent = unit === "days" ? String(units[unit]) : String(units[unit]).padStart(2, "0");
      strong.setAttribute("aria-label", `${units[unit]} ${unit}`);
    });
  }

  function getRemaining(target) {
    const difference = target - Date.now();
    const remaining = difference <= 0 ? 0 : Math.ceil(difference / 1000);
    return {
      total: remaining,
      days: Math.floor(remaining / 86400),
      hours: Math.floor(remaining / 3600) % 24,
      minutes: Math.floor(remaining / 60) % 60,
      seconds: remaining % 60
    };
  }

  function updateCountdown() {
    const time = getRemaining(countdownTarget);
    $("#days").textContent = String(time.days).padStart(3, "0");
    $("#hours").textContent = String(time.hours).padStart(2, "0");
    $("#minutes").textContent = String(time.minutes).padStart(2, "0");
    $("#seconds").textContent = String(time.seconds).padStart(2, "0");
    if (countdownTarget - Date.now() <= 60000 && countdownTarget - Date.now() > 0) {
      document.body.classList.add("midnight-near");
      if (time.total !== previousSeconds) launchFirework(innerWidth * Math.random(), innerHeight * (.18 + Math.random() * .44), 7);
    } else {
      document.body.classList.remove("midnight-near");
    }
    if (time.total > 0 && time.total <= 10 && time.total !== previousSeconds) {
      const overlay = $("#ten-count-overlay");
      overlay.hidden = false;
      overlay.textContent = String(time.total);
      overlay.classList.remove("is-counting");
      void overlay.offsetWidth;
      overlay.classList.add("is-counting");
      launchFirework(innerWidth * (.25 + Math.random() * .5), innerHeight * (.25 + Math.random() * .4), 20);
    } else if (time.total > 10 || time.total === 0) {
      $("#ten-count-overlay").hidden = true;
    }
    previousSeconds = time.total;
    if (time.total === 0) {
      $("#midnight-status").textContent = "It's a brand new year, and I still choose you. ♡";
      $("#countdown-replay").hidden = false;
      if (!celebrationStarted) startCelebration();
    }
  }

  function prepareFireworkAudio() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    if (!fireworkAudioContext) fireworkAudioContext = new AudioContextConstructor();
    if (fireworkAudioContext.state === "suspended") {
      fireworkAudioContext.resume().catch((error) => console.warn("Firework sound could not be enabled.", error));
    }
  }

  function playFireworkSound() {
    const context = fireworkAudioContext;
    if (!context) return;

    const play = () => {
      if (context.state !== "running") return;
      const now = context.currentTime;
      const duration = 0.3 + Math.random() * 0.2;
      const frameCount = Math.floor(context.sampleRate * duration);
      const buffer = context.createBuffer(1, frameCount, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < frameCount; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / frameCount);
      }

      const crackle = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const crackleGain = context.createGain();
      crackle.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1600 + Math.random() * 1800, now);
      filter.frequency.exponentialRampToValueAtTime(500 + Math.random() * 250, now + duration);
      crackleGain.gain.setValueAtTime(0.0001, now);
      crackleGain.gain.exponentialRampToValueAtTime(0.08 + Math.random() * 0.04, now + 0.015);
      crackleGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      crackle.connect(filter);
      filter.connect(crackleGain);
      crackleGain.connect(context.destination);
      crackle.start(now);
      crackle.stop(now + duration);

      const boom = context.createOscillator();
      const boomGain = context.createGain();
      boom.type = "sine";
      boom.frequency.setValueAtTime(95 + Math.random() * 35, now);
      boom.frequency.exponentialRampToValueAtTime(38, now + 0.24);
      boomGain.gain.setValueAtTime(0.0001, now);
      boomGain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      boom.connect(boomGain);
      boomGain.connect(context.destination);
      boom.start(now);
      boom.stop(now + 0.28);
    };

    if (context.state === "suspended") {
      context.resume().then(play).catch((error) => console.warn("Firework sound could not be enabled.", error));
    } else {
      play();
    }
  }

  function startCelebration() {
    if (celebrationStarted) return;
    celebrationStarted = true;
    $("#celebration-message").hidden = false;
    document.body.classList.add("is-celebrating");
    launchFirework(innerWidth * .5, innerHeight * .35, 74);
    playFireworkSound();
    for (let index = 0; index < 6; index += 1) {
      window.setTimeout(() => {
        launchFirework(innerWidth * (.15 + Math.random() * .7), innerHeight * (.14 + Math.random() * .5), 45);
        playFireworkSound();
      }, index * 420 + 250);
    }
  }

  function closeCelebration() {
    document.body.classList.remove("is-celebrating");
    $("#celebration-message").hidden = true;
  }

  function initCountdown() {
    updateCountdown();
    window.setInterval(() => {
      updateCountdown();
      updateElapsed();
      updateCapsule();
    }, 1000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        updateCountdown();
        updateElapsed();
        updateCapsule();
      }
    });
    $("#countdown-replay").addEventListener("click", () => {
      closeCelebration();
      celebrationStarted = false;
      startCelebration();
    });
    $("#replay-celebration").addEventListener("click", () => {
      closeCelebration();
      celebrationStarted = false;
      startCelebration();
    });
    $(".celebration-message .button-outline").addEventListener("click", closeCelebration);
    window.addEventListener("focus", updateCountdown);
  }

  function updateCapsule() {
    const remaining = getRemaining(capsuleTarget);
    if (remaining.total === 0) {
      $("#capsule-countdown").textContent = "The day has come. Your letter is ready, future us. ♡";
      $("#open-capsule").hidden = false;
    } else {
      const months = Math.floor(remaining.days / 30);
      const days = remaining.days % 30;
      $("#capsule-countdown").textContent = `${months} months · ${days} days · ${String(remaining.hours).padStart(2, "0")} hours · ${String(remaining.minutes).padStart(2, "0")} minutes · ${String(remaining.seconds).padStart(2, "0")} seconds`;
    }
  }

  function initCapsule() {
    updateCapsule();
    $("#open-capsule").addEventListener("click", () => {
      $("#capsule-letter").textContent = CONTENT.capsuleLetter;
      $("#capsule-letter").hidden = false;
      $("#capsule-card").classList.add("is-unlocked");
      $("#open-capsule").hidden = true;
    });
  }

  function typeLetter() {
    if (letterComplete || letterTimer !== null) return;
    const target = $("#letter-body");
    const text = CONTENT.loveLetter;
    let index = 0;
    target.classList.add("typing");
    const step = () => {
      const next = Math.min(index + (reducedMotion.matches ? 150 : 18), text.length);
      target.textContent = text.slice(0, next);
      index = next;
      if (index >= text.length) {
        target.classList.remove("typing");
        letterComplete = true;
        letterTimer = null;
        return;
      }
      letterTimer = window.setTimeout(step, reducedMotion.matches ? 0 : 38);
    };
    step();
  }

  function revealLetter() {
    if (letterTimer !== null) window.clearTimeout(letterTimer);
    $("#letter-body").textContent = CONTENT.loveLetter;
    $("#letter-body").classList.remove("typing");
    letterComplete = true;
    letterTimer = null;
  }

  function initForever() {
    const revealSequence = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      revealSequence.disconnect();
      window.setTimeout(() => $("#anniversary-question").hidden = false, 900);
      window.setTimeout(() => $("#forever-question").hidden = false, 3900);
      window.setTimeout(() => $("#forever-proposal").hidden = false, 5700);
      window.setTimeout(() => $("#forever-actions").hidden = false, 7000);
    }, { threshold: .35 });
    revealSequence.observe($("#forever"));
    const beginForever = () => {
      $("#forever-content").hidden = true;
      $("#forever-ending").hidden = false;
      document.body.classList.add("is-forever");
      for (let index = 0; index < 9; index += 1) {
        window.setTimeout(() => launchFirework(innerWidth * (.1 + Math.random() * .8), innerHeight * (.13 + Math.random() * .53), 52), index * 360);
      }
      $("#forever-ending").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
    };
    $("#choose-yes").addEventListener("click", beginForever);
    $("#choose-treat").addEventListener("click", () => {
      $("#forever-actions").hidden = true;
      $("#treat-reply").hidden = false;
    });
    $("#accept-deal").addEventListener("click", beginForever);
  }

  function initSecrets() {
    const star = create("button", "shooting-star");
    star.type = "button";
    star.setAttribute("aria-label", "Make a wish on a shooting star");
    star.addEventListener("click", () => showMessage(CONTENT.shootingStar.replace("|", "\n")));
    $("#shooting-star-slot").append(star);
    $("#moon-button").addEventListener("click", () => showMessage(CONTENT.moon));
    $("#footer-heart").addEventListener("click", () => showSecretMessages($("#footer-secret"), CONTENT.footerSecret));
    $("#date-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("#date-code");
      if (input.value === CONTENT.dateCode) {
        $("#date-secret").hidden = false;
        $("#date-feedback").textContent = "";
        input.value = "";
      } else {
        $("#date-feedback").textContent = "Eh baby, serious lah lupa? HAHAHA try again.";
        input.select();
      }
    });
  }

  function startConfiguredMusic() {
    const player = $("#music-player");
    const source = typeof MUSIC.background === "string" ? MUSIC.background.trim() : "";
    if (!source) {
      const videoId = typeof MUSIC.youtubeVideoId === "string" ? MUSIC.youtubeVideoId.trim() : "";
      if (!/^[\w-]{11}$/.test(videoId)) return;
      const embed = $("#music-embed");
      const video = encodeURIComponent(videoId);
      if (!embed.hasAttribute("src")) {
        const origin = window.location.origin;
        const originParam = origin && origin !== "null" ? `&origin=${encodeURIComponent(origin)}` : "";
        embed.src = `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&controls=1&playsinline=1&loop=1&playlist=${video}&enablejsapi=1${originParam}`;
        setMusicButtonState(true);
      }
      embed.hidden = false;
      player.hidden = false;
      loadYouTubePlayerApi();
      return;
    }
    const audio = $("#background-audio");
    if (audio.getAttribute("src") !== source) audio.src = source;
    audio.volume = Number($("#music-volume").value);
    audio.play().then(() => {
      setMusicButtonState(true);
    }).catch(() => {
      setMusicButtonState(false);
    });
  }

  function loadYouTubePlayerApi() {
    if (window.YT && window.YT.Player) {
      attachYouTubePlayer();
      return;
    }
    if (youtubeApiLoading) return;
    youtubeApiLoading = true;
    window.onYouTubeIframeAPIReady = () => {
      youtubeApiLoading = false;
      attachYouTubePlayer();
    };
    const apiScript = create("script");
    apiScript.src = "https://www.youtube.com/iframe_api";
    apiScript.async = true;
    apiScript.addEventListener("error", () => {
      youtubeApiLoading = false;
      showMessage("I couldn't load the YouTube music controls. Check your internet connection.");
    }, { once: true });
    document.head.append(apiScript);
  }

  function attachYouTubePlayer() {
    if (youtubePlayer || !window.YT || !window.YT.Player) return;
    youtubePlayer = new window.YT.Player($("#music-embed"), {
      events: {
        onReady: (event) => setMusicButtonState(event.target.getPlayerState() === 1),
        onStateChange: (event) => setMusicButtonState(event.data === 1),
        onAutoplayBlocked: () => setMusicButtonState(false),
        onError: () => showMessage("I couldn't play that YouTube video. Check the video ID in config.js.")
      }
    });
  }

  function setMusicButtonState(playing) {
    const label = playing ? "Pause background music" : "Play background music";
    [$("#music-toggle"), $("#music-top-toggle")].forEach((button) => {
      button.setAttribute("aria-pressed", String(playing));
      button.setAttribute("aria-label", label);
      button.title = label;
    });
    $("#music-player").classList.toggle("is-playing", playing);
  }

  function toggleConfiguredMusic() {
    const source = typeof MUSIC.background === "string" ? MUSIC.background.trim() : "";
    if (source) {
      const audio = $("#background-audio");
      if (audio.paused) {
        audio.play().then(() => setMusicButtonState(true))
          .catch(() => showMessage("I couldn't play that audio file. Check the path in config.js and try again."));
      } else {
        audio.pause();
        setMusicButtonState(false);
      }
      return;
    }
    const embed = $("#music-embed");
    if (!embed.hasAttribute("src")) return;
    const playing = $("#music-top-toggle").getAttribute("aria-pressed") === "true";
    if (youtubePlayer) {
      if (playing) youtubePlayer.pauseVideo();
      else youtubePlayer.playVideo();
    } else {
      embed.contentWindow.postMessage(JSON.stringify({
        event: "command",
        func: playing ? "pauseVideo" : "playVideo",
        args: ""
      }), "https://www.youtube-nocookie.com");
      setMusicButtonState(!playing);
    }
  }

  function initMusic() {
    const source = typeof MUSIC.background === "string" ? MUSIC.background.trim() : "";
    const videoId = typeof MUSIC.youtubeVideoId === "string" ? MUSIC.youtubeVideoId.trim() : "";
    if (!source && !videoId) return;
    const player = $("#music-player");
    if (!source && videoId) {
      if (!/^[\w-]{11}$/.test(videoId)) {
        showMessage("I couldn't load the music player. Check the YouTube video ID in config.js.");
        return;
      }
      $("#background-audio").hidden = true;
      $("#music-toggle").hidden = true;
      $(".music-controls").hidden = true;
      const topToggle = $("#music-top-toggle");
      topToggle.hidden = false;
      topToggle.addEventListener("click", toggleConfiguredMusic);
      player.hidden = false;
      return;
    }
    const audio = $("#background-audio");
    player.hidden = true;
    const topToggle = $("#music-top-toggle");
    topToggle.hidden = false;
    topToggle.addEventListener("click", toggleConfiguredMusic);
    $("#music-toggle").hidden = true;
    $(".music-controls").hidden = true;
    audio.addEventListener("error", () => showMessage("I couldn't load that audio file. Check the path in config.js."));
  }

  function initCanvas() {
    const sky = $("#sky-canvas");
    const fire = $("#fireworks-canvas");
    const constellation = $("#constellation-canvas");
    const ctx = sky.getContext("2d");
    const fireworksCtx = fire.getContext("2d");
    const constellationCtx = constellation.getContext("2d");
    if (!ctx || !fireworksCtx || !constellationCtx || reducedMotion.matches) return;
    let width = 0;
    let height = 0;
    let stars = [];
    const particles = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      width = innerWidth;
      height = innerHeight;
      [sky, fire, constellation].forEach((canvas) => {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fireworksCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const amount = Math.min(180, Math.floor(width * height / 7500));
      stars = Array.from({ length: amount }, () => ({
        x: Math.random() * width, y: Math.random() * height, radius: Math.random() * 1.25 + .25,
        alpha: Math.random() * .55 + .12, phase: Math.random() * Math.PI * 2, speed: Math.random() * .012 + .003
      }));
    }
    window.addEventListener("resize", resize, { passive: true });
    resize();
    window.launchNewYearFirework = createFirework;
    window.addEventListener("pagehide", () => {
      delete window.launchNewYearFirework;
    }, { once: true });
    let frame = 0;
    function draw() {
      if (document.hidden || document.body.classList.contains("motion-paused")) {
        frame = requestAnimationFrame(draw);
        return;
      }
      ctx.clearRect(0, 0, width, height);
      const boost = document.body.classList.contains("midnight-near") ? 2 : 1;
      stars.forEach((star) => {
        star.phase += star.speed * boost;
        ctx.globalAlpha = star.alpha * (.56 + Math.sin(star.phase) * .44);
        ctx.fillStyle = Math.sin(star.phase * .7) > .82 ? "#efd49c" : "#e8edf8";
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      constellationCtx.clearRect(0, 0, width, height);
      if (document.body.classList.contains("is-forever")) {
        constellationCtx.strokeStyle = "rgba(232, 201, 138, .2)";
        constellationCtx.lineWidth = .65;
        for (let index = 0; index < stars.length; index += 4) {
          let nearest = -1;
          let nearestDistance = 125;
          for (let candidate = index + 1; candidate < stars.length; candidate += 1) {
            const dx = stars[index].x - stars[candidate].x;
            const dy = stars[index].y - stars[candidate].y;
            const distance = Math.hypot(dx, dy);
            if (distance < nearestDistance) {
              nearestDistance = distance;
              nearest = candidate;
            }
          }
          if (nearest < 0) continue;
          constellationCtx.beginPath();
          constellationCtx.moveTo(stars[index].x, stars[index].y);
          constellationCtx.lineTo(stars[nearest].x, stars[nearest].y);
          constellationCtx.stroke();
        }
      }
      fireworksCtx.clearRect(0, 0, width, height);
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += particle.gravity;
        particle.vx *= .99;
        particle.alpha -= particle.decay;
        if (particle.alpha <= 0 || particle.y > height + 20) {
          particles.splice(index, 1);
          continue;
        }
        fireworksCtx.globalAlpha = particle.alpha;
        fireworksCtx.fillStyle = particle.color;
        fireworksCtx.beginPath();
        if (particle.heart) {
          const size = particle.size;
          fireworksCtx.moveTo(particle.x, particle.y + size / 3);
          fireworksCtx.bezierCurveTo(particle.x - size, particle.y - size / 2, particle.x - size / 2, particle.y - size, particle.x, particle.y - size / 2);
          fireworksCtx.bezierCurveTo(particle.x + size / 2, particle.y - size, particle.x + size, particle.y - size / 2, particle.x, particle.y + size / 3);
          fireworksCtx.fill();
        } else {
          fireworksCtx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          fireworksCtx.fill();
        }
      }
      fireworksCtx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    window.addEventListener("pagehide", () => cancelAnimationFrame(frame), { once: true });

    function createFirework(x, y, count = 42) {
      if (reducedMotion.matches) return;
      const palette = ["#f4d99c", "#e5bc70", "#f7eee0", "#dba7b2", "#dce2ea"];
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3.9 + .7;
        particles.push({
          x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          gravity: .025 + Math.random() * .025, alpha: 1, decay: .007 + Math.random() * .012,
          size: Math.random() * 2.2 + .8, color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
      if (count > 55) {
        for (let index = 0; index < 9; index += 1) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 2.2 + .6;
          particles.push({
            x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
            gravity: .012, alpha: .9, decay: .0035, size: 5 + Math.random() * 3,
            color: "#e7b8c0", heart: true
          });
        }
      }
    }
    launchFirework = createFirework;
  }

  function initReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          if (entry.target.closest("#love-letter")) typeLetter();
        }
      });
    }, { threshold: .14 });
    $$(".reveal").forEach((element) => observer.observe(element));
  }

  function initNavigation() {
    const nav = $("#site-nav");
    const toggle = $("#menu-toggle");
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
    });
    $$("a", nav).forEach((link) => link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    }));
    $("#back-to-top").addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" }));
    $("#pause-motion").addEventListener("click", (event) => {
      const paused = document.body.classList.toggle("motion-paused");
      event.currentTarget.setAttribute("aria-pressed", String(paused));
      event.currentTarget.setAttribute("aria-label", paused ? "Resume animations" : "Pause animations");
      event.currentTarget.textContent = paused ? "▶" : "Ⅱ";
    });
    let pendingFrame = false;
    window.addEventListener("scroll", () => {
      if (pendingFrame) return;
      pendingFrame = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        $("#progress-bar").style.width = `${max > 0 ? Math.min(100, scrollY / max * 100) : 0}%`;
        $("#back-to-top").classList.toggle("is-visible", scrollY > 650);
        pendingFrame = false;
      });
    }, { passive: true });
  }

  function initModals() {
    $("#lightbox-close").addEventListener("click", () => closeDialog($("#lightbox")));
    $$(".modal-close", $("#message-modal")).forEach((button) => button.addEventListener("click", () => closeDialog($("#message-modal"))));
    $$(".modal-close", $("#envelope-modal")).forEach((button) => button.addEventListener("click", () => closeDialog($("#envelope-modal"))));
    $("#lightbox").addEventListener("click", (event) => {
      if (event.target === $("#lightbox")) closeDialog($("#lightbox"));
    });
    $("#message-modal").addEventListener("click", (event) => {
      if (event.target === $("#message-modal")) closeDialog($("#message-modal"));
    });
    $("#envelope-modal").addEventListener("click", (event) => {
      if (event.target === $("#envelope-modal")) closeDialog($("#envelope-modal"));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        [$("#lightbox"), $("#message-modal"), $("#envelope-modal")].forEach((dialog) => {
          if (!dialog.hidden) closeDialog(dialog);
        });
      }
      const activeDialog = [$("#lightbox"), $("#message-modal"), $("#envelope-modal")].find((dialog) => !dialog.hidden);
      if (event.key === "Tab" && activeDialog) {
        const focusable = $$("button:not(:disabled), a[href], input", activeDialog).filter((item) => !item.hidden);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function init() {
    initPasswordGate();
    setupPhotos();
    initIntro();
    initWrapped();
    initMemories();
    initLanterns();
    initBucketList();
    initPromises();
    initCountdown();
    initCapsule();
    initForever();
    initSecrets();
    initMusic();
    initCanvas();
    initReveal();
    initNavigation();
    initModals();
    $("#reveal-letter").addEventListener("click", revealLetter);
    if (todayInKualaLumpur() >= "2027-01-01") $("#countdown-replay").hidden = false;
  }

  document.addEventListener("DOMContentLoaded", init, { once: true });
})();
