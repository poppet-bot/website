if (navigator.clipboard) {
  for (const button of document.querySelectorAll(".copy-button")) {
    let reset;
    button.hidden = false;
    button.addEventListener("click", async () => {
      const code = button.closest(".code-block").querySelector("pre code");
      try {
        await navigator.clipboard.writeText(code.textContent.trimEnd());
        button.textContent = "Copied";
        button.dataset.state = "copied";
      } catch {
        button.textContent = "Copy failed";
        delete button.dataset.state;
      }
      clearTimeout(reset);
      reset = setTimeout(() => {
        button.textContent = "Copy";
        delete button.dataset.state;
      }, 2000);
    });
  }
}

// Each shell shortcode holds one block per shell. Show the reader's chosen
// shell everywhere on the page and remember it for later pages.
const shellGroups = [...document.querySelectorAll(".shell-variants")].map((group) => [...group.querySelectorAll(":scope > .code-block")]);

// bash blocks also work in zsh, so a zsh reader sees bash where a group has no zsh block.
const shellFallbacks = { zsh: "bash" };

function showShell(lang) {
  for (const blocks of shellGroups) {
    const shown = [lang, shellFallbacks[lang]].find((candidate) => blocks.some((block) => block.dataset.lang === candidate));
    if (!shown) continue;
    for (const block of blocks) {
      block.hidden = block.dataset.lang !== shown;
    }
  }
}

for (const blocks of shellGroups) {
  const labels = blocks.map((block) => block.querySelector(".code-header > span"));
  for (const [index, block] of blocks.entries()) {
    const switcher = document.createElement("div");
    switcher.className = "shell-switch";
    switcher.setAttribute("role", "group");
    switcher.setAttribute("aria-label", "Shell");
    for (const [optionIndex, option] of blocks.entries()) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = labels[optionIndex].textContent;
      button.setAttribute("aria-pressed", String(option === block));
      button.addEventListener("click", () => {
        showShell(option.dataset.lang);
        try { localStorage.setItem("shell", option.dataset.lang); } catch {}
        option.querySelector('.shell-switch [aria-pressed="true"]').focus();
      });
      switcher.append(button);
    }
    labels[index].replaceWith(switcher);
  }
}

let savedShell = null;
try { savedShell = localStorage.getItem("shell"); } catch {}
showShell(savedShell || "bash");

// Highlight the current section in the desktop "On this page" table of contents.
const tocLinks = [...document.querySelectorAll(".docs-toc .table-of-contents a[href^='#']")];
if (tocLinks.length > 0) {
  const linkById = new Map(tocLinks.map((link) => [decodeURIComponent(link.getAttribute("href").slice(1)), link]));
  const headings = [...linkById.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  let activeId = "";
  const setActive = (id) => {
    if (id === activeId) return;
    activeId = id;
    for (const [key, link] of linkById) {
      if (key === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };

  if (headings.length > 0) {
    const marker = 120;
    const updateActive = () => {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      // At (or past) the page end, always prefer the last heading — short final
      // sections never reach the usual marker line under IntersectionObserver.
      if (scrollBottom >= docHeight - 4) {
        setActive(headings[headings.length - 1].id);
        return;
      }
      let current = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= marker) current = heading.id;
        else break;
      }
      setActive(current);
    };

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        updateActive();
      });
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }
}

// Interactive Dark Broadcast PVM monitor controls on the home page.
for (const pvm of document.querySelectorAll("[data-pvm]")) {
  const buttons = [...pvm.querySelectorAll("[data-pvm-input]")];
  const panels = [...pvm.querySelectorAll("[data-pvm-panel]")];
  const titleEl = pvm.querySelector("[data-pvm-title]");
  const badgeEl = pvm.querySelector("[data-pvm-badge]");
  const powerBtn = pvm.querySelector("[data-pvm-power]");

  const heroMascot = pvm.querySelector(".hero-mascot");
  const stageMascot = pvm.querySelector(".pvm-mascot-xl");
  const mascotCaption = pvm.querySelector(".pvm-mascot-caption");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const clearMascotAnimations = () => {
    for (const el of [heroMascot, stageMascot, mascotCaption]) {
      if (!el) continue;
      for (const anim of el.getAnimations()) anim.cancel();
    }
  };

  const flyMascotToStage = () => {
    if (!heroMascot || !stageMascot || reduceMotion.matches) {
      pvm.classList.add("is-mascot");
      pvm.classList.remove("is-mascot-flying");
      return;
    }

    const from = heroMascot.getBoundingClientRect();
    const to = stageMascot.getBoundingClientRect();
    if (from.width < 1 || to.width < 1) {
      pvm.classList.add("is-mascot");
      return;
    }

    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const scale = from.width / to.width;

    clearMascotAnimations();
    pvm.classList.add("is-mascot", "is-mascot-flying");

    const move = stageMascot.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
          filter: "drop-shadow(0 0 6px rgb(255 180 138 / 0.3))",
        },
        {
          transform: "translate(0, 0) scale(1)",
          filter: "drop-shadow(0 0 14px rgb(255 180 138 / 0.4))",
        },
      ],
      { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" }
    );
    heroMascot.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 180, easing: "ease-out", fill: "forwards" }
    );
    if (mascotCaption) {
      mascotCaption.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 300, delay: 240, easing: "ease-out", fill: "both" }
      );
    }
    move.finished.then(() => pvm.classList.remove("is-mascot-flying")).catch(() => {
      pvm.classList.remove("is-mascot-flying");
    });
  };

  const selectInput = (key) => {
    const wasMascot = pvm.classList.contains("is-mascot");
    const nowMascot = key === "pet";

    for (const button of buttons) {
      button.setAttribute("aria-selected", String(button.dataset.pvmInput === key));
    }
    for (const panel of panels) {
      const active = panel.dataset.pvmPanel === key;
      panel.setAttribute("aria-hidden", String(!active));
      if (active) {
        if (titleEl && panel.dataset.title) titleEl.textContent = panel.dataset.title;
        if (badgeEl && panel.dataset.badge) badgeEl.textContent = panel.dataset.badge;
      }
    }

    if (nowMascot) {
      if (!wasMascot) flyMascotToStage();
      else pvm.classList.add("is-mascot");
    } else {
      clearMascotAnimations();
      pvm.classList.remove("is-mascot", "is-mascot-flying");
    }
  };

  let powerTimer;
  const powerBusy = () => pvm.classList.contains("is-powering-off") || pvm.classList.contains("is-powering-on");

  const setPowered = (on, { animate = true } = {}) => {
    clearTimeout(powerTimer);
    pvm.classList.remove("is-powering-off", "is-powering-on");

    if (!animate || reduceMotion.matches) {
      pvm.classList.toggle("is-off", !on);
      if (powerBtn) powerBtn.setAttribute("aria-pressed", String(on));
      return;
    }

    if (on) {
      pvm.classList.remove("is-off");
      void pvm.offsetWidth;
      pvm.classList.add("is-powering-on");
      if (powerBtn) powerBtn.setAttribute("aria-pressed", "true");
      powerTimer = setTimeout(() => pvm.classList.remove("is-powering-on"), 500);
      return;
    }

    pvm.classList.add("is-powering-off");
    if (powerBtn) powerBtn.setAttribute("aria-pressed", "false");
    powerTimer = setTimeout(() => {
      pvm.classList.add("is-off");
      pvm.classList.remove("is-powering-off");
    }, 560);
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (powerBusy()) return;
      if (pvm.classList.contains("is-off")) setPowered(true);
      selectInput(button.dataset.pvmInput);
    });
  }

  if (powerBtn) {
    powerBtn.addEventListener("click", () => {
      if (powerBusy()) return;
      setPowered(pvm.classList.contains("is-off"));
    });
  }

  const degaussBtn = pvm.querySelector("[data-pvm-degauss]");
  if (degaussBtn) {
    let degaussTimer;
    degaussBtn.addEventListener("click", () => {
      if (pvm.classList.contains("is-off") || powerBusy()) return;
      pvm.classList.remove("is-degaussing");
      void pvm.offsetWidth;
      pvm.classList.add("is-degaussing");
      clearTimeout(degaussTimer);
      degaussTimer = setTimeout(() => pvm.classList.remove("is-degaussing"), 450);
    });
  }
}
