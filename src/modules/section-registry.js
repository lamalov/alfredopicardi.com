import { heroCopy, siteMeta } from "../../content/sections.js?v=20260612c";

export function renderSection(section) {
  if (section.type === "particleHero") return renderHero(section);
  if (section.type === "imageStatement") return renderImageStatement(section);
  return renderStatement(section);
}

function renderHero(section) {
  const element = document.createElement("section");
  element.className = "hero-sequence";
  element.dataset.sectionId = section.id;
  element.dataset.sectionType = section.type;
  element.setAttribute("aria-labelledby", "hero-heading");

  element.innerHTML = `
    <div class="hero-stage">
      <div class="portrait-canvas" aria-hidden="true"></div>
      <aside class="social-rail" aria-label="Social links">
        <a class="social-icon social-telegram" href="#" aria-label="Telegram"><span>tg</span></a>
        <a class="social-icon social-instagram" href="#" aria-label="Instagram"><span>ig</span></a>
        <a class="social-icon social-email" href="mailto:hello@alfredopicardi.com" aria-label="Email"><span>@</span></a>
      </aside>
      <header class="topbar" aria-label="Profile metadata">
        <span>${siteMeta.name}</span>
        ${siteMeta.roles.map((role) => `<span>${role}</span>`).join("")}
        <span>${siteMeta.status}</span>
      </header>

      <div class="hero-copy" aria-hidden="true">
        <div class="hero-layout hero-layout-a">
          ${heroCopy.blocks
            .map(
              (block, index) => `
                <section class="copy-block copy-block-${index + 1}" aria-label="${block.id}">
                  <div class="copy-roll">
                    ${block.lines.map((line) => renderRevealLine(line)).join("")}
                  </div>
                </section>
              `,
            )
            .join("")}
        </div>
      </div>

      <div class="hero-readable">
        <h1 id="hero-heading">${heroCopy.blocks[0].lines.map((line) => line.text).join(" ")}</h1>
        ${heroCopy.blocks
          .slice(1)
          .map((block) => `<p>${block.lines.map((line) => line.text).join(" ")}</p>`)
          .join("")}
      </div>

      <aside class="dev-panel" aria-label="Particle tuning controls"></aside>
    </div>
  `;

  return element;
}

function renderRevealLine(line) {
  const className = line.tone === "small" ? "copy-small" : `copy-line copy-${line.tone}`;
  return `<p class="reveal ${className}">${line.text}</p>`;
}

function renderStatement(section) {
  const element = document.createElement("section");
  element.className = "story-section statement-section";
  element.dataset.sectionId = section.id;
  element.dataset.sectionType = section.type;
  element.innerHTML = `
    <p class="section-kicker">${section.kicker}</p>
    <h2>${section.title}</h2>
    <p>${section.body}</p>
  `;
  return element;
}

function renderImageStatement(section) {
  const element = document.createElement("section");
  element.className = "story-section image-statement-section";
  element.dataset.sectionId = section.id;
  element.dataset.sectionType = section.type;
  element.innerHTML = `
    <div class="image-placeholder" aria-hidden="true"></div>
    <div>
      <p class="section-kicker">${section.label}</p>
      <h2>${section.title}</h2>
      <p>${section.body}</p>
    </div>
  `;
  return element;
}
