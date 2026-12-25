// The sky and weather are shared with the lake and lighthouse. These scenes
// keep their still layers in small canvases so only moving details need repainting.
(() => {
  'use strict';
  const W = 240, H = 220, cache = new Map();
  let ctx, light, twilight, wet, snow, state;
  const rnd = () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296);
  const int = (min, max) => min + Math.floor(rnd() * (max - min + 1));
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, v) => a + (b - a) * v;
  const blend = (a, b, v) => {
    let result = 0;
    for (let i = 0; i < 24; i += 8)
      result |= Math.round(mix((a >> i) & 255, (b >> i) & 255, v)) << i;
    return result;
  };
  function color(day, evening, night) {
    let n = blend(blend(night, day, light), evening, twilight);
    if (wet) n = blend(n, blend(0x18273c, 0x78909c, light), wet * 0.32);
    return '#' + n.toString(16).padStart(6, '0');
  }
  function rect(x, y, w, h, ink) {
    if (w <= 0 || h <= 0) return;
    ctx.fillStyle = ink;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  const dot = (x, y, ink) => rect(x, y, 1, 1, ink);
  function line(x, y, X, Y, ink) {
    const dx = X - x, dy = Y - y, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    for (let i = 0; i <= n; i++) dot(x + i * dx / n, y + i * dy / n, ink);
  }
  function poly(points, ink) {
    const ys = points.map(p => p[1]);
    const end = Math.min(H, Math.max(...ys));
    for (let y = Math.max(0, Math.ceil(Math.min(...ys))); y < end; y++) {
      const xs = [];
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [x1, y1] = points[i], [x2, y2] = points[j];
        if ((y1 > y) !== (y2 > y)) xs.push(Math.round(x1 + (y - y1) * (x2 - x1) / (y2 - y1)));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length - 1; i += 2) rect(xs[i], y, xs[i + 1] - xs[i] + 1, 1, ink);
    }
  }
  function oval(x, y, w, h, ink) {
    for (let i = -h; i <= h; i++) {
      const span = Math.round(w * Math.sqrt(Math.max(0, 1 - (i * i) / ((h + 0.35) ** 2))));
      rect(x - span, y + i, span * 2 + 1, 1, ink);
    }
  }
  function ridge(base, height, shift, ink, bottom = H) {
    let n = 0;
    for (let x = 0; x < W; x++) {
      n = Math.max(-2, Math.min(2, n + rnd() - 0.5));
      const y = Math.round(base + Math.sin(x / 29 + shift) * height + Math.sin(x / 8 + shift * 2) * height / 3 + n);
      rect(x, y, 1, bottom - y, ink);
    }
  }
  function layer(paint) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    paint();
    return canvas;
  }
  // Short, staggered clusters rather than circular dots for the leaf edges.
  function tuft(x, y, r, dark, mid, bright) {
    oval(x, y, r, Math.ceil(r * 0.62), dark);
    for (let i = 0; i < r * 2; i++) {
      const a = rnd() * 6.28, dx = Math.cos(a) * r * 0.88, dy = Math.sin(a) * r * 0.52;
      const w = int(1, Math.max(2, Math.ceil(r / 2.6)));
      oval(x + dx, y + dy, w, Math.ceil(w * 0.65), dy < 0 ? mid : dark);
    }
    for (let i = 0; i < r * 2; i++) {
      const dx = int(-r, r), dy = int(-Math.ceil(r * 0.65), 1) + Math.abs(dx) * 0.18;
      const ink = dy < -r * 0.25 && rnd() > 0.38 ? bright : mid;
      rect(x + dx, y + dy, int(1, 3), 1, ink);
      if (rnd() > 0.5) dot(x + dx - 1, y + dy + 1, ink);
    }
  }
  function ripples(t, count, x, y, w, h, ink, test = () => true) {
    for (let i = 0; i < count; i++) {
      const phase = t * 1.7 + i * 59.3;
      const rx = Math.floor(x + ((i * 79.21 + 2 * Math.sin(phase * 0.6) + w) % w));
      const ry = Math.floor(y + (i * 17.37) % h);
      if (test(rx, ry) && Math.sin(phase) > -0.2) rect(rx, ry, 1 + Math.round(3 * Math.sin(phase)), 1, ink);
    }
  }

  function city() {
    const far = color(0xa1bfc4, 0xd6968d, 0x394664);
    const haze = color(0x88a9b4, 0xaf797e, 0x2b3a55);
    const mist = color(0xacc8cb, 0xe4a37e, 0x465575);
    const pale = color(0xe1decb, 0xe7976c, 0x53647a);
    const wall = color(0xb3bec0, 0xbd7970, 0x354966);
    const cool = color(0x789195, 0x765878, 0x283952);
    const shade = color(0x4c6978, 0x583f65, 0x1a2c43);
    const deep = color(0x304f5c, 0x392e4d, 0x101b2e);
    const ink = color(0x203e48, 0x29293e, 0x0b1422);
    const red = color(0xc6533c, 0xb53e45, 0xe66142);
    const fire = color(0xff9362, 0xffb552, 0xffb752);
    const white = color(0xfbf0d9, 0xffca8b, 0xffdc91);
    const glow = color(0xc6e0db, 0xffc571, 0xffcd70);
    const sheen = color(0x96c6c7, 0xfaa972, 0x59728e);
    const moss = color(0x367067, 0x544357, 0x192f3c);
    const sage = color(0x689359, 0x956251, 0x2b4550);
    const sea = color(0x538c9c, 0x895974, 0x203957);
    const rail = color(0x496869, 0x513d54, 0x1e3142);
    const frost = color(0xe8f1ed, 0xf1bd9a, 0x96b6d1);
    function block(x, y, w, near) {
      const front = near ? [pale, wall, cool, cool][int(0, 3)] : [mist, far, haze][int(0, 2)];
      const side = near ? (front === cool ? shade : cool) : haze;
      const sw = Math.max(2, Math.floor(w * 0.29)), pitch = int(3, 5);
      rect(x, y, w, 154 - y, front);
      rect(x + w - sw, y, sw, 154 - y, side);
      if (rnd() < 0.56) rect(x + 2, y - 2, int(2, w - 3), 2, side);
      if (rnd() < 0.35) {
        rect(x + 3, y - 6, 1, 5, side);
        if (light < 0.55) dot(x + 3, y - 6, red);
      }
      rect(x, y, w, 1, snow > 0.32 ? frost : near ? pale : mist);
      if (near && w > 13) rect(x + w - sw - 1, y + 1, 1, 152 - y, side);
      for (let v = y + 3; v < 152; v += pitch) {
        for (let u = x + 1; u < x + w - 1; u += 3) {
          const lit = rnd() > 0.72 + light * 0.19;
          if (!near && !lit && rnd() < 0.72) continue;
          rect(u, v, near && u < x + w - sw ? 2 : 1, pitch === 5 ? 2 : 1,
            lit ? (rnd() > 0.2 ? glow : white) : near ? (u >= x + w - sw ? deep : shade) : mist);
        }
      }
    }
    function tower(x) {
      rect(x, 71, 1, 26, red);
      for (let y = 74; y < 95; y += 5) rect(x - 1, y, 3, 2, y % 2 ? red : white);
      for (const sign of [-1, 1]) {
        const leg = y => Math.round(x + sign * (2 + (y - 94) * 0.12 + Math.max(0, y - 113) ** 2 * 0.013));
        for (let y = 94; y < 148; y++) {
          const w = 1 + Math.floor((y - 93) / 16);
          rect(leg(y) - (sign > 0 ? w : 0), y, w + 1, 1, red);
          if (y % 7 < 2 || y === 117) dot(leg(y), y, white);
          if (y < 132 && y % 4 === 0) {
            line(leg(y), y, x, y + 4, red);
            line(leg(y + 4), y + 4, x, y, red);
          }
          if (y >= 128 && y % 4 === 0) {
            line(leg(y), y, leg(y + 4) - sign * 5, y + 4, fire);
            line(leg(y) - sign * 5, y, leg(y + 4), y + 4, red);
          }
        }
        line(x, 128, x + sign * 10, 134, red);
        line(x, 128, x + sign * 9, 130, red);
      }
      for (const [y, w] of [[91, 3], [111, 7], [124, 9]]) {
        rect(x - w, y, w * 2 + 1, 4, red);
        rect(x - w + 1, y, w * 2 - 1, 1, white);
        rect(x - w, y + 1, w * 2 + 1, 2, deep);
        for (let h = x - w + 1; h < x + w; h += 2) rect(h, y + 1, 1, 1, glow);
        rect(x - w + 1, y + 3, w * 2 - 1, 1, fire);
      }
    }
    const back = layer(() => {
      ridge(121, 7, 1.55, far);
      ridge(130, 5, 0.3, haze);
      for (let x = -3; x < W; ) {
        const w = int(6, 15);
        block(x, int(106, 134) + Math.round(6 * Math.sin(x / 43)), w, false);
        x += w + int(-1, 2);
      }
      tower(79);
      for (const [x, y, w] of [[-4, 111, 15], [11, 125, 14], [23, 107, 17], [41, 121, 12],
        [52, 137, 10], [62, 143, 18], [86, 138, 12], [101, 132, 17], [120, 122, 10],
        [131, 131, 12], [145, 111, 15], [161, 121, 11], [174, 93, 20], [193, 112, 12],
        [207, 120, 19], [226, 101, 18]]) block(x, y, w, true);
      rect(175, 91, 17, 2, cool);
      rect(177, 89, 4, 2, shade);
      line(179, 83, 179, 89, deep);
      rect(186, 91, 2, 47, pale);
      for (let x = -2; x < W + 6; x += int(3, 7)) tuft(x, int(144, 150), int(3, 7), deep, moss, sage);
      rect(0, 150, W, 9, shade);
      rect(0, 151, W, 1, wall);
      for (let x = 0; x < W; x += 15) {
        rect(x, 150, 2, 8, deep);
        rect(x + 1, 146, 1, 4, ink);
        rect(x, 145, 3, 1, white);
      }
      rect(0, 156, W, 64, sea);
      for (let i = 0; i < 600; i++) {
        const x = int(0, W), y = int(157, 220);
        const b = (x % 46) < 21;
        rect(x, y, int(1, 11), 1, rnd() > 0.53 ? (b ? cool : sheen) : (b ? shade : sea));
      }
      for (const x of [16, 47, 79, 103, 148, 182, 217]) {
        for (let i = 0; i < 33; i++) {
          const y = int(159, x === 79 ? 218 : 202);
          rect(x + int(-4, 3), y, int(1, 5), 1, i % 4 === 0 ? glow : x === 79 ? fire : sheen);
        }
      }
      // Embankment and the catenary behind the train.
      for (let x = 16; x < W + 60; x += 63) {
        rect(x, 128, 2, 35, deep);
        rect(x - 4, 130, 12, 1, deep);
        line(x, 135, x + 6, 130, shade);
        for (let i = 0; i < 63; i++) {
          const sag = Math.sin(i / 63 * Math.PI) * 4;
          dot(x + i - 63, 130 + sag, deep);
          dot(x + i - 63, 139 + sag * 0.42, deep);
        }
      }
    });
    const front = layer(() => {
      for (const x of [20, 102, 184]) {
        rect(x - 8, 195, 26, 3, shade);
        rect(x - 5, 197, 21, 3, rail);
        rect(x - 3, 168, 15, 27, deep);
        rect(x - 3, 172, 4, 23, rail);
        rect(x - 3, 175, 1, 17, cool);
        rect(x - 5, 191, 19, 5, ink);
        rect(x - 5, 192, 5, 3, rail);
        poly([[x - 15, 170], [x + 23, 170], [x + 9, 182], [x - 2, 182]], deep);
        line(x - 14, 171, x - 3, 181, rail);
        rect(x - 9, 196, 27, 1, sheen);
      }
      rect(0, 161, W, 11, deep);
      rect(0, 161, W, 1, snow > 0.25 ? frost : pale);
      rect(0, 163, W, 1, cool);
      rect(0, 169, W, 1, rail);
      rect(0, 171, W, 1, ink);
      for (let x = 0; x < W; x += 9) {
        rect(x, 164, 1, 6, rail);
        line(x, 169, x + 8, 164, rail);
        line(x, 164, x + 8, 169, rail);
      }
      for (let x = 0; x < W; x += 23) rect(x, 172, 3, 1, glow);
      // Foreground railing and overhanging foliage frame the river.
      for (const sign of [-1, 1]) {
        const x = sign === -1 ? 239 : 0;
        for (let i = 0; i < 6; i++) {
          const y = 184 + i * 6;
          rect(x + sign * i * 10, y, 2, H - y, ink);
          line(x + sign * i * 10, y, x + sign * (i + 1) * 10, y + 6, ink);
        }
        for (let i = 0; i < 22; i++) {
          const dx = int(0, 69);
          tuft(x + sign * dx, 195 + Math.floor(dx / 2) + int(-4, 10), int(5, 12), ink, moss, sage);
        }
      }
    });
    function moving(t) {
      ripples(t, 75, 0, 175, W, 45, sheen);
      const lead = Math.floor((t * 12 + 147) % 401) - 34;
      for (let i = 0; i < 3; i++) {
        const x = lead - i * 42, y = 147;
        if (x > W || x < -42) continue;
        rect(x - 2, 157, 43, 3, ink);
        rect(x + 2, y - 2, 35, 2, shade);
        rect(x + 8, y - 3, 7, 2, cool);
        rect(x + 23, y - 3, 8, 2, cool);
        if (i === 1) {
          line(x + 16, y - 2, x + 22, y - 5, deep);
          line(x + 22, y - 5, x + 18, y - 7, deep);
          rect(x + 15, y - 7, 7, 1, deep);
        }
        rect(x, y, 40, 11, pale);
        rect(x + 1, y - 1, 38, 1, white);
        rect(x, y + 7, 40, 2, red);
        for (let n = 1; n < 39; n += 6) {
          rect(x + n, y + 1, 5, 5, deep);
          rect(x + n, y + 2, 4, 3, glow);
          if (n % 5 === 0) rect(x + n + 1, y + 4, 2, 1, shade);
          if (n === 7 || n === 31) rect(x + n - 1, y, 1, 11, cool);
        }
        rect(x + 37, y, 3, 7, deep);
        rect(x + 38, y + 7, 2, 2, i === 0 ? white : red);
        for (const off of [4, 30]) rect(x + off, y + 12, 6, 2, ink);
      }
      if (Math.sin(t * 3) > 0) rect(78, 70, 3, 2, fire);
    }
    return { back, front, moving };
  }

  window.drawCity = function(target, env) {
    light=env.day; twilight=env.dusk; wet=env.rain; snow=env.snow;
    const key=[light,twilight,wet,snow].map(x=>Math.round(x*20)).join(':');
    if (!cache.has(key)) {
      state=91711; cache.clear(); cache.set(key,city());
    }
    const layers=cache.get(key);
    ctx=target; ctx.drawImage(layers.back,0,0); layers.moving(env.t); ctx.drawImage(layers.front,0,0);
  };
})();