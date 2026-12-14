(function () {
  "use strict";

  const titleLine = document.querySelector(".collage-hero__title-line");
  const hero = titleLine.closest(".collage-hero");
  const tooltip = document.getElementById("announcements-tooltip");
  const announcements = tooltip.parentElement;
  const reopenTooltip = () => { tooltip.hidden = false; };
  announcements.addEventListener("pointerenter", reopenTooltip);
  announcements.addEventListener("focusin", reopenTooltip);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && tooltip.getClientRects().length) tooltip.hidden = true;
  });

  const secondLetter = document.createRange();
  secondLetter.setStart(titleLine.firstChild, 1);
  secondLetter.setEnd(titleLine.firstChild, 2);
  const finalLetter = document.createRange();
  const finalLetterIndex = titleLine.textContent.indexOf("н");
  finalLetter.setStart(titleLine.firstChild, finalLetterIndex);
  finalLetter.setEnd(titleLine.firstChild, finalLetterIndex + 1);

  function alignWatercolor() {
    const heroEdge = hero.getBoundingClientRect().left;
    const fadeStart = secondLetter.getBoundingClientRect().left - heroEdge;
    const lastLetter = finalLetter.getBoundingClientRect();
    const fadeEnd = lastLetter.left + lastLetter.width / 2 - heroEdge;
    hero.style.setProperty("--art-fade-start", `${fadeStart}px`);
    hero.style.setProperty("--art-fade-end", `${fadeEnd}px`);
  }

  alignWatercolor();
  document.fonts.ready.then(alignWatercolor);
  if ("ResizeObserver" in window) {
    new ResizeObserver(alignWatercolor).observe(hero);
  }

  if (document.body.dataset.eventState === "cancelled") return;

  const eventEnd = document.getElementById("event-end");
  const isPast = Date.now() >= Date.parse(eventEnd.dateTime);

  // При обновлении опубликованной страницы после встречи обновить и статические метаданные.
  if (isPast) {
    document.querySelectorAll("[data-event-open]").forEach((element) => { element.hidden = true; });
    document.querySelectorAll("[data-event-past]").forEach((element) => { element.hidden = false; });
    const contactLabel = document.getElementById("event-past-label");
    document.querySelector('.site-nav a[href="#signup"]').textContent = contactLabel.content.textContent;
  }

  const copy = document.querySelector(".collage-copy");
  const button = copy.querySelector(".copy-btn");
  const status = copy.querySelector(".copy-status");
  const message = document.querySelector("[data-copy-message]:not([hidden])");
  copy.hidden = false;

  button.addEventListener("click", async () => {
    const text = message.textContent.trim().replace(/\u00a0/g, " ");
    status.textContent = "";
    const copied = await copyMessage(text);
    status.textContent = copied ? button.dataset.success : button.dataset.error;
  });

  async function copyMessage(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Во встроенных браузерах Clipboard API может быть недоступен.
      }
    }

    const active = document.activeElement;
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.style.cssText = "position:fixed; inset:0 auto auto 0; opacity:0; pointer-events:none";
    document.body.append(field);
    field.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      active?.focus({ preventScroll: true });
    }
  }
})();
