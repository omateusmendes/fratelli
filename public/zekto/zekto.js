/* Primeira exibição por navegador/origem, persistida antes de iniciar. */
(() => {
  const initialized = new WeakSet();
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pending = new Set();
  const running = new Map();
  const memorySeen = new Set();
  const autoThemes = new Set();
  const watchedAncestors = new WeakSet();
  const defaultStorageKey = 'zekto.signature.seen.v1';
  let themeFrame;
  const themeObserver = new MutationObserver(scheduleThemes);
  function scheduleThemes() {
    cancelAnimationFrame(themeFrame);
    themeFrame = requestAnimationFrame(() => {
      for (const section of autoThemes) {
        if (!section.isConnected) autoThemes.delete(section);
        else updateTheme(section);
      }
    });
  }
  function updateTheme(section) {
    const explicit = section.dataset.zkTheme;
    if (explicit === 'light' || explicit === 'dark') {
      section.dataset.zkResolvedTheme = explicit;
      return;
    }
    // Composição de fundos sólidos transparentes, do elemento até a raiz.
    const layers = [];
    for (let node = section; node; node = node.parentElement) {
      const parts = getComputedStyle(node).backgroundColor.match(/[\d.]+/g)?.map(Number);
      if (parts?.length >= 3) layers.push([parts[0], parts[1], parts[2], parts[3] ?? 1]);
    }
    let rgb = [255, 255, 255];
    for (const layer of layers.reverse()) rgb = rgb.map((v,i) => layer[i] * layer[3] + v * (1-layer[3]));
    const linear = rgb.map(v => { v /= 255; return v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4; });
    const luminance = .2126*linear[0] + .7152*linear[1] + .0722*linear[2];
    const contrastInk = (luminance+.05)/(.005+.05);
    const contrastPaper = (.898+.05)/(luminance+.05);
    section.dataset.zkResolvedTheme = contrastPaper > contrastInk ? 'dark' : 'light';
  }
  function setupTheme(section) {
    updateTheme(section);
    autoThemes.add(section);
    // Observa só ancestrais: atualizar o próprio componente não cria recursão.
    for (let node = section.parentElement; node; node = node.parentElement) {
      if (watchedAncestors.has(node)) continue;
      watchedAncestors.add(node);
      themeObserver.observe(node, { attributes: true, attributeFilter: ['class','style','data-theme'] });
    }
  }
  function storageKey(section) { return section.dataset.zkStorageKey || defaultStorageKey; }
  function wasSeen(section) {
    const key = storageKey(section);
    try { return memorySeen.has(key) || localStorage.getItem(key) !== null; }
    catch { return true; } // Sem armazenamento: logo estática; evita repetir em todo reload.
  }
  function claim(section) {
    const key = storageKey(section);
    if (wasSeen(section)) return false;
    try { localStorage.setItem(key, '1'); memorySeen.add(key); return true; }
    catch { return false; }
  }
  function showStatic(section) {
    cancelAnimationFrame(running.get(section));
    running.delete(section);
    pending.delete(section);
    observer?.unobserve(section);
    paintAt(section, 2500);
    section.classList.add('is-static');
  }
  const matrixBase = '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -64 0 0 0 ';
  let observer;
  let instanceId = 0;

  // Também usado pela inspeção de quadros: a mesma função da execução real.
  function paintAt(section, milliseconds) {
    const matrix = section.querySelector('.zekto-signature__threshold');
    const progress = Math.max(0, Math.min(1, (milliseconds - 1500) / 1000));
    // A margem de 4% faz a máscara final ficar 100% branca, inclusive nas bordas.
    // Nenhum path é movido, substituído ou completado por um salto de estado.
    matrix.setAttribute('values', matrixBase + (64 * 1.04 * progress).toFixed(6));
  }

  function reveal(section) {
    // Grava ANTES de animar: até um reload no meio da escrita não repete.
    if (section.dataset.zkPreview !== 'true' && !claim(section)) return showStatic(section);
    section.classList.add('is-visible');
    pending.delete(section);
    observer?.unobserve(section);
    if (preference.matches) return showStatic(section);
    const started = performance.now();
    function frame(now) {
      if (!section.isConnected) { running.delete(section); return; }
      const elapsed = now - started;
      paintAt(section, elapsed);
      if (elapsed < 2500) running.set(section, requestAnimationFrame(frame));
      else running.delete(section); // Estado final retido pela mesma máscara.
    }
    running.set(section, requestAnimationFrame(frame));
  }

  function init(root = document, options = {}) {
    const sections = root.matches?.('[data-zekto-signature]')
      ? [root] : root.querySelectorAll('[data-zekto-signature]');
    sections.forEach((section) => {
      if (initialized.has(section)) return;
      initialized.add(section);
      setupTheme(section);
      if (options.preview) section.dataset.zkPreview = 'true';
      const prefix = `zk-signature-${++instanceId}`;
      const filter = section.querySelector('[data-zk-filter]');
      const mask = section.querySelector('[data-zk-mask]');
      filter.id = `${prefix}-filter`;
      mask.id = `${prefix}-mask`;
      section.querySelector('[data-zk-field]').setAttribute('filter', `url(#${filter.id})`);
      section.querySelector('.zekto-signature__art').setAttribute('mask', `url(#${mask.id})`);
      if (preference.matches || !('IntersectionObserver' in window)) {
        if (!options.preview) claim(section);
        return showStatic(section);
      }
      if (!options.preview && wasSeen(section)) return showStatic(section);
      observer ??= new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) reveal(entry.target); });
      }, { threshold: 0.5 });
      paintAt(section, 0);
      section.classList.add('is-ready');
      pending.add(section);
      observer.observe(section);
    });
  }

  preference.addEventListener?.('change', (event) => {
    if (!event.matches) return;
    [...pending].forEach(section => { if (section.dataset.zkPreview !== 'true') claim(section); showStatic(section); });
    [...running.keys()].forEach(showStatic);
  });
  // Uma aba que ainda aguardava viewport respeita a execução iniciada em outra aba.
  window.addEventListener('storage', (event) => {
    if (event.newValue === null) return;
    for (const section of [...pending, ...running.keys()]) {
      if (section.dataset.zkPreview !== 'true' && storageKey(section) === event.key) showStatic(section);
    }
  });
  window.addEventListener('resize', scheduleThemes, { passive: true });
  // O fundo computado no primeiro frame de uma transição ainda pode ser o antigo.
  window.addEventListener('transitionend', scheduleThemes, true);
  window.addEventListener('animationend', scheduleThemes, true);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', scheduleThemes);
  window.ZektoSignature = Object.freeze({ init, paintAt });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init(), { once: true });
  else init();
})();
