/* The mystery button: a small diffusion model (DDPM) that really adds and removes noise, pixel by pixel.
   Adding noise:    x = sqrt(a) * x + sqrt(1 - a) * random, until nothing but noise is left.
   Removing noise:  the standard DDPM sampling step, run backwards from pure noise to a picture.
   The one shortcut: a real model uses a neural network to guess the clean picture. Here we hand it the answer. */
(function mystery() {
  const button = $('mystery'), screen = $('diffusion'), canvas = $('diffusion-image');
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SIZE = canvas.width, STEPS = 30;
  const ADD_MS = 4, REMOVE_MS = 35;           // time per step
  const frame = ctx.createImageData(SIZE, SIZE);
  const x = new Float32Array(SIZE * SIZE * 4); // the picture being worked on: red, green, blue, (unused), from -1 to 1
  let scenes, sceneIndex, busy = false, run = 0;

  const gaussian = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const wait = ms => new Promise(done => setTimeout(done, ms));
  // how much of the picture is left after t steps: 1 at the start, 0 at the end (the "cosine schedule")
  const signal = t => t >= STEPS ? 0 : Math.cos(t / STEPS * Math.PI / 2) ** 2;

  /* ---------- the diffusion steps ---------- */
  // every step has the same shape: x = keep * x + pull * clean + spread * random
  function step(keep, pull, clean, spread) {
    for (let i = 0; i < x.length; i++) {
      if (i % 4 === 3) { frame.data[i] = 255; continue; }
      x[i] = keep * x[i] + (pull && pull * clean[i]) + (spread && spread * gaussian());
      frame.data[i] = (x[i] + 1) * 127.5;
    }
    ctx.putImageData(frame, 0, 0);
  }
  function addNoise(t) {
    const a = signal(t) / signal(t - 1);
    step(Math.sqrt(a), 0, null, Math.sqrt(1 - a));
  }
  function removeNoise(t, clean) {
    const now = signal(t), before = signal(t - 1), a = now / before, left = (1 - before) / (1 - now);
    step(Math.sqrt(a) * left, Math.sqrt(before) * (1 - a) / (1 - now), clean, Math.sqrt(left * (1 - a)));
  }

  /* ---------- what the noise turns into ---------- */
  function makeScenes() {
    const trips = [...places].sort(() => Math.random() - .5).slice(0, 3);
    return [
      { image: 'images/me.jpg', text: "That's me, made from random noise! I research diffusion models, a type of AI that works like this: it starts with random noise and cleans it up step by step." },
      ...trips.map(p => ({ image: PHOTO(p.cover), text: `A place I've been: ${p.name}` })),
      { words: ["LET'S", 'TALK'], text: "Thanks for visiting my website! Email me and let's chat.", contact: true },
    ];
  }

  // draw a scene off screen and return its pixels, from -1 to 1
  async function load(scene) {
    const c = new OffscreenCanvas(SIZE, SIZE).getContext('2d');
    if (scene.image) {
      const img = new Image();
      img.src = scene.image;
      await img.decode();
      const crop = Math.min(img.width, img.height);
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, (img.width - crop) / 2, (img.height - crop) / 2, crop, crop, 0, 0, SIZE, SIZE);
    } else {
      c.fillStyle = '#14171c';
      c.fillRect(0, 0, SIZE, SIZE);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `bold ${SIZE * .3}px Georgia, serif`;
      scene.words.forEach((word, i) => {
        c.fillStyle = i ? '#e8674f' : '#f6f3ec';
        c.fillText(word, SIZE / 2, SIZE * (.32 + i * .36), SIZE * .9);
      });
    }
    return Float32Array.from(c.getImageData(0, 0, SIZE, SIZE).data, v => v / 127.5 - 1);
  }

  /* ---------- noise up the current picture, then denoise into the next one ---------- */
  async function show(i) {
    const mine = ++run, stopped = () => mine !== run;      // closing the screen changes run
    busy = true;
    sceneIndex = i % scenes.length;
    $('diffusion-text').textContent = '';
    $('diffusion-email').hidden = true;
    // photos can't be read when index.html is opened straight from disk, so skip to the words
    const loading = load(scenes[sceneIndex]).catch(() => {
      if (!stopped()) sceneIndex = scenes.length - 1;
      return load(scenes[scenes.length - 1]);
    });

    for (let t = 1; t <= STEPS && !calm.matches; t++) {
      $('diffusion-step').textContent = `Adding noise: step ${t} of ${STEPS}`;
      addNoise(t);
      await wait(ADD_MS);
      if (stopped()) return;
    }
    const clean = await loading;
    if (stopped()) return;
    for (let t = STEPS; t > 0 && !calm.matches; t--) {
      $('diffusion-step').textContent = `Removing noise: step ${STEPS - t + 1} of ${STEPS}`;
      removeNoise(t, clean);
      await wait(REMOVE_MS);
      if (stopped()) return;
    }
    step(0, 1, clean, 0);                                  // the finished picture

    $('diffusion-step').textContent = '';
    $('diffusion-text').textContent = scenes[sceneIndex].text;
    $('diffusion-email').hidden = !scenes[sceneIndex].contact;
    busy = false;
  }

  /* ---------- open, close, and input ---------- */
  button.onclick = () => {
    $('intro').pause();
    scenes = makeScenes();
    x.fill(-.85);                                          // start from a dark, empty picture
    step(1, 0, null, 0);
    screen.showModal();
    show(0);
  };
  canvas.onclick = $('diffusion-next').onclick = () => { if (!busy) show(sceneIndex + 1); };
  $('diffusion-close').onclick = () => screen.close();
  screen.onclose = () => { run++; };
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
