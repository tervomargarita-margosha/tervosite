(() => {
  const guide = document.querySelector('.anxiety-guide');
  const disclosures = new Map();

  function addClose(panel, control, close) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'anxiety-close';
    button.textContent = 'Свернуть';
    button.addEventListener('click', () => {
      close();
      control.focus();
    });
    panel.querySelector('.anxiety-reading').append(button);
  }

  for (const group of guide.querySelectorAll('[data-techniques]')) {
    const controls = document.createElement('div');
    controls.className = 'anxiety-choices';
    const panels = document.createElement('div');
    group.append(controls, panels);
    let active = null;

    function select(item) {
      if (active) {
        active.control.setAttribute('aria-expanded', 'false');
        active.panel.hidden = true;
      }
      active = item;
      if (item) {
        item.control.setAttribute('aria-expanded', 'true');
        item.panel.hidden = false;
      }
    }

    for (const details of group.querySelectorAll(':scope > details')) {
      const summary = details.querySelector('summary');
      const panel = details.querySelector('.anxiety-panel');
      const control = document.createElement('button');
      control.type = 'button';
      control.className = summary.className;
      control.id = details.id;
      control.append(...summary.childNodes);
      panel.id = control.id + '-content';
      panel.hidden = true;
      control.setAttribute('aria-expanded', 'false');
      control.setAttribute('aria-controls', panel.id);
      const item = { control, panel };
      control.addEventListener('click', () => select(active === item ? null : item));
      addClose(panel, control, () => select(null));
      details.remove();
      controls.append(control);
      panels.append(panel);
      disclosures.set(control.id, { control, open: () => select(item) });
    }
  }

  for (const details of guide.querySelectorAll('details.anxiety-disclosure')) {
    const control = details.querySelector('summary');
    addClose(details.querySelector('.anxiety-panel'), control, () => { details.open = false; });
    disclosures.set(details.id, { control, open: () => { details.open = true; } });
  }

  const routine = guide.querySelector('[data-routine]');
  const steps = [...routine.querySelectorAll('.anxiety-step')];
  const total = steps.length - 1;
  const modes = routine.querySelector('.anxiety-modes');
  const stepGuide = routine.querySelector('.anxiety-step-guide');
  const counter = routine.querySelector('.anxiety-step-count');
  const progress = routine.querySelector('progress');
  const timing = routine.querySelector('.anxiety-timing');
  const navigation = routine.querySelector('.anxiety-step-nav');
  const back = routine.querySelector('[data-step="back"]');
  const next = routine.querySelector('[data-step="next"]');
  const restart = routine.querySelector('[data-step="restart"]');
  let index = 0;
  let full = false;

  function renderRoutine(moveFocus = false) {
    const complete = index === total;
    stepGuide.hidden = full;
    navigation.hidden = full;
    timing.hidden = complete;
    counter.textContent = complete ? `Все ${total} шагов пройдены` : `Шаг ${index + 1} из ${total}`;
    progress.max = total;
    progress.value = Math.min(index + 1, total);
    back.disabled = index === 0;
    next.hidden = complete;
    restart.hidden = !complete;
    for (const button of modes.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String((button.dataset.mode === 'full') === full));
    }
    steps.forEach((step, position) => { step.hidden = !full && position !== index; });
    if (moveFocus) {
      const heading = steps[index].querySelector('h5');
      heading.tabIndex = -1;
      heading.setAttribute('aria-describedby', counter.id);
      heading.focus({ preventScroll: true });
    }
  }

  counter.id = 'anxiety-step-count';
  modes.hidden = false;
  modes.addEventListener('click', (event) => {
    const button = event.target.closest('[data-mode]');
    if (!button) return;
    full = button.dataset.mode === 'full';
    renderRoutine();
  });
  back.addEventListener('click', () => { index -= 1; renderRoutine(true); });
  next.addEventListener('click', () => { index += 1; renderRoutine(true); });
  restart.addEventListener('click', () => { index = 0; renderRoutine(true); });
  renderRoutine();

  function revealHash(moveFocus = false) {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    const disclosure = disclosures.get(id) || disclosures.get(target?.closest('details')?.id);
    if (!disclosure) return;
    disclosure.open();
    const destination = disclosures.has(id) ? disclosure.control : target;
    if (moveFocus) {
      if (destination === target && destination.id === 'medical-warning') destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
    destination.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  guide.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    revealHash(true);
  });
  window.addEventListener('hashchange', () => revealHash());
  if (location.hash) window.addEventListener('load', () => revealHash(), { once: true });
})();
