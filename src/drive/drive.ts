type Light = [number, number, number, number, string];
type Still = { cam: number; base: number };
type Four = [number, number, number, number];

// how long the road is, up to the last stop
export const END = 11130;

/** Draws the drive and the project pictures. Returns a function that stops it all. */
export function startDrive(): () => void {
  const stop = new AbortController();
  const on = (type: string, fn: () => void, more: AddEventListenerOptions = {}) =>
    window.addEventListener(type, fn, { signal: stop.signal, ...more });
  let raf = 0;
  let cv = document.getElementById('c') as HTMLCanvasElement,
    c = cv.getContext('2d')!,
    still: Still | null = null;
  // older phones can't draw rounded corners
  if (!c.roundRect)
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) {
      this.rect(x, y, w, h);
    };
  const trip = document.getElementById('trip')!,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W = 0,
    H = 0,
    S = 1,
    cam = 0,
    x = 0,
    tgt = 0,
    T = 0,
    lights: Light[] = [],
    hop = 0;
  const mix = (a: number, b: number, t: number) => a + (b - a) * t,
    cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    ss = (a: number, b: number, v: number) => {
      v = cl((v - a) / (b - a));
      return v * v * (3 - 2 * v);
    };
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
    blend = (from: string, to: string, t: number) => {
      const a = hex(from),
        b = hex(to);
      return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})`;
    };
  const F = (v: string | CanvasGradient) => (c.fillStyle = v),
    R = (x: number, y: number, w: number, h: number, k: string) => {
      F(k);
      c.fillRect(x, y, w, h);
    },
    C = (x: number, y: number, r: number, k: string) => {
      F(k);
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    },
    P = (k: string | CanvasGradient, ...p: number[]) => {
      F(k);
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1]);
      c.fill();
    },
    RR = (x: number, y: number, w: number, h: number, r: number, k: string) => {
      F(k);
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    },
    L = (k: string, w: number, ...p: number[]) => {
      c.strokeStyle = k;
      c.lineWidth = w;
      c.beginPath();
      for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1]);
      c.stroke();
    },
    E = (x: number, y: number, a: number, b: number, k: string) => {
      F(k);
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, 7);
      c.fill();
    };
  const rnd = (n: number) => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  const lit = (x: number, y: number, w: number, h: number, k = '#ffd98a') => lights.push([x, y, w, h, k]);
  const tx = (s: string, x: number, y: number, z: number, k: string, w = 650, al: CanvasTextAlign = 'center') => {
    F(k);
    c.font = `${w} ${z}px O,sans-serif`;
    c.textAlign = al;
    c.fillText(s, x, y);
  };
  // sky by place
  const SKY: [number, string, string][] = [
    [0, '#ff9d5c', '#ffe2ae'],
    [1200, '#59bfe6', '#d9f3ec'],
    [2700, '#3fa9dd', '#d5f0f0'],
    [3700, '#86c5e2', '#fdeabf'],
    [4350, '#e9b9a0', '#ffe0a6'],
    [4800, '#f27f55', '#ffd79b'],
    [6000, '#4a3f86', '#ff9c86'],
    [7400, '#6d8797', '#ccd8d6'],
    [8500, '#6b93ad', '#dfe3d2'],
    [9300, '#7d86b5', '#f7c3a4'],
    [10100, '#1b2a5e', '#7a6fa8'],
    [11200, '#0c1535', '#34468a'],
  ];
  const sky = (v: number) => {
    let i = 0;
    while (i < SKY.length - 2 && v > SKY[i + 1][0]) i++;
    const a = SKY[i],
      b = SKY[i + 1],
      t = cl((v - a[0]) / (b[0] - a[0]));
    return [blend(a[1], b[1], t), blend(a[2], b[2], t)];
  };
  const SEA = 5150,
    LAND = 7150,
    BR = 8560;
  const road = (v: number) => {
    let y = 0;
    if (v > 4750 && v < 7450) y -= 250 * ss(4750, 5500, v) * (1 - ss(6700, 7450, v));
    if (v > BR && v < BR + 380) y -= 62 * Math.sin(((v - BR) / 380) * Math.PI);
    return y;
  };
  // trees
  function palm(x: number, h: number, s = 1) {
    c.strokeStyle = '#8a5a3c';
    c.lineWidth = 11 * s;
    c.beginPath();
    c.moveTo(x, 0);
    c.quadraticCurveTo(x + 8 * s, -h * 0.5, x + 26 * s, -h);
    c.stroke();
    const a = x + 26 * s,
      sw = Math.sin(T * 1.1 + x) * 4;
    for (let i = 0; i < 8; i++) {
      const g = -Math.PI * (i / 7) + (i < 4 ? 0.35 : -0.35) * 0.4,
        dx = Math.cos(g) * 82 * s,
        dy = Math.sin(g) * 46 * s;
      F(i % 2 ? '#1f8a55' : '#2ba867');
      c.beginPath();
      c.moveTo(a, -h);
      c.quadraticCurveTo(a + dx * 0.6, -h + dy - 22 * s, a + dx + sw, -h + dy + 38 * s);
      c.quadraticCurveTo(a + dx * 0.45, -h + dy + 4 * s, a, -h);
      c.fill();
    }
    C(a - 6 * s, -h + 9 * s, 8 * s, '#c98a3a');
    C(a + 9 * s, -h + 11 * s, 8 * s, '#a96d2b');
  }
  function tree(x: number, h: number, r: number, a: string, b: string, d?: string) {
    P('#6b4433', x - 7, 0, x - 4, -h, x + 4, -h, x + 8, 0);
    L('#6b4433', 5, x, -h * 0.7, x - r * 0.45, -h - r * 0.1);
    C(x, -h - r * 0.55, r, a);
    C(x - r * 0.75, -h - r * 0.1, r * 0.68, a);
    C(x + r * 0.75, -h - r * 0.15, r * 0.7, a);
    C(x - r * 0.25, -h - r * 0.8, r * 0.62, b);
    C(x - r * 0.85, -h - r * 0.3, r * 0.4, b);
    if (d)
      for (let i = 0; i < 16; i++)
        C(x + (rnd(i + x) - 0.5) * r * 2.4, -h - r * 0.4 + (rnd(i * 3 + x) - 0.5) * r * 1.5, 4.5, d);
  }
  function lamp(x: number) {
    R(x - 3, -175, 6, 175, '#22303c');
    P('#22303c', x - 11, -205, x + 11, -205, x + 7, -175, x - 7, -175);
    R(x - 6, -201, 12, 22, '#e8eef0');
    P('#22303c', x - 13, -205, x, -219, x + 13, -205);
    lights.push([x, -190, 46, 0, 'glow']);
  }
  // Bengaluru
  function shops(x: number) {
    const k: [string, string, number, number][] = [
      ['#e8573f', '#fff1d6', 150, 170],
      ['#f2b632', '#17664a', 120, 225],
      ['#3b8fc2', '#fff', 165, 150],
      ['#e7879a', '#7c2340', 130, 200],
    ];
    let a = x;
    k.forEach(([w, s, b, h], i) => {
      R(a, -h, b, h, w);
      R(a + b - 18, -h, 18, h, '#0002');
      R(a - 3, -h - 8, b + 6, 10, '#fff6e4');
      for (let q = 0; q < 2; q++)
        for (let r = 0; r < (h > 190 ? 2 : 1); r++) {
          const X = a + 18 + q * (b / 2 - 8),
            Y = -h + 22 + r * 48;
          R(X, Y, 32, 34, '#26405a');
          R(X, Y, 32, 7, '#fff8');
          lit(X, Y, 32, 34);
        }
      R(a + 8, -78, b - 26, 20, s);
      R(a + 12, -56, b - 34, 56, '#2b2a35');
      for (let j = 0; j < 5; j++)
        C(a + 24 + j * 17, -10 - rnd(j + i) * 6, 8, ['#f29a2e', '#e5483c', '#7bbf4a'][(j + i) % 3]);
      for (let j = 0; j < Math.floor((b - 10) / 16); j++)
        P(j % 2 ? '#fff' : s, a + j * 16 + 4, -58, a + j * 16 + 20, -58, a + j * 16 + 20, -44, a + j * 16 + 4, -44);
      a += b + 6;
    });
  }
  function kid(X: number, k: string, h: string, b: number, t: number) {
    C(X, -52 - b, 12, h);
    F('#1d1720');
    c.beginPath();
    c.arc(X, -55 - b, 12.5, Math.PI, 0);
    c.fill();
    if (t) RR(X - 13, -56 - b, 7, 24, 3, '#1d1720');
    RR(X - 12, -40 - b, 24, 30, 7, k);
    R(X - 8, -12 - b, 6, 12 + b, '#2b2a35');
    R(X + 2, -12 - b, 6, 12 + b, '#2b2a35');
  }
  function cane(x: number, n: number) {
    for (let i = 0; i < n; i++) {
      const X = x + i * 17 + rnd(i + x) * 9,
        h = 95 + rnd(i * 3 + x) * 60,
        w = Math.sin(T * 1.3 + X * 0.02) * 7;
      L(i % 3 ? '#8fae4a' : '#b0a24f', 5, X, 0, X + w * 0.5, -h);
      c.strokeStyle = i % 2 ? '#3fa05a' : '#5bb867';
      c.lineWidth = 4;
      for (let j = 0; j < 3; j++) {
        const y = -h * (0.55 + j * 0.22),
          d = (i + j) % 2 ? 1 : -1;
        c.beginPath();
        c.moveTo(X + w * 0.4, y);
        c.quadraticCurveTo(X + d * 16 + w, y - 30, X + d * 34 + w * 1.4, y - 6);
        c.stroke();
      }
    }
  }
  function college(x: number) {
    R(x, -215, 470, 215, '#f3dcb4');
    R(x + 440, -215, 30, 215, '#d9b983');
    R(x - 6, -226, 482, 13, '#c2563c');
    for (let r = 0; r < 2; r++)
      for (let i = 0; i < 8; i++) {
        if ((i > 2 && i < 5) || (i > 4 && !r)) continue;
        const X = x + 18 + i * 55,
          Y = -196 + r * 92;
        R(X, Y, 34, 52, '#fff');
        R(X + 4, Y + 4, 26, 44, '#3c7f96');
        P('#fff5', X + 4, Y + 4, X + 20, Y + 4, X + 4, Y + 28);
        lit(X + 4, Y + 4, 26, 44);
      }
    RR(x + 306, -203, 156, 70, 4, '#17427e');
    tx('Institution’s', x + 384, -174, 18, '#fff', 700);
    tx('Innovation Council', x + 384, -150, 15.5, '#fff', 650);
    c.save();
    c.translate(0, 20);
    L('#6b4433', 5, x + 350, -246, x + 350, -322);
    {
      const f = Math.sin(T * 3 + 1) * 4;
      F('#17427e');
      c.beginPath();
      c.moveTo(x + 353, -320);
      c.quadraticCurveTo(x + 395, -331 + f, x + 446, -320 + f);
      c.lineTo(x + 446, -272 + f);
      c.quadraticCurveTo(x + 395, -283 + f, x + 353, -272);
      c.fill();
      tx('IIC', x + 399, -290 + f * 0.6, 28, '#fff', 800);
    }
    c.restore();
    R(x + 168, -262, 134, 262, '#fbeccb');
    P('#c2563c', x + 152, -262, x + 235, -318, x + 318, -262);
    C(x + 235, -281, 11, '#fbeccb');
    for (let i = 0; i < 4; i++) {
      R(x + 178 + i * 34, -170, 13, 170, '#fff');
      R(x + 187 + i * 34, -170, 4, 170, '#0001');
    }
    R(x + 172, -180, 126, 11, '#e3cb9c');
    R(x + 212, -78, 46, 78, '#7a3527');
    RR(x + 172, -246, 126, 56, 3, '#7a3527');
    tx('PES College of', x + 235, -223, 14.5, '#fff', 700);
    tx('Engineering', x + 235, -203, 14.5, '#fff', 700);
    L('#6b4433', 5, x + 500, 0, x + 500, -205);
    const f = Math.sin(T * 3) * 4;
    F('#ffc928');
    c.beginPath();
    c.moveTo(x + 503, -203);
    c.quadraticCurveTo(x + 560, -215 + f, x + 640, -203 + f);
    c.lineTo(x + 640, -150 + f);
    c.quadraticCurveTo(x + 560, -162 + f, x + 503, -150);
    c.fill();
    tx('Hacksprint 5.0', x + 571, -171 + f * 0.6, 17, '#1b2238', 750);
    const kids: [string, string, number][] = [
      ['#2f6fb5', '#8a5434', 0],
      ['#e5483c', '#a4683f', 1],
      ['#17935a', '#6d3f27', 0],
      ['#7b4fa0', '#8a5434', 1],
      ['#f08a2c', '#a4683f', 0],
    ];
    kids.forEach(([k, h, t], i) => kid(x + 345 + i * 52, k, h, Math.abs(Math.sin(T * 2.6 + i * 1.4)) * 7, t));
  }
  function zakti(x: number) {
    P('#0f5a5c', x + 290, -372, x + 338, -346, x + 338, 0, x + 290, 0);
    R(x, -372, 290, 372, '#17807f');
    for (let r = 0; r < 8; r++)
      for (let q = 0; q < 7; q++) {
        const X = x + 11 + q * 39.5,
          Y = -360 + r * 39;
        if (r > 0 && r < 5 && q > 0 && q < 6) continue;
        R(X, Y, 34, 31, rnd(r * 7 + q) > 0.55 ? '#a6e3d6' : '#5fbdb4');
        if (rnd(r * 5 + q) > 0.4) lit(X, Y, 34, 31);
      }
    RR(x + 44, -326, 204, 154, 5, '#fff');
    tx('Zakti Innovation Labs', x + 146, -300, 16.5, '#0f5a5c', 750);
    R(x + 60, -190, 172, 2.5, '#1b2238');
    for (let i = 0; i < 7; i++) {
      const h = 20 + (Math.sin(T * 0.9 + i * 0.9) * 0.5 + 0.5) * 30 + i * 5;
      R(x + 64 + i * 24, -190 - h, 17, h, i == 6 ? '#ff7a45' : '#59b7b0');
    }
    R(x + 106, -62, 82, 62, '#0a3c3e');
    R(x + 145, -62, 4, 62, '#a6e3d6');
    R(x + 96, -70, 102, 9, '#fff');
  }
  function board(x: number) {
    R(x + 50, -130, 13, 130, '#5a4a42');
    R(x + 290, -130, 13, 130, '#5a4a42');
    RR(x - 6, -298, 366, 176, 5, '#3a2f38');
    R(x + 4, -288, 346, 156, '#fff6ea');
    const k = cl(Math.sin(T * 1.2) * 2 + 1);
    c.font = '600 23px O';
    const a = c.measureText('I’m fine, I just ').width;
    tx('I’m fine, I just', x + 26, -232, 23, '#1b2238', 600, 'left');
    c.globalAlpha = k;
    const m = c.measureText('haven’t slept').width;
    RR(x + 20, -213, m + 12, 38, 5, '#ffb39c');
    c.globalAlpha = 1;
    tx('haven’t slept', x + 26, -185, 23, '#1b2238', 600, 'left');
    tx('since Sunday.', x + 36 + m, -185, 23, '#1b2238', 600, 'left');
    tx('A made-up example', x + 26, -148, 14, '#75636b', 500, 'left');
  }
  let pen: { s: Four; tr: number[][] } = { s: [2.2, 2.7, 0, 0], tr: [] };
  const pf = ([a, b, u, v]: Four): Four => {
    const G = 500,
      l = 62,
      d = a - b,
      m = l * (3 - Math.cos(2 * d));
    return [
      u,
      v,
      (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * l * (v * v + u * u * Math.cos(d))) / m,
      (2 * Math.sin(d) * (2 * u * u * l + 2 * G * Math.cos(a) + v * v * l * Math.cos(d))) / m,
    ];
  };
  const pstep = (h: number) => {
    const s = pen.s,
      k = (q: Four, w: number) => s.map((e, i) => e + q[i] * w) as Four,
      a = pf(s),
      b = pf(k(a, h / 2)),
      d = pf(k(b, h / 2)),
      e = pf(k(d, h));
    pen.s = s.map((v, i) => v + (h / 6) * (a[i] + 2 * b[i] + 2 * d[i] + e[i])) as Four;
    const l = 62;
    pen.tr.push([l * Math.sin(pen.s[0]) + l * Math.sin(pen.s[1]), l * Math.cos(pen.s[0]) + l * Math.cos(pen.s[1])]);
    if (pen.tr.length > 90) pen.tr.shift();
  };
  function iisc(x: number) {
    const g = '#cfc4ae',
      d = '#a99c84';
    R(x, -175, 430, 175, g);
    R(x, -184, 430, 11, d);
    for (let i = 0; i < 9; i++) {
      if (i == 4) continue;
      const X = x + 14 + i * 46;
      R(X, -150, 32, 52, '#5b5247');
      F('#5b5247');
      c.beginPath();
      c.arc(X + 16, -64, 16, Math.PI, 0);
      c.fill();
      R(X, -64, 32, 64, '#5b5247');
      R(X, -150, 32, 5, '#efe7d6');
      lit(X, -150, 32, 52);
    }
    R(x + 172, -330, 86, 330, '#dcd2bd');
    R(x + 240, -330, 18, 330, d);
    R(x + 164, -338, 102, 12, d);
    R(x + 182, -386, 66, 50, '#dcd2bd');
    R(x + 234, -386, 14, 50, d);
    P('#8b7d64', x + 174, -386, x + 215, -424, x + 256, -386);
    C(x + 211, -296, 19, '#fff');
    L('#1b2238', 3, x + 211, -296, x + 211, -309);
    L('#1b2238', 3, x + 211, -296, x + 220, -292);
    for (const y of [-255, -200]) (R(x + 196, y, 30, 38, '#5b5247'), lit(x + 196, y, 30, 38));
    F('#3f382f');
    c.beginPath();
    c.arc(x + 211, -60, 22, Math.PI, 0);
    c.fill();
    R(x + 189, -60, 44, 60, '#3f382f');
    for (let i = 0; i < 4; i++) R(x + 150 - i * 8, -4 - (3 - i) * 5 + 0, 122 + i * 16, 5, '#efe7d6');

    const X = x + 560,
      Y = -190,
      l = 62,
      [a, b] = pen.s;
    L('#1b2238', 7, X - 86, 0, X - 18, Y - 4, X + 18, Y - 4, X + 86, 0);
    c.lineCap = 'round';
    for (let i = 1; i < pen.tr.length; i++) {
      c.globalAlpha = (i / pen.tr.length) * 0.8;
      L('#e5483c', 3.5, X + pen.tr[i - 1][0], Y + pen.tr[i - 1][1], X + pen.tr[i][0], Y + pen.tr[i][1]);
    }
    c.globalAlpha = 1;
    const u = X + l * Math.sin(a),
      v = Y + l * Math.cos(a),
      e = u + l * Math.sin(b),
      f = v + l * Math.cos(b);
    L('#1b2238', 5, X, Y, u, v, e, f);
    C(X, Y, 6, '#1b2238');
    C(u, v, 9, '#ffd23e');
    C(e, f, 14, '#e5483c');
    C(e - 4, f - 4, 4, '#fff9');
  }
  // Dublin
  function chimneys(x: number, b: number) {
    for (const X of [x, x + 70]) {
      for (let i = 0; i < 9; i++) {
        const w = 30 - i * 1.1;
        R(X - w / 2, b - (i + 1) * 36, w, 36.5, i < 5 ? '#c9c3ba' : i % 2 ? '#d8443a' : '#f5efe6');
        R(X + w / 2 - 6, b - (i + 1) * 36, 6, 36.5, '#0002');
      }
      for (let k = 0; k < 4; k++) {
        c.globalAlpha = 0.35 - k * 0.07;
        C(X + 12 + k * 22 + Math.sin(T * 0.5 + k) * 5, b - 338 - k * 17, 12 + k * 7, '#fff');
      }
      c.globalAlpha = 1;
    }
  }
  function ucd(x: number) {
    R(x - 150, -196, 326, 196, '#d9d5ca');
    R(x + 150, -196, 26, 196, '#b9b5aa');
    R(x - 156, -204, 338, 11, '#f0ede4');
    for (let q = 0; q < 3; q++) {
      const Y = -180 + q * 60;
      for (let i = 0; i < 7; i++) {
        if (q == 2 && i > 1 && i < 5) continue;
        const X = x - 140 + i * 41;
        R(X, Y, 33, 42, '#3a6076');
        R(X, Y, 33, 12, '#6f9db3');
        if (rnd(q * 7 + i + 3) > 0.35) lit(X, Y, 33, 42);
      }
      R(x - 150, Y + 48, 300, 4, '#c3bfb3');
    }
    R(x - 68, -72, 136, 72, '#24485c');
    for (let i = 1; i < 4; i++) R(x - 68 + i * 34 - 1.5, -72, 3, 72, '#a9d3e2');
    R(x - 80, -82, 160, 11, '#f0ede4');
    R(x - 90, -212, 6, 16, '#6b7480');
    R(x + 84, -212, 6, 16, '#6b7480');
    RR(x - 122, -290, 244, 80, 5, '#12407a');
    R(x - 122, -218, 244, 8, '#f2b632');
    tx('UCD', x, -250, 38, '#fff', 800);
    tx('University College Dublin', x, -227, 17, '#fff', 650);
    kid(x + 102, '#2f6fb5', '#e3b48f', 0, 0);
    kid(x + 140, '#d9782f', '#a4683f', 0, 1);
    const X = x + 260;
    P('#e6e3da', X - 13, -262, X + 13, -262, X + 24, 0, X - 24, 0);
    P('#b7b5ad', X + 4, -262, X + 13, -262, X + 24, 0, X + 8, 0);
    P('#f3f0e8', X - 62, -315, X - 34, -368, X + 34, -368, X + 62, -315, X + 34, -255, X - 34, -255);
    P('#cfccc3', X + 34, -368, X + 62, -315, X + 34, -255, X + 14, -315);
    P('#dedbd2', X - 34, -255, X - 14, -315, X + 14, -315, X + 34, -255);
    P('#fff', X - 34, -368, X + 34, -368, X + 14, -315, X - 14, -315);
    RR(x + 335, -262, 300, 206, 9, '#1b2238');
    RR(x + 344, -253, 282, 188, 4, '#f7fbff');
    R(x + 478, -56, 14, 56, '#1b2238');
    R(x + 440, -6, 90, 6, '#1b2238');
    const t = ((T * 0.16) % 1) * 1.25;
    for (let r = 0; r < 3; r++) {
      const Y = -222 + r * 54;
      C(x + 366, Y, 11, ['#2f6fb5', '#17935a', '#e5483c'][r]);
      for (let i = 0; i < 22; i++) {
        const u = i / 22;
        if (u > t) break;
        const X = x + 390 + i * 10 + rnd(i + r * 30) * 5;
        if (r == 2 && i > 8 && i < 14) continue;
        if (r == 2 && i > 14 && i < 19) {
          R(X - 4, Y - 7, 11, 14, '#ff7a45');
          continue;
        }
        C(X, Y, 3.6, '#8f9bb0');
      }
    }
    if (t > 0.45) tx('Left the page', x + 496, -90, 12.5, '#1b2238', 650);
    if (t > 0.8) tx('Pasted', x + 577, -90, 12.5, '#b8420f', 650);
  }
  function bridge(x: number) {
    R(x - 10, -4, 400, 500, '#2c5a70');
    for (let i = 0; i < 7; i++) R(x + 10 + ((i * 71 + T * 9) % 340), 22 + (i % 3) * 14, 44, 3, '#7fb0c0');
    c.strokeStyle = '#f4f6f2';
    c.lineWidth = 10;
    c.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20,
        X = x + u * 380,
        Y = 8 - 62 * Math.sin(u * Math.PI);
      i ? c.lineTo(X, Y) : c.moveTo(X, Y);
    }
    c.stroke();
    c.lineWidth = 3;
    for (let i = 0; i <= 26; i++) {
      const u = i / 26,
        X = x + u * 380,
        Y = 4 - 62 * Math.sin(u * Math.PI);
      L('#f4f6f2', 3, X, Y, X, Y - 34);
    }
    c.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      c.lineTo(x + u * 380, -31 - 62 * Math.sin(u * Math.PI));
    }
    c.strokeStyle = '#f4f6f2';
    c.lineWidth = 5;
    c.stroke();
    for (const u of [0.12, 0.5, 0.88]) {
      const X = x + u * 380,
        Y = -31 - 62 * Math.sin(u * Math.PI);
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(X - 34, Y);
      c.quadraticCurveTo(X, Y - 120, X + 34, Y);
      c.stroke();
      RR(X - 7, Y - 88, 14, 20, 3, '#fff3c4');
      lights.push([X, Y - 78, 46, 0, 'glow']);
    }
  }
  function houses(x: number) {
    const D = ['#d9412f', '#f2b632', '#1f6f8f', '#2c8a57', '#7b3f8c'],
      B = ['#a4513f', '#b8634b', '#93483a', '#ad5a45', '#9c4d3d'];
    for (let i = 0; i < 5; i++) {
      const X = x + i * 152,
        h = [318, 340, 318, 332, 318][i];
      R(X, -h, 150, h, B[i]);
      R(X + 138, -h, 12, h, '#0002');
      for (let j = 0; j < 26; j++) R(X + rnd(j + i * 40) * 130, -h + rnd(j * 7 + i) * h, 11, 4, '#ffffff18');
      R(X - 2, -h - 8, 154, 10, '#e7dfd2');
      R(X + 20, -h - 42, 34, 36, B[(i + 1) % 5]);
      for (let k = 0; k < 3; k++) R(X + 22 + k * 11, -h - 54, 7, 13, '#c9764e');
      const q = [
        [62, 54],
        [62, 64],
        [54, 60],
      ];
      for (let r = 0; r < 3; r++)
        for (let k = 0; k < 2; k++) {
          if (r == 2 && k == 1) continue;
          const w = 38,
            Y = -h + 22 + r * 92,
            hh = [54, 68, 66][r],
            Z = X + 18 + k * 68;
          R(Z - 4, Y - 5, w + 8, hh + 10, '#efe6d8');
          R(Z, Y, w, hh, '#2c3e52');
          R(Z, Y + hh / 2 - 1.5, w, 3, '#efe6d8');
          R(Z + w / 2 - 1, Y, 2, hh, '#efe6d8');
          if (rnd(i * 7 + r * 3 + k) > 0.25) lit(Z, Y, w, hh);
        }
      const Z = X + 82;
      R(Z - 7, -112, 58, 112, '#efe6d8');
      R(Z, -98, 44, 98, D[i]);
      R(Z + 6, -90, 14, 34, '#0002');
      R(Z + 24, -90, 14, 34, '#0002');
      R(Z + 6, -46, 14, 34, '#0002');
      R(Z + 24, -46, 14, 34, '#0002');
      C(Z + 22, -52, 3.5, '#ffe08a');
      F('#efe6d8');
      c.beginPath();
      c.arc(Z + 22, -108, 30, Math.PI, 0);
      c.fill();
      F('#24384b');
      c.beginPath();
      c.arc(Z + 22, -108, 23, Math.PI, 0);
      c.fill();
      for (let k = 1; k < 5; k++)
        L(
          '#efe6d8',
          2,
          Z + 22,
          -108,
          Z + 22 + Math.cos((-Math.PI * k) / 5) * 23,
          -108 + Math.sin((-Math.PI * k) / 5) * 23,
        );
      lights.push([Z + 22, -108, 23, 0, 'fan']);
      R(Z - 10, -6, 64, 6, '#d6cdbd');
    }
  }
  function microsoft(x: number) {
    P('#4d5a66', x + 262, -234, x + 304, -214, x + 304, 0, x + 262, 0);
    R(x, -234, 262, 234, '#e4e9ec');
    for (let q = 0; q < 4; q++) {
      const Y = -222 + q * 41;
      R(x + 10, Y, 242, 29, '#3f7f9e');
      for (let i = 0; i < 6; i++) {
        const X = x + 10 + i * 40.5;
        if (rnd(q * 6 + i) > 0.55) R(X, Y, 38, 29, '#79b8cf');
        R(X + 38, Y, 2.5, 29, '#e4e9ec');
        if (rnd(q * 4 + i * 3) > 0.4) lit(X, Y, 38, 29);
      }
    }
    RR(x + 30, -290, 202, 48, 4, '#fff');
    R(x + 60, -243, 6, 10, '#789');
    R(x + 196, -243, 6, 10, '#789');
    tx('Microsoft', x + 131, -256, 31, '#4a4f55', 650);
    R(x + 88, -54, 86, 54, '#24485c');
    R(x + 129, -54, 4, 54, '#a9d3e2');
    R(x + 78, -62, 106, 9, '#fff');
    const a = 'How’s AEGIS going?';
    c.font = '600 17px O';
    const m = c.measureText(a).width;
    RR(x + 40, -206, m + 28, 38, 8, '#fff');
    P('#fff', x + 60, -170, x + 82, -170, x + 60, -154);
    tx(a, x + 54, -181, 17, '#1b2238', 600, 'left');
  }
  // what the navigation app sees
  function tag(x: number, y: number, w: number, h: number, t: string) {
    L('#ff8a4c', 4, x, y, x + w, y, x + w, y + h, x, y + h, x, y - 2);
    c.font = '650 17px O';
    const m = c.measureText(t).width;
    R(x - 2, y - 29, m + 20, 29, '#ff8a4c');
    tx(t, x + 8, y - 9, 17, '#1b2238', 650, 'left');
  }
  function street(x: number) {
    const w = Math.sin(T * 2.2),
      wx = x + Math.sin(T * 0.35) * 14;
    C(wx + 30, -128, 15, '#e2b08d');
    P('#7a4526', wx + 14, -126, wx + 17, -144, wx + 34, -148, wx + 46, -136, wx + 44, -129, wx + 26, -133);
    RR(wx + 12, -111, 36, 56, 9, '#d9b23c');
    L('#33415f', 11, wx + 24, -58, wx + 22 + w * 10, -2);
    L('#33415f', 11, wx + 36, -58, wx + 38 - w * 10, -2);
    RR(wx + 42, -84, 18, 24, 3, '#8e3d5b');
    tag(x - 12, -158, 88, 162, 'Person, ahead');
    const b = x + 200;
    for (const X of [b, b + 92]) {
      c.strokeStyle = '#1b2238';
      c.lineWidth = 5;
      c.beginPath();
      c.arc(X, -30, 29, 0, 7);
      c.stroke();
      for (let i = 0; i < 4; i++)
        L(
          '#8b95a8',
          1.5,
          X + Math.cos(i * 0.785) * 27,
          -30 + Math.sin(i * 0.785) * 27,
          X - Math.cos(i * 0.785) * 27,
          -30 - Math.sin(i * 0.785) * 27,
        );
    }
    L('#1f8a9c', 6, b, -30, b + 30, -76, b + 80, -76, b + 42, -30, b, -30);
    L('#1f8a9c', 6, b + 30, -76, b + 42, -30);
    L('#1f8a9c', 6, b + 92, -30, b + 76, -92, b + 92, -96);
    L('#1b2238', 7, b + 18, -84, b + 40, -84);
    tag(b - 38, -108, 168, 112, 'Bicycle, on the right');
    const p = x + 420;
    R(p, -190, 9, 190, '#5b6574');
    RR(p - 24, -230, 58, 50, 6, '#2459b8');
    tx('BUS', p + 5, -198, 20, '#fff', 800);
    tag(p - 34, -240, 78, 244, 'Post, far right');
  }
  function chemist(x: number) {
    R(x, -268, 250, 268, '#e9e2d2');
    R(x + 232, -268, 18, 268, '#0002');
    R(x - 4, -278, 258, 12, '#cfc5b0');
    for (let i = 0; i < 3; i++) {
      const X = x + 22 + i * 74;
      R(X - 4, -246, 50, 72, '#fff');
      R(X, -242, 42, 64, '#2c3e52');
      R(X, -211, 42, 3, '#fff');
      lit(X, -242, 42, 64);
    }
    R(x + 8, -158, 220, 28, '#1c7a4b');
    tx('Pharmacy', x + 118, -137, 19, '#fff', 700);
    R(x + 14, -126, 146, 126, '#143a33');
    R(x + 172, -126, 54, 126, '#1c7a4b');
    R(x + 180, -118, 38, 64, '#a9d8c9');
    c.strokeStyle = '#7dffb8';
    c.lineWidth = 4;
    c.beginPath();
    const o = (T * 60) % 146;
    for (let i = 0; i <= 146; i += 2) {
      const u = (i % 73) / 73,
        y =
          u > 0.4 && u < 0.46
            ? (-30 * (u - 0.4)) / 0.06
            : u >= 0.46 && u < 0.54
              ? -30 + (48 * (u - 0.46)) / 0.08
              : u >= 0.54 && u < 0.6
                ? 18 - (18 * (u - 0.54)) / 0.06
                : 0;
      const Y = -66 + y;
      if (Math.abs(i - o) < 5 || i == 0) c.moveTo(x + 14 + i, Y);
      else c.lineTo(x + 14 + i, Y);
    }
    c.stroke();
    const g = Math.sin(T * 3) > -0.4 ? '#2fdc7f' : '#1c9a58';
    R(x + 262, -214, 18, 54, g);
    R(x + 244, -196, 54, 18, g);
    R(x + 250, -190, 12, 5, '#1b2238');
  }
  function next(x: number) {
    R(x, -250, 11, 250, '#c3ccd6');
    RR(x - 14, -268, 214, 62, 7, '#ffd23e');
    tx('Next stop', x + 93, -229, 30, '#1b2238', 750);
    RR(x - 14, -198, 214, 46, 7, '#fff');
    tx('Your team?', x + 93, -168, 23, '#1b2238', 650);
    R(x + 80, -70, 130, 9, '#c3ccd6');
    R(x + 90, -62, 7, 62, '#c3ccd6');
    R(x + 192, -62, 7, 62, '#c3ccd6');
    lights.push([x, 0, 0, 0, 'sign']);
  }
  function auto() {
    // stand on both wheels, so the auto follows the bridge
    const back = road(x + 20),
      front = road(x + 116),
      y = (back + front) / 2,
      up = 11 * cl(-y / 12) * (x > BR - 130 && x < BR + 380 ? 1 : 0),
      fly = cl(-y / 120) * (x > 4700 && x < 7500 ? 1 : 0),
      sl = Math.atan((front - back) / 96) * (x < LAND + 400 ? 0.6 : 1),
      b = calm ? 0 : Math.sin(T * (fly > 0.3 ? 2 : 15)) * (fly > 0.3 ? 7 : cl(Math.abs(tgt - x) / 20) * 1.2);
    if (fly < 0.6) {
      c.globalAlpha = 0.25 * (1 - fly);
      c.save();
      c.translate(x + 66, y - up + 5);
      c.rotate(sl);
      E(0, 0, 82, 8, '#000');
      c.restore();
      c.globalAlpha = 1;
    }
    c.save();
    c.translate(x + 66, y - up + b - hop);
    c.rotate(sl);
    c.translate(-66, 0);
    const G = '#17935a',
      GD = '#0e6b41',
      Y = '#ffc928',
      YD = '#e2a414';
    if (fly > 0) {
      c.save();
      c.translate(52, -62);
      c.scale(1, fly);
      P('#fff', -6, 0, 24, 0, -34, 64, -62, 64);
      P('#dfe7ee', 24, 0, 30, 3, -28, 68, -34, 64);
      c.restore();
    }
    P('#4a2f28', 12, -92, 96, -92, 112, -36, 10, -36);
    RR(18, -54, 36, 30, 5, '#7c2340'); // inside
    F('#171219');
    c.beginPath();
    c.moveTo(74, -84);
    c.quadraticCurveTo(62, -74, 64, -50);
    c.quadraticCurveTo(70, -42, 78, -48);
    c.lineTo(84, -70);
    c.fill();
    C(84, -73, 11.5, '#a9693f');
    F('#171219');
    c.beginPath();
    c.arc(83, -77, 12, Math.PI * 0.95, Math.PI * 2.02);
    c.fill();
    c.beginPath();
    c.arc(77, -74, 8, 0, 7);
    c.fill();
    RR(71, -61, 24, 34, 8, '#d12f6e');
    L('#a9693f', 6, 86, -50, 104, -46);
    F(G);
    c.beginPath();
    c.moveTo(-2, -14);
    c.lineTo(-4, -50);
    c.quadraticCurveTo(-2, -56, 6, -56);
    c.lineTo(14, -56);
    c.lineTo(20, -32);
    c.lineTo(94, -32);
    c.lineTo(104, -54);
    c.lineTo(122, -52);
    c.quadraticCurveTo(138, -40, 136, -14);
    c.closePath();
    c.fill();
    P(GD, -2, -14, -2, -24, 136, -24, 136, -14);
    R(22, -30, 70, 4, Y);
    F(Y);
    c.beginPath();
    c.moveTo(-4, -54);
    c.lineTo(2, -96);
    c.quadraticCurveTo(6, -110, 24, -111);
    c.lineTo(88, -111);
    c.quadraticCurveTo(100, -110, 106, -98);
    c.lineTo(100, -92);
    c.lineTo(20, -92);
    c.lineTo(15, -54);
    c.closePath();
    c.fill();
    P(YD, 20, -92, 100, -92, 104, -97, 18, -97);
    L('#1b2238', 4, 102, -96, 121, -52);
    P('#c9f0f799', 100, -92, 118, -53, 104, -53, 96, -92);
    RR(126, -46, 10, 11, 4, '#fff6c9');
    R(-9, -24, 8, 8, '#e5483c');
    for (const X of [20, 116]) {
      const a = x / 17;
      if (X == 116) P(GD, 96, -22, 134, -22, 138, -6, 132, -6, 126, -16, 104, -16);
      C(X, -3, 17, '#1d1c26');
      C(X, -3, 9, '#dfe3ea');
      for (let i = 0; i < 3; i++)
        L('#777f92', 2.5, X, -3, X + Math.cos(a + i * 2.1) * 9, -3 + Math.sin(a + i * 2.1) * 9);
      C(X, -3, 3, '#777f92');
    }
    if (fly > 0) {
      c.save();
      c.translate(-8, -40);
      c.scale(fly, fly);
      R(-10, -3, 12, 6, '#1b2238');
      const r = Math.abs(Math.sin(T * 22)) * 40 + 6;
      E(-11, 0, 4, r, '#1b2238aa');
      c.restore();
      c.save();
      c.translate(52, -34);
      c.scale(1, fly * 0.75);
      P('#fff', -14, 0, 24, 0, 2, 80, -34, 80);
      P('#cfd9e3', 24, 0, 30, 3, 8, 84, 2, 80);
      P('#ff9d3c', -28, 60, 8, 60, 2, 80, -34, 80);
      c.restore();
    }
    c.restore();
  }
  const bg = (par: number, fn: (o: number) => void) => {
    c.save();
    c.translate(-cam * par, 0);
    fn(cam * par);
    c.restore();
  };
  function draw() {
    const view = W / S,
      off = W > 760 ? view * 0.42 : view * 0.2;
    cam = still ? still.cam : x - off;
    lights = [];
    c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    const [s1, s2] = sky(x),
      g = c.createLinearGradient(0, 0, 0, H * 0.82);
    g.addColorStop(0, s1);
    g.addColorStop(1, s2);
    F(g);
    c.fillRect(0, 0, W, H);
    const N = ss(9500, 10250, x),
      V = [-50, view + 50];
    c.scale(S, S);
    c.translate(0, still ? still.base : 650);
    const NS = ss(9700, 10300, x);
    if (NS > 0) {
      c.globalAlpha = NS;
      for (let i = 0; i < 70; i++) C(rnd(i) * view, -650 + rnd(i + 90) * 380, 1 + rnd(i + 7) * 1.4, '#fff');
      c.globalAlpha = 1;
    }
    const su = 1 - ss(6300, 7000, x);
    if (su > 0) {
      const sy = x < 2000 ? mix(-250, -520, ss(0, 1500, x)) : mix(-520, -60, ss(3000, 6400, x));
      c.globalAlpha = su;
      C(view * 0.72, sy, 58, x > 4300 || x < 700 ? '#fff0c2' : '#fff8dc');
      c.globalAlpha = su * 0.22;
      C(view * 0.72, sy, 92, '#fff');
      c.globalAlpha = 1;
    }
    bg(0.12, (o: number) => {
      for (let i = 0; i < 14; i++) {
        const X = i * 330 + rnd(i) * 160 + T * 4,
          Y = -470 - rnd(i + 3) * 120;
        if (X < o - 160 || X > o + view + 160) continue;
        {
          const hd = Math.max(1 - ss(300, 700, x), ss(10400, 10650, x)),
            q = (X - o) / view;
          c.globalAlpha = mix(0.85, 0.25, N) * (q < 0.68 ? 1 - hd : 1);
        }
        const k = x > 6900 ? '#e6edee' : '#fff';
        RR(X - 70, Y, 150, 24, 12, k);
        C(X - 20, Y, 26, k);
        C(X + 18, Y - 6, 34, k);
        C(X + 48, Y + 4, 20, k);
        c.globalAlpha = 1;
      }
    });
    // far
    const d1 = ss(5000, 5700, x),
      d2 = ss(6400, 7200, x);
    if (d1 < 1) {
      c.globalAlpha = 1 - d1;
      bg(0.3, (o: number) => {
        const k = blend(x < 900 ? '#e98b5f' : '#86c4d2', '#d9725a', ss(3900, 4700, x)),
          k2 = blend(x < 900 ? '#f2a878' : '#a5d6dc', '#ee9070', ss(3900, 4700, x));
        P(k2, -700, 0, -500, -70, -380, -52, -190, -128, -20, -66, 150, -104, 330, -40, 460, 0);
        for (let i = 12; i < 40; i++) {
          const X = i * 62 - 300,
            h = (70 + rnd(i) * 190) * cl((i - 9) / 8);
          R(X, -h, 54, h, i % 3 ? k2 : k);
          if (i % 5 == 0) R(X + 24, -h - 34, 4, 34, k);
        }
        for (let i = 0; i < 20; i++) C(i * 105 - 280, -6, 58, k);
      });
      c.globalAlpha = 1;
    }
    if (d2 > 0) {
      c.globalAlpha = d2;
      c.save();
      c.translate((1 - d2) * 200 + 210, 0);
      bg(0.3, (o: number) => {
        const a = blend('#8da3ad', '#24346c', N),
          b = blend('#a4b6bc', '#2f4182', N);
        P(b, 1500, 0, 1760, -120, 1900, -96, 2080, -210, 2150, -176, 2330, -90, 2600, -150, 2900, -70, 3300, 0);
        for (let i = 0; i < 56; i++) {
          const X = 1650 + i * 48,
            h = 48 + rnd(i + 50) * 62;
          R(X, -h, 46, h, a);
          P(a, X, -h, X + 23, -h - 22, X + 46, -h);
        }
        P(a, 2480, -60, 2492, -330, 2504, -60);
      });
      c.restore();
      c.globalAlpha = 1;
    }
    c.save();
    c.translate(-cam, 0);
    const see = (a: number, b: number) => b > cam - 60 && a < cam + view + 60;
    // sea
    if (see(SEA - 200, LAND + 200)) {
      const sg = c.createLinearGradient(0, -40, 0, 200);
      sg.addColorStop(0, blend('#f08f80', '#7d99a3', ss(6100, 7100, x)));
      sg.addColorStop(1, blend('#3a3f7d', '#3c6172', ss(6100, 7100, x)));
      F(sg);
      c.fillRect(SEA - 160, -34, LAND - SEA + 320, H);
      for (let i = 0; i < 60; i++) {
        const X = SEA - 80 + i * 36 + Math.sin(T * 0.8 + i) * 12,
          Y = -20 + rnd(i) * 165;
        c.globalAlpha = 0.35;
        R(X, Y, 24 + rnd(i + 4) * 46, 3, '#fff');
      }
      c.globalAlpha = 1;
      const bx = 5950,
        by = 16 + Math.sin(T) * 3;
      P('#8e2f2a', bx, by, bx + 130, by, bx + 112, by + 30, bx + 20, by + 30);
      R(bx + 8, by + 22, 108, 8, '#fff3');
      P('#fff', bx + 62, by - 104, bx + 62, by - 8, bx + 118, by - 8);
      P('#ffe2c4', bx + 56, by - 92, bx + 56, by - 8, bx + 14, by - 8);
      R(bx + 57, by - 110, 5, 112, '#4a2f28');
      for (let i = 0; i < 5; i++) {
        const X = 6400 + i * 60,
          Y = -330 + (i % 3) * 34,
          f = Math.sin(T * 6 + i) * 8;
        c.strokeStyle = '#fff';
        c.lineWidth = 3.5;
        c.beginPath();
        c.moveTo(X - 16, Y - 4 + f * 0.6);
        c.quadraticCurveTo(X - 7, Y - 11, X, Y);
        c.quadraticCurveTo(X + 7, Y - 11, X + 16, Y - 4 + f * 0.6);
        c.stroke();
      }
      if (see(6900, 7200))
        (chimneys(7030, 8), P('#7d8f86', 6940, 10, 6970, -4, LAND + 40, -4, LAND + 40, 40, 6240, 40));
    }
    // ground
    const land = (a: number, b: number, g1: string, g2: string, rd: string) => {
      const l = Math.max(a, cam - 60),
        r = Math.min(b, cam + view + 60);
      if (r <= l) return;
      R(l, -3, r - l, 20, g1);
      R(l, 14, r - l, 50, rd);
      for (let i = Math.floor(l / 80); i < r / 80; i++)
        if (i * 80 >= a && i * 80 + 40 <= b) R(i * 80, 37, 40, 4, '#fff9');
      R(l, 62, r - l, 8, '#ece5d6');
      R(l, 70, r - l, H / S, g2);
    };
    const G1 = '#1f8a55',
      G2 = '#34ab6c',
      I1 = '#5d8a62',
      I2 = '#7ba678',
      J1 = '#3f6b52',
      J2 = '#527f62';
    const mid: [number, () => void, number, number][] = [
      [0, () => cane(-620, 28), -640, -120],
      [
        0,
        () => {
          palm(-95, 185, 0.8);
          palm(-30, 150, 0.7);
        },
        -200,
        160,
      ],
      [0, () => cane(150, 24), 130, 600],
      [
        0,
        () => {
          palm(610, 275);
          palm(690, 215, 0.85);
        },
        500,
        860,
      ],
      [0, () => tree(830, 130, 62, G1, G2, '#e5402f'), 720, 940],
      [0, () => college(1000), 980, 1660],
      [0, () => palm(1690, 270), 1600, 1860],
      [0, () => shops(1700), 1690, 2300],
      [0, () => zakti(2320), 2300, 2670],
      [0, () => tree(2760, 140, 66, G1, G2, '#e5402f'), 2660, 2880],
      [
        0,
        () => {
          palm(2890, 230, 0.9);
          palm(2980, 285);
        },
        2800,
        3140,
      ],
      [0, () => tree(3150, 130, 64, '#2a8d58', '#41b277'), 3040, 3260],
      [0, () => iisc(3260), 3240, 3960],
      [0, () => tree(4030, 125, 58, G1, G2), 3930, 4130],
      [0, () => board(4140), 4120, 4520],
      [
        0,
        () => {
          palm(4600, 265);
          palm(4720, 210, 0.85);
        },
        4500,
        4860,
      ],
      [0, () => tree(7265, 110, 52, I1, I2), 7190, 7340],
      [0, () => microsoft(8165), 8155, 8480],
      [0, () => ucd(7490), 7330, 8135],
      [0, () => lamp(8520), 8460, 8580],
      [0, () => lamp(9010), 8950, 9070],
      [0, () => tree(9120, 120, 58, I1, I2), 9030, 9220],
      [0, () => street(9290), 9240, 9900],
      [0, () => lamp(9930), 9870, 9990],
      [0, () => chemist(10010), 10000, 10320],
      [0, () => houses(10330), 10320, 11100],
      [0, () => next(11120), 11100, 11340],
      [0, () => lamp(11390), 11330, 11450],
      [0, () => tree(11530, 120, 60, J1, J2), 11430, 11640],
      [0, () => lamp(11680), 11620, 11740],
      [0, () => chimneys(11790, 0), 11750, 11900],
      [0, () => tree(12000, 130, 62, J1, J2), 11900, 12100],
    ];
    c.lineCap = 'butt';
    mid.forEach(([, f, a, b]) => see(a, b) && f());
    land(-1200, SEA, '#d9a066', '#b9713f', '#5a5560');
    land(LAND, BR, '#7fa078', '#56785c', '#48525f');
    land(BR + 380, 13000, '#8b98a0', '#4c5a68', '#3d4756');
    if (cam < SEA && cam + view > SEA - 200) P('#b9713f', SEA - 2, -3, SEA + 60, 60, SEA + 90, H / S, SEA - 2, H / S);
    if (see(BR - 20, BR + 420)) {
      bridge(BR);
    }
    c.restore();
    // night over world, then lights
    if (N > 0) {
      c.globalAlpha = N * 0.46;
      R(0, -650, view, 1400, '#0a1240');
      c.globalAlpha = 1;
    }
    if (NS > 0) {
      c.globalAlpha = NS;
      F('#fff4cf');
      c.beginPath();
      c.arc(view * 0.8, -520, 34, 0.441, 4.576);
      c.arc(view * 0.8 + 15, -531, 30, 4, 1.019, true);
      c.fill();
      c.globalAlpha = 1;
    }
    c.save();
    c.translate(-cam, 0);
    if (N > 0.02) {
      for (const l of lights) {
        if (l[0] < cam - 80 || l[0] > cam + view + 80) continue;
        if (l[4] == 'glow') {
          c.globalAlpha = N * 0.22;
          C(l[0], l[1], l[2], '#ffdf94');
          c.globalAlpha = N;
          C(l[0], l[1], 8, '#fff3c4');
        } else if (l[4] == 'sign') {
          const X = l[0];
          c.globalAlpha = N;
          RR(X - 14, -268, 214, 62, 7, '#ffd23e');
          tx('Next stop', X + 93, -229, 30, '#1b2238', 750);
          RR(X - 14, -198, 214, 46, 7, '#fff');
          tx('Your team?', X + 93, -168, 23, '#1b2238', 650);
        } else if (l[4] == 'fan') {
          c.globalAlpha = N * 0.9;
          F('#ffd98a');
          c.beginPath();
          c.arc(l[0], l[1], l[2], Math.PI, 0);
          c.fill();
        } else {
          c.globalAlpha = N * 0.88;
          R(l[0], l[1], l[2], l[3], l[4]);
          c.globalAlpha = N;
          R(l[0] + l[2] / 2 - 1, l[1], 2, l[3], '#8a5a3c');
        }
      }
      c.globalAlpha = still ? 0 : N * 0.5;
      const y = road(x),
        bg2 = c.createLinearGradient(x + 134, 0, x + 400, 0);
      bg2.addColorStop(0, '#fff0b8');
      bg2.addColorStop(1, '#fff0b800');
      P(bg2, x + 134, y - 42, x + 400, y - 66, x + 400, y + 20);
      c.globalAlpha = 1;
    }
    if (!still) auto();
    c.restore();
    // foreground, kept off the river
    c.save();
    c.beginPath();
    c.rect(-60, -650, BR - 10 - cam + 60, 1400);
    c.rect(BR + 390 - cam, -650, 20000, 1400);
    c.clip();
    bg(1.3, (o: number) => {
      for (let i = 0; i < 56; i++) {
        const X = i * 290 + rnd(i) * 120;
        if (X < o - 90 || X > o + view + 90) continue;
        const wx = X / 1.3;
        if (wx > SEA - 650 && wx < LAND + 150) continue;
        const k = x > 6200 ? blend('#3d6a4c', '#14264a', N) : '#176b43';
        for (let j = 0; j < 5; j++)
          P(k, X + j * 13 - 26, 170, X + j * 17 - 38, 92 + Math.abs(j - 2) * 14, X + j * 13 - 14, 170);
      }
    });
    c.restore();
    const rn = ss(7050, 7500, x) * (1 - ss(8500, 8850, x));
    if (rn > 0) {
      c.globalAlpha = rn * 0.5;
      c.strokeStyle = '#fff';
      c.lineWidth = 1.6;
      c.beginPath();
      for (let i = 0; i < 70; i++) {
        const X = (rnd(i) * view + T * -90 * 1 + 9e4) % view,
          Y = -650 + ((rnd(i + 20) * 800 + T * 620) % 820);
        c.moveTo(X, Y);
        c.lineTo(X - 4, Y + 20);
      }
      c.stroke();
      c.globalAlpha = 1;
    }
  }
  const cards = [...document.querySelectorAll<HTMLElement>('.card')];
  let shown: HTMLElement | null = cards[0];
  const pos = () => {
    const m = trip.offsetHeight - H;
    tgt = cl(scrollY / m) * END;
  };
  // phones show a strip of page behind the clock and the address bar, so colour it to match the scene
  const root = document.documentElement;
  let strip = '';
  const edges = () => {
    const top = near && scrollY < trip.offsetHeight - 40 ? sky(x)[0] : '#fff';
    if (top === strip) return;
    strip = top;
    root.style.background = top;
    document.querySelector<HTMLMetaElement>('meta[name=theme-color]')?.setAttribute('content', top);
    const N = ss(9500, 10250, x),
      g = x < SEA ? '#b9713f' : x < LAND ? '#3c6172' : x < BR - 60 ? '#56785c' : x < BR + 380 ? '#2c5a70' : '#4c5a68';
    trip.style.background = blend(g, '#0a1240', N * 0.46);
  };
  const card = () => {
    const n = cards.find((k) => Math.abs(x - Number(k.dataset.x)) < Number(k.dataset.r)) || null;
    if (n !== shown) {
      shown?.classList.remove('on');
      n?.classList.add('on');
      shown = n;
    }
  };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.clientWidth;
    H = cv.clientHeight;
    S = H / 800;
    cv.width = W * d;
    cv.height = H * d;
    draw();
  };
  let last = 0,
    frame = 0,
    vis = true,
    near = true;
  const watching = new IntersectionObserver((e) => {
    near = e[0].isIntersecting;
    if (near) {
      x = tgt;
      card();
    }
    edges();
  });
  watching.observe(cv);
  function loop(n: number) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min((n - last) / 1000, 0.05);
    last = n;
    if (!vis || !near) return;
    const mv = Math.abs(tgt - x) > 0.3;
    if (calm && !mv) return;
    if (!calm) T += dt;
    x = calm ? tgt : mix(x, tgt, 1 - Math.exp(-dt * 7));
    card();
    if (!calm && x > 2900 && x < 4300) for (let i = 0; i < 3; i++) pstep(dt / 3);
    if (hop > 0) hop = Math.max(0, hop - dt * 140);
    if (++frame % 12 == 0) edges();
    draw();
  }
  for (let i = 0; i < 260; i++) pstep(1 / 90);
  on('scroll', pos, { passive: true });
  on('resize', () => {
    if (cv.clientWidth !== W || cv.clientHeight !== H) size();
    pos();
  });
  const road0 = cv;
  road0.onclick = () => {
    hop = 42;
  };
  document.addEventListener('visibilitychange', () => (vis = !document.hidden), { signal: stop.signal });
  size();
  pos();
  x = tgt;
  card();
  draw();
  edges();
  document.fonts.ready.then(draw);
  raf = requestAnimationFrame(loop);
  // the still pictures next to each project: the same street, drawn once
  const picture = (el: HTMLCanvasElement) => {
    const keep = [cv, c, W, H, S, x, T] as const,
      b = el.dataset,
      d = Math.min(devicePixelRatio || 1, 2);
    cv = el;
    c = el.getContext('2d')!;
    W = el.clientWidth;
    H = el.clientHeight;
    S = H / Number(b.tall);
    el.width = W * d;
    el.height = H * d;
    x = Number(b.at);
    T = 5.9;
    const w = W / S;
    still = { cam: Number(w < 700 && b.close ? b.close : b.mid) - w / 2, base: Number(b.tall) - 52 };
    draw();
    still = null;
    [cv, c, W, H, S, x, T] = keep;
  };
  const pictures = [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-at]')],
    seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            seen.unobserve(e.target);
            picture(e.target as HTMLCanvasElement);
          }
        }),
      { rootMargin: '600px' },
    );
  const watch = () =>
    pictures.forEach((p) => {
      seen.unobserve(p);
      seen.observe(p);
    });
  document.fonts.load('600 20px O').then(watch, watch);
  let wide = innerWidth;
  on('resize', () => {
    if (innerWidth !== wide) {
      wide = innerWidth;
      watch();
    }
  });
  return () => {
    stop.abort();
    cancelAnimationFrame(raf);
    watching.disconnect();
    seen.disconnect();
    road0.onclick = null;
  };
}
