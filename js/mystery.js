/* The mystery button: a tiny, visual take on a diffusion model.
   Pressing it scatters thousands of particles into random noise, then "denoises" them into a picture.
   Each particle's position is  target * (1 - noise) + randomSpot * noise,  with noise going 1 -> 0. */
(function mystery() {
  const button = $('mystery'), screen = $('diffusion'), canvas = $('particles');
  const ctx = canvas.getContext('2d', { alpha: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const BACKGROUND = 0xff1c1714;               // #14171c, stored as alpha-blue-green-red
  const STEPS = 50;                            // only for the on-screen counter
  const OPEN = 900, SCATTER = 800, DENOISE = 2600, CLOSE = 450;   // milliseconds

  let W, H, pixels, frame, count = 0, dot = 3;
  let fromX, fromY, toX, toY, noiseX, noiseY, pushX, pushY, delay, fromColor, toColor;
  let phase, phaseStart, sceneIndex, scenes, pending, request = 0, home = { x: 0, y: 0 };
  const mouse = { x: -9999, y: -9999 };

  const ease = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
  const clamp = t => Math.max(0, Math.min(1, t));
  const gaussian = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  /* ---------- what the noise turns into ---------- */
  function makeScenes() {
    const trips = [...places].sort(() => Math.random() - .5).slice(0, 3);
    return [
      { image: 'images/me.jpg', round: true, text: "That's me, made from random dots! I research diffusion models, a type of AI that works like this: it starts with random noise and cleans it up step by step." },
      ...trips.map(p => ({ image: PHOTO(p.cover), text: `A place I've been: ${p.name}` })),
      { words: ["LET'S", 'TALK'], text: "Thanks for visiting my website! Email me and let's chat.", contact: true },
    ];
  }

  // draw a scene small, and read back one particle per pixel: { x, y, color }
  async function sample(scene) {
    const side = Math.min(W * .9, H * .6), grid = W < 700 ? 130 : 210;
    const small = document.createElement('canvas');
    small.width = small.height = grid;
    const c = small.getContext('2d', { willReadFrequently: true });

    if (scene.image) {
      const img = new Image();
      img.src = scene.image;
      await img.decode();
      const crop = Math.min(img.width, img.height);
      if (scene.round) { c.beginPath(); c.arc(grid / 2, grid / 2, grid / 2, 0, 7); c.clip(); }
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, (img.width - crop) / 2, (img.height - crop) / 2, crop, crop, 0, 0, grid, grid);
    } else {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `bold ${grid * .34}px Georgia, serif`;
      scene.words.forEach((word, i) => {
        c.fillStyle = i ? '#e8674f' : '#f6f3ec';
        c.fillText(word, grid / 2, grid * (.32 + i * .36), grid * .98);
      });
    }

    const rgba = new Uint32Array(c.getImageData(0, 0, grid, grid).data.buffer);
    const cell = side / grid, left = (W - side) / 2, top = (H - side) * .36, points = [];
    for (let i = 0; i < rgba.length; i++) {
      if (rgba[i] >>> 24 < 128) continue;
      points.push({ x: left + (i % grid) * cell, y: top + Math.floor(i / grid) * cell, color: rgba[i] | 0xff000000 });
    }
    for (let i = points.length - 1; i > 0; i--) {          // shuffle, so neighbors come from everywhere
      const j = Math.floor(Math.random() * (i + 1));
      [points[i], points[j]] = [points[j], points[i]];
    }
    return { points, cell };
  }

  function setTargets({ points, cell }) {
    dot = Math.ceil(cell);
    for (let i = 0; i < count; i++) {
      const p = points[i % points.length];
      fromColor[i] = toColor[i];
      toColor[i] = p.color;
      toX[i] = p.x;
      toY[i] = p.y;
    }
  }

  /* ---------- setup ---------- */
  function resize() {
    W = canvas.width = innerWidth;
    H = canvas.height = innerHeight;
    frame = ctx.createImageData(W, H);
    pixels = new Uint32Array(frame.data.buffer);
  }
  function makeParticles() {
    count = W < 700 ? 130 * 130 : 210 * 210;
    [fromX, fromY, toX, toY, noiseX, noiseY, pushX, pushY, delay] = Array.from({ length: 9 }, () => new Float32Array(count));
    fromColor = new Uint32Array(count);
    toColor = new Uint32Array(count);
    const palette = [0xffecf3f6, 0xff4f67e8, 0xffd69a5b, 0xff6fc07c];   // cream, red, blue, green
    for (let i = 0; i < count; i++) {
      noiseX[i] = W / 2 + gaussian() * W * .27;
      noiseY[i] = H / 2 + gaussian() * H * .27;
      delay[i] = Math.random() * .35;
      toColor[i] = fromColor[i] = palette[i % 4];
    }
  }

  /* ---------- scenes ---------- */
  function setPhase(name) { phase = name; phaseStart = performance.now(); }

  async function show(i) {
    sceneIndex = i % scenes.length;
    const scene = scenes[sceneIndex], mine = ++request;
    $('diffusion-text').textContent = '';
    $('diffusion-email').hidden = true;
    pending = null;
    let next;
    try { next = await sample(scene); }
    // photos can't be read when index.html is opened straight from disk, so skip to the words
    catch { next = await sample(scenes[scenes.length - 1]); sceneIndex = scenes.length - 1; }
    if (mine === request && screen.open) pending = next;
  }
  function next() {
    if (phase !== 'settled') return;
    setPhase('scatter');
    show(sceneIndex + 1);
  }
  function settled() {
    setPhase('settled');
    $('diffusion-step').textContent = '';
    $('diffusion-text').textContent = scenes[sceneIndex].text;
    $('diffusion-email').hidden = !scenes[sceneIndex].contact;
  }

  /* ---------- one animation frame ---------- */
  function draw(now) {
    if (!screen.open) return;
    const t = now - phaseStart;

    // when a phase is done, move to the next one (noise waits until the next picture has loaded)
    if (phase === 'open' && t > OPEN || phase === 'scatter' && t > SCATTER) setPhase('noise');
    if (phase === 'noise' && pending) { setTargets(pending); pending = null; setPhase('denoise'); }
    if (phase === 'denoise' && (t > DENOISE || calm.matches)) settled();
    if (phase === 'close' && t > CLOSE) { screen.close(); return; }

    const time = Math.max(0, now - phaseStart);
    if (phase === 'denoise') {
      const step = Math.round(STEPS * clamp(time / DENOISE));
      $('diffusion-step').textContent = `Turning noise into a picture: step ${step} of ${STEPS}`;
    } else if (phase !== 'settled') $('diffusion-step').textContent = phase === 'close' ? '' : 'Starting with random noise';

    pixels.fill(BACKGROUND);
    const reach = W < 700 ? 60 : 95;
    for (let i = 0; i < count; i++) {
      // a slow wobble keeps the noise alive
      const nx = noiseX[i] + Math.sin(now * .0011 + i) * 14, ny = noiseY[i] + Math.cos(now * .0013 + i * 1.7) * 14;
      let x, y, mix = 1;
      if (phase === 'open') {
        const k = 1 - (1 - clamp(time / OPEN * 1.35 - delay[i])) ** 3;
        x = home.x + (nx - home.x) * k;
        y = home.y + (ny - home.y) * k;
      } else if (phase === 'noise') { x = nx; y = ny; }
      else if (phase === 'close') {
        const k = clamp(time / CLOSE) ** 2;
        x = fromX[i] + (home.x - fromX[i]) * k;
        y = fromY[i] + (home.y - fromY[i]) * k;
      } else {
        let noise = 0;
        if (phase === 'scatter') noise = ease(clamp(time / SCATTER * 1.35 - delay[i]));
        if (phase === 'denoise') { mix = ease(clamp(time / DENOISE * 1.35 - delay[i])); noise = 1 - mix; }
        x = toX[i] + (nx - toX[i]) * noise;
        y = toY[i] + (ny - toY[i]) * noise;
      }

      // the cursor shoves particles away, and they drift back
      if (phase !== 'close') {
        const dx = x + pushX[i] - mouse.x, dy = y + pushY[i] - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < reach * reach) {
          const d = Math.sqrt(d2) || 1, force = (1 - d / reach) * 11;
          pushX[i] += dx / d * force;
          pushY[i] += dy / d * force;
        }
        pushX[i] *= .93;
        pushY[i] *= .93;
        x += pushX[i];
        y += pushY[i];
        fromX[i] = x;                                    // remembered for the closing animation
        fromY[i] = y;
      }

      let color = toColor[i];
      if (mix < 1) {
        const a = fromColor[i], b = color, m = mix * 256 | 0;
        const channel = s => ((a >> s & 255) * (256 - m) + (b >> s & 255) * m >> 8) << s;
        color = 0xff000000 | channel(16) | channel(8) | channel(0);
      }
      const size = phase === 'settled' || mix > .9 && phase === 'denoise' ? dot : 2;
      const px = Math.round(x), py = Math.round(y);
      if (px < 0 || py < 0 || px + size > W || py + size > H) continue;
      for (let row = 0; row < size; row++) {
        const at = (py + row) * W + px;
        for (let col = 0; col < size; col++) pixels[at + col] = color;
      }
    }
    ctx.putImageData(frame, 0, 0);
    requestAnimationFrame(draw);
  }

  /* ---------- open, close, and input ---------- */
  function findHome() {
    const r = button.getBoundingClientRect();
    home = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  button.onclick = () => {
    $('intro').pause();
    findHome();
    resize();
    makeParticles();
    mouse.x = mouse.y = -9999;
    scenes = makeScenes();
    screen.showModal();
    setPhase(calm.matches ? 'noise' : 'open');
    show(0);
    requestAnimationFrame(draw);
  };
  function close() {
    if (phase === 'close') return;
    if (calm.matches) { screen.close(); return; }
    request++;
    $('diffusion-text').textContent = '';
    $('diffusion-email').hidden = true;
    findHome();
    setPhase('close');
  }
  $('diffusion-close').onclick = close;
  $('diffusion-next').onclick = next;
  canvas.onclick = next;
  screen.oncancel = e => { e.preventDefault(); close(); };
  screen.onpointermove = e => { mouse.x = e.clientX; mouse.y = e.clientY; };
  screen.onpointerleave = () => { mouse.x = mouse.y = -9999; };
  canvas.onpointerup = e => { if (e.pointerType !== 'mouse') mouse.x = mouse.y = -9999; };
  addEventListener('resize', () => {
    if (!screen.open || phase === 'close') return;
    resize();
    makeParticles();
    setPhase('noise');
    show(sceneIndex);
  });

  /* ---------- the button itself: its letters turn to noise, then resolve one by one ---------- */
  const label = $('mystery-label'), WORDS = label.textContent, NOISE = '#%&@$*+=<>/!01';
  let scrambling = 0;
  function scramble() {
    if (calm.matches || screen.open || scrambling) return;
    button.style.width = button.offsetWidth + 'px';          // so the pill doesn't jitter
    let solved = 0;
    scrambling = setInterval(() => {
      solved += .5;
      label.textContent = [...WORDS].map((letter, i) =>
        i < solved || letter === ' ' ? letter : NOISE[Math.floor(Math.random() * NOISE.length)]).join('');
      if (solved < WORDS.length) return;
      clearInterval(scrambling);
      scrambling = 0;
      button.style.width = '';
    }, 30);
  }
  button.onpointerenter = scramble;
  setInterval(() => { if (!document.hidden) scramble(); }, 7000);
})();

/* ---------- the round photo turns into the intro video, and back ---------- */
(function intro() {
  const meet = $('meet'), video = $('intro'), button = $('intro-play'), label = $('intro-label');
  const invite = label.textContent;
  let wanted = false;
  function start() {
    wanted = true;
    label.textContent = 'Loading…';
    video.play().catch(() => { if (wanted) stop(); });
  }
  function stop() {
    wanted = false;
    video.pause();
    video.controls = false;
    video.currentTime = 0;
    if (document.fullscreenElement === video) document.exitFullscreen();
    meet.classList.remove('playing');
    label.textContent = invite;
  }
  // only swap once there is something to show, so a slow connection never shows a black circle
  video.onplaying = () => {
    if (!wanted) return;
    meet.classList.add('playing');
    video.controls = true;
    label.textContent = 'Back to photo';
  };
  video.onended = stop;
  button.onclick = () => wanted ? stop() : start();
  $('intro-photo').onclick = () => { if (!wanted) start(); };
  meet.onpointerenter = () => { video.preload = 'auto'; };      // get a head start on loading
})();
