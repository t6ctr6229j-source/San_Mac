(() => {
  const section = document.querySelector('.service-story');
  const backdrop = section?.querySelector('.story-art');
  const canvas = backdrop?.querySelector('canvas');
  const context = canvas?.getContext('2d', { alpha: false });
  if (!context) return;

  const chapters = [...section.querySelectorAll('.service')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 800px)');
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const ease = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };

  const steel = ['#597c9f', '#293f59', '#142c43', '#314c6b'];
  const ink = ['#335b80', '#20344e', '#142943', '#527da5'];
  const gold = ['#e9c789', '#80613a', '#4b3529', '#c39861'];
  const themes = [
    { near: '#395f87', far: '#122941', edge: '#9dc7ed', dust: '#95bedf' },
    { near: '#8b6038', far: '#382e37', edge: '#f0d19a', dust: '#f4c985' },
    { near: '#456989', far: '#17314a', edge: '#d3b176', dust: '#e5c494' }
  ];

  function prism(faces, front, back, colors, etched = []) {
    const last = front.length - 1;
    faces.push({ points: front, colors, tone: 0, etched });
    faces.push({ points: back, colors, tone: 2 });
    front.forEach((point, index) => {
      const next = index === last ? 0 : index + 1;
      faces.push({ points: [point, front[next], back[next], back[index]], colors, tone: index % 2 ? 3 : 1 });
    });
  }

  function slab(faces, x, y, z, width, height, depth, colors, etched = []) {
    const rectangle = (level) => [
      [x - width / 2, level, z - depth / 2],
      [x + width / 2, level, z - depth / 2],
      [x + width / 2, level, z + depth / 2],
      [x - width / 2, level, z + depth / 2]
    ];
    prism(faces, rectangle(y + height), rectangle(y), colors, etched);
  }

  function documentStack() {
    const faces = [];
    for (let index = 0; index < 5; index++) {
      const x = (index - 2) * .45;
      const y = -.82 + index * .32;
      const z = (2 - index) * .18;
      const markings = [
        [[x - .68, y + .091, z - .44], [x + .24, y + .091, z - .44]]
      ];
      for (let row = 0; row < 7; row++) {
        const offset = z - .26 + row * .091;
        const length = [.83, .67, .73, .45, .72, .62, .5][row];
        markings.push([[x - .67, y + .091, offset], [x - .67 + length, y + .091, offset]]);
      }
      slab(faces, x, y, z, 1.72, .09, 1.28, index === 4 ? gold : steel, markings);
    }
    return faces;
  }

  function strategyBlocks() {
    const faces = [];
    const levels = [[.2, .47, .23], [.49, .85, .62], [.75, 1.50, 1.11], [1.01, 1.94, 1.39]];
    levels.forEach((row, i) => row.forEach((height, j) => {
      const x = (i - 1.5) * .58;
      const z = (j - 1) * .57;
      slab(faces, x, -1.02, z, .43, height, .41, j === 1 ? gold : ink);
    }));
    slab(faces, 0, -1.16, 0, 2.47, .08, 1.9, steel);
    return faces;
  }

  function contractMark() {
    const faces = [];
    const pieces = [
      { points: [[-1.08,-.78],[-.75,-.78],[-.75,.48],[-1.08,.82]], colors: steel },
      { points: [[.71,.82],[1.06,.82],[1.06,-.78],[.71,-.78]], colors: steel },
      { points: [[-.75,.49],[.66,-.78],[.25,-.78],[-.75,.02]], colors: gold },
      { points: [[-.21,.12],[.71,.82],[.71,.37],[.08,-.16]], colors: ink }
    ];
    pieces.forEach(({ points, colors }) => {
      prism(faces, points.map(([x, y]) => [x, y, .20]), points.map(([x, y]) => [x, y, -.34]), colors);
    });
    slab(faces, 0, -1.17, 0, 2.48, .09, 1.07, ink);
    return faces;
  }

  const models = [documentStack(), strategyBlocks(), contractMark()];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frame = 0;
  let needsPaint = true;
  let lastPosition = -1;
  let lastTravel = -1;

  function projector(index, position, travel) {
    const mobile = compact.matches;
    const size = mobile ? Math.min(width * .36, height * .32) : Math.min(width * .215, height * .405);
    const angles = [1.02, -.68, -.42];
    const anglesY = [.61, .52, .26];
    const motion = position - index;
    const yaw = angles[index] + motion * .65 + (travel - index * .24) * .75;
    const pitch = anglesY[index] - motion * .14 + travel * .09;
    const sinYaw = Math.sin(yaw);
    const cosYaw = Math.cos(yaw);
    const sinPitch = Math.sin(pitch);
    const cosPitch = Math.cos(pitch);
    const centerX = width * (mobile ? .53 : .718) + motion * size * .29;
    const centerY = height * (mobile ? .305 : .47) + motion * size * -.25;
    const scale = size * (1.01 - .16 * Math.min(1, Math.abs(motion)));

    return ([x, y, z]) => {
      const horizontal = x * cosYaw + z * sinYaw;
      const distance = z * cosYaw - x * sinYaw;
      const vertical = y * cosPitch - distance * sinPitch;
      const depth = y * sinPitch + distance * cosPitch;
      const perspective = 4.85 / (4.85 - depth);
      return { x: centerX + horizontal * scale * perspective, y: centerY - vertical * scale * perspective, depth };
    };
  }

  function line(from, to) {
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.stroke();
  }

  function drawStage(index, position, travel, opacity) {
    const theme = themes[index];
    const project = projector(index, position, travel);
    const mobile = compact.matches;
    const focalX = width * (mobile ? .65 : .77);
    const focalY = height * (mobile ? .31 : .43);
    context.save();
    context.globalAlpha = opacity;

    const atmosphere = context.createRadialGradient(focalX, focalY, 8, focalX, focalY, Math.max(width * .57, height * .65));
    atmosphere.addColorStop(0, theme.near);
    atmosphere.addColorStop(.52, theme.far);
    atmosphere.addColorStop(1, '#071727');
    context.fillStyle = atmosphere;
    context.fillRect(0, 0, width, height);

    context.lineWidth = .65;
    for (let index = -8; index <= 8; index++) {
      const coordinate = index * .34;
      context.strokeStyle = theme.edge + (index === 0 ? '68' : '26');
      line(project([coordinate, -1.19, -3.1]), project([coordinate, -1.19, 3.1]));
      line(project([-3.1, -1.19, coordinate]), project([3.1, -1.19, coordinate]));
    }

    for (let index = 0; index < 30; index++) {
      const fraction = index / 29;
      const offsetX = index * 79 % 29 / 29;
      const x = width * ((mobile ? .14 : .40) + .58 * offsetX) - travel * 90 * fraction;
      const y = height * (.08 + .71 * (index * 137 % 31 / 31)) + travel * 52 * fraction;
      context.fillStyle = theme.dust + (index % 5 === 0 ? 'a0' : '45');
      context.fillRect(x, y, index % 4 === 0 ? 2 : 1, index % 4 === 0 ? 2 : 1);
    }

    const projectedFaces = models[index].map((face) => {
      const points = face.points.map(project);
      const depth = points.reduce((sum, point) => sum + point.depth, 0) / points.length;
      return { ...face, points, depth };
    }).sort((a, b) => a.depth - b.depth);

    for (const face of projectedFaces) {
      const first = face.points[0];
      const opposite = face.points[2];
      const gradient = context.createLinearGradient(first.x, first.y, opposite.x, opposite.y);
      gradient.addColorStop(0, face.colors[face.tone]);
      gradient.addColorStop(.86, face.colors[(face.tone + 1) % 4]);
      context.fillStyle = gradient;
      context.strokeStyle = theme.edge + (face.tone === 0 ? 'b8' : '57');
      context.lineWidth = face.tone === 0 ? 1.12 : .72;
      context.beginPath();
      context.moveTo(first.x, first.y);
      face.points.slice(1).forEach(({ x, y }) => context.lineTo(x, y));
      context.closePath();
      context.fill();
      context.stroke();

      for (const [from, to] of face.etched || []) {
        context.strokeStyle = face.colors === gold ? '#ffe4aeae' : '#c9e6ff7f';
        context.lineWidth = .75;
        line(project(from), project(to));
      }
    }
    context.restore();
  }

  function measureCanvas() {
    const box = backdrop.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.55);
    if (box.width === width && box.height === height && ratio === pixelRatio) return;
    width = box.width;
    height = box.height;
    pixelRatio = ratio;
    canvas.width = Math.max(1, Math.round(width * pixelRatio));
    canvas.height = Math.max(1, Math.round(height * pixelRatio));
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    needsPaint = true;
  }

  function render() {
    frame = 0;
    if (reducedMotion.matches) return;
    const story = section.getBoundingClientRect();
    if (story.top > window.innerHeight || story.bottom < 0) return;
    measureCanvas();
    if (!width || !height) return;
    const stickyTop = parseFloat(getComputedStyle(backdrop).top) || 0;
    const focus = stickyTop + height * (compact.matches ? .76 : .53);
    const centers = chapters.map((chapter) => {
      const box = chapter.getBoundingClientRect();
      return box.top + box.height * (compact.matches ? .63 : .42);
    });
    const first = clamp((focus - centers[0]) / (centers[1] - centers[0]));
    const second = clamp((focus - centers[1]) / (centers[2] - centers[1]));
    const position = first + second;
    const travel = clamp((window.innerHeight - story.top) / (story.height + window.innerHeight));
    if (!needsPaint && Math.abs(lastPosition - position) < .001 && Math.abs(lastTravel - travel) < .001) return;
    needsPaint = false;
    lastPosition = position;
    lastTravel = travel;
    const base = Math.min(1, Math.floor(position));
    const mix = ease((position - base - .14) / .72);
    drawStage(base, position, travel, 1);
    if (mix > 0) drawStage(base + 1, position, travel, mix);
    backdrop.dataset.scene = String(base + (mix >= .5 ? 2 : 1));
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function setMotionPreference() {
    section.classList.toggle('story-motion', !reducedMotion.matches);
    needsPaint = true;
    schedule();
  }

  new ResizeObserver(schedule).observe(section);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  compact.addEventListener('change', schedule);
  reducedMotion.addEventListener('change', setMotionPreference);
  setMotionPreference();
})();
