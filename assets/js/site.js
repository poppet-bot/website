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
if (tocLinks.length > 0 && "IntersectionObserver" in window) {
  const linkById = new Map(tocLinks.map((link) => [decodeURIComponent(link.getAttribute("href").slice(1)), link]));
  const headings = [...linkById.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const setActive = (id) => {
    for (const [key, link] of linkById) {
      if (key === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };

  if (headings.length > 0) {
    setActive(headings[0].id);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        } else {
          const passed = headings.filter((h) => h.getBoundingClientRect().top <= 120);
          if (passed.length > 0) setActive(passed[passed.length - 1].id);
        }
      },
      { rootMargin: "-16px 0px -70% 0px", threshold: 0 }
    );
    for (const heading of headings) observer.observe(heading);
  }
}

// Interactive Dark Broadcast PVM monitor controls on the home page.
for (const pvm of document.querySelectorAll("[data-pvm]")) {
  const buttons = [...pvm.querySelectorAll("[data-pvm-input]")];
  const panels = [...pvm.querySelectorAll("[data-pvm-panel]")];
  const titleEl = pvm.querySelector("[data-pvm-title]");
  const badgeEl = pvm.querySelector("[data-pvm-badge]");
  const powerBtn = pvm.querySelector("[data-pvm-power]");

  const selectInput = (key) => {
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
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      if (pvm.classList.contains("is-off")) {
        pvm.classList.remove("is-off");
        if (powerBtn) powerBtn.setAttribute("aria-pressed", "true");
      }
      selectInput(button.dataset.pvmInput);
    });
  }

  if (powerBtn) {
    powerBtn.addEventListener("click", () => {
      const turningOff = !pvm.classList.contains("is-off");
      pvm.classList.toggle("is-off", turningOff);
      powerBtn.setAttribute("aria-pressed", String(!turningOff));
    });
  }

  const degaussBtn = pvm.querySelector("[data-pvm-degauss]");
  if (degaussBtn) {
    let degaussTimer;
    degaussBtn.addEventListener("click", () => {
      if (pvm.classList.contains("is-off")) return;
      pvm.classList.remove("is-degaussing");
      void pvm.offsetWidth;
      pvm.classList.add("is-degaussing");
      clearTimeout(degaussTimer);
      degaussTimer = setTimeout(() => pvm.classList.remove("is-degaussing"), 450);
    });
  }
}

// Cloudflare Web Analytics stays off until the visitor turns it on at /privacy/.
// The choice lives in localStorage as "on" or "off"; no saved choice means off.
// Production builds add the token meta tag, so other builds never load the beacon.
const analyticsToken = document.querySelector('meta[name="cf-beacon-token"]')?.content;
const beaconSelector = "script[data-cf-beacon]";

function analyticsEnabled() {
  try { return localStorage.getItem("analytics") === "on"; } catch { return false; }
}

function loadAnalytics() {
  if (!analyticsToken || document.querySelector(beaconSelector)) return;
  const script = document.createElement("script");
  script.src = "https://static.cloudflareinsights.com/beacon.min.js";
  script.dataset.cfBeacon = JSON.stringify({ token: analyticsToken });
  document.head.append(script);
}

if (analyticsEnabled()) loadAnalytics();

for (const control of document.querySelectorAll("[data-analytics-control]")) {
  const state = control.querySelector("[data-analytics-state]");
  const toggle = control.querySelector("[data-analytics-toggle]");
  const render = () => {
    const on = analyticsEnabled();
    state.textContent = on ? "Analytics is on in this browser." : "Analytics is off in this browser.";
    toggle.textContent = on ? "Turn analytics off" : "Turn analytics on";
  };

  toggle.addEventListener("click", () => {
    const turningOn = !analyticsEnabled();
    try {
      localStorage.setItem("analytics", turningOn ? "on" : "off");
    } catch {
      state.textContent = "Your browser blocked saving this choice, so analytics stays off.";
      return;
    }
    if (turningOn) {
      loadAnalytics();
    } else if (document.querySelector(beaconSelector)) {
      // Cloudflare documents no way to stop a running beacon, so reload the page without it.
      location.reload();
      return;
    }
    render();
  });

  render();
  control.hidden = false;
}
