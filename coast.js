// 岛角灯塔。所有轮廓和纹理均在 240 × 220 像素网格上绘制。
(function () {
  'use strict';
  const W = 240, H = 220, R = Math.round, F = Math.floor, sin = Math.sin, cos = Math.cos;
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, k) => {
    const u = parseInt(a, 16), v = parseInt(b, 16);
    let n = 0;
    for (let i = 0; i <= 16; i += 8) {
      n |= R(((u >> i) & 255) * (1 - k) + ((v >> i) & 255) * k) << i;
    }
    return ('000000' + n.toString(16)).slice(-6);
  };
  let g, c, state, back, shore, seed;
  function rnd(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return F(seed / 4294967296 * n);
  }
  function box(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(R(x), R(y), R(w), R(h));
  }
  function dot(x, y, color) { box(x, y, 1, 1, color); }
  function line(x, y, u, v, color) {
    const n = Math.max(Math.abs(u - x), Math.abs(v - y));
    if (!n) return dot(x, y, color);
    for (let i = 0; i <= n; i++) dot(x + (u - x) * i / n, y + (v - y) * i / n, color);
  }
  // 整数扫描线，保持阶梯状的像素边缘。
  function poly(color, ...p) {
    let min = H, max = 0;
    for (let i = 1; i < p.length; i += 2) { min = Math.min(min, p[i]); max = Math.max(max, p[i]); }
    for (let y = F(min); y < max; y++) {
      const a = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const u = p[i + 1], v = p[j + 1];
        if ((u > y) !== (v > y)) a.push(R(p[i] + (y - u) * (p[j] - p[i]) / (v - u)));
      }
      a.sort((m, n) => m - n);
      for (let i = 1; i < a.length; i += 2) box(a[i - 1], y, Math.max(1, a[i] - a[i - 1]), 1, color);
    }
  }
  function layer(draw) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    draw();
    return canvas;
  }
  function palette(day, dusk, rain, snow) {
    const lit = (light, dark, evening) => {
      let hex = mix(mix(dark, light, day), evening, dusk);
      if (rain) hex = mix(hex, day > 0.5 ? '506780' : '1d2b46', rain * .32);
      return '#' + hex;
    };
    const a = {
      haze: lit('94c6cb', '434e73', 'd89383'), far: lit('76acbb', '364365', 'af7780'),
      island: lit('52899e', '283658', '8a6679'), isleShade: lit('416b83', '232c4d', '71526c'),
      horizon: lit('b7e6e1', '6079a0', 'ffc996'), sea0: lit('75cbd5', '3a5880', 'd78273'),
      sea1: lit('359ab9', '22436d', '996479'), sea2: lit('146788', '142749', '484261'),
      ripple: lit('147498', '0e2342', '704b65'), swell: lit('45c3c8', '305884', 'c77c77'),
      foam: lit('9ce9e4', '557ba2', 'eda38b'), white: lit('f6ffed', '98c6dc', 'ffe2b2'),
      glare: lit('fffde3', 'c3e8fa', 'ffdf94'), deep: lit('154866', '121d39', '3b3453'),
      crack: lit('273b4d', '10172e', '38273e'), rock0: lit('365361', '18233b', '4d364c'),
      rock1: lit('586d72', '243450', '72505e'), rock2: lit('8d8e80', '344965', 'a16765'),
      rock3: lit('c4ab86', '4b5e78', 'e19570'), sandstone: lit('eed1a0', '637793', 'ffb776'),
      pine0: lit('133f44', '0d1d30', '352939'), pine1: lit('246252', '132d3a', '59403f'),
      pine2: lit('448559', '1c4050', '80583d'), pine3: lit('79a951', '2e5361', 'ae743d'),
      turf: lit('96be57', '375961', 'cb8d4e'), grass: lit('c2d765', '517575', 'e6ac53'),
      sunlit: lit('f0e684', '6e8b89', 'ffd37a'), dirt: lit('b1835c', '374058', '9a5850'),
      sand: lit('e4b77a', '515d72', 'e68c5d'), path: lit('ffe1a1', '6e8192', 'ffb36f'),
      black: lit('202f43', '101529', '31223c'), ink: lit('3a4c5a', '1b263d', '53364b'),
      red0: lit('852f39', '381e35', '6f273b'), red1: lit('bf443f', '702d43', 'ad3933'),
      red2: lit('ef624a', '9e4050', 'e65338'), red3: lit('ff9a65', 'bb6958', 'ff8956'),
      wall0: lit('7f959d', '2e415d', '995f6a'), wall1: lit('b8c3ba', '465b78', 'cb8d77'),
      wall2: lit('f6ebcd', '71849a', 'ffd197'), wall3: lit('fffceb', '94a8bc', 'ffedbd'),
      glass: lit('5294a7', 'd07943', 'e58f47'), lamp: lit('fff4a3', 'fff396', 'fff2a1'),
      lilac: lit('eb8a92', '975777', 'ef6c73'), violet: lit('ae5684', '673e6c', 'b14c61'),
      yellow: lit('ffbc36', 'bc804a', 'ff922f'), snow: lit('f6fcf9', 'a2b7cc', 'ffe1ca'),
      ocean: [], night: clamp(1 - day + dusk * .2), snowCover: snow
    };
    for (let i = 0; i < 98; i++) {
      a.ocean.push('#' + (i < 24 ? mix(a.sea0.slice(1), a.sea1.slice(1), i / 24)
        : mix(a.sea1.slice(1), a.sea2.slice(1), (i - 24) / 74)));
    }
    return a;
  }

  function skyline() {
    // 远岬在海雾中逐层淡去。
    poly(c.haze, 0,100, 12,106, 25,103, 31,105, 38,104, 51,110, 58,109, 71,115,
      79,115, 89,119, 95,119, 104,123, 0,124);
    poly(c.far, 0,107, 16,111, 20,110, 39,114, 44,113, 56,118, 63,117, 72,122, 81,124, 0,124);
    poly(c.island, 0,110, 16,114, 20,117, 30,117, 34,120, 44,122, 50,125, 0,125);
    poly(c.isleShade, 0,115, 8,116, 12,120, 18,120, 24,125, 0,125);
    for (let x = 0; x < 30; x++) box(x, 110 + F(x * .33) - rnd(4), 1, 4, c.island);
    poly(c.haze, 124,123, 138,119, 149,119, 166,113, 176,116, 190,109, 205,104, 216,104,
      231,97, 240,99, 240,124);
    poly(c.far, 149,124, 181,116, 187,118, 207,111, 215,111, 224,106, 240,102, 240,124);
    for (let y = 123; y < H; ++y) box(0, y, W, 1, c.ocean[y - 123]);
    box(0, 123, W, 1, c.horizon);
    poly(c.island, 0,121, 16,121, 23,124, 39,124, 41,126, 0,126);
    poly(c.isleShade, 0,122, 9,123, 15,125, 27,126, 30,127, 0,127);
    poly(c.far, 91,125, 96,123, 99,120, 102,120, 104,123, 109,124, 113,125);
    box(115,124,4,1,c.far);
    for (let i = 0; i < 280; i++) {
      const x = rnd(238), y = 124 + rnd(95), s = rnd(5);
      g.globalAlpha = (.2 + rnd(35) * .01);
      box(x, y, 1 + rnd(7), 1, s < 2 ? c.ripple : (s === 4 ? c.foam : c.swell));
    }
    g.globalAlpha = 1;
  }

  function rocky(x, y, w, h, small) {
    // 岩石受光面朝左，破碎的层理一直延伸到水线。
    const q = (u, v) => [x + R(u * w), y + R(v * h)];
    poly(c.crack, ...q(0,.9), ...q(.09,.42), ...q(.28,.11), ...q(.43,0), ...q(.8,.09),
      ...q(.96,.37), ...q(1,.99), ...q(.27,1));
    poly(c.rock0, ...q(.14,.84), ...q(.25,.28), ...q(.58,.12), ...q(.9,.33),
      ...q(.83,.68), ...q(.96,.92), ...q(.5,.87));
    poly(c.rock1, ...q(.04,.8), ...q(.12,.4), ...q(.34,.1), ...q(.65,.11),
      ...q(.47,.4), ...q(.34,.78), ...q(.18,.72));
    poly(c.rock2, ...q(.1,.44), ...q(.32,.05), ...q(.48,0), ...q(.77,.09), ...q(.55,.18),
      ...q(.43,.15), ...q(.29,.43));
    poly(c.rock3, ...q(.15,.34), ...q(.33,.05), ...q(.59,0), ...q(.5,.1), ...q(.32,.15), ...q(.23,.36));
    if (small) return;
    poly(c.rock1, ...q(.57,.42), ...q(.78,.25), ...q(.71,.56), ...q(.61,.7), ...q(.53,.66));
    line(...q(.69,.22), ...q(.6,.52), c.rock2);
    line(...q(.44,.37), ...q(.36,.68), c.rock0);
    for (let i = 0; i < w; i++) {
      const dx = rnd(w * .66), dy = rnd(h * .45);
      box(x + w * .17 + dx, y + h * .28 + dy, 1 + rnd(3), 1, [c.rock0,c.rock1,c.rock2][rnd(3)]);
    }
  }
  function bush(x, y, r, level) {
    const pal = [c.pine0, c.pine1, c.pine2, c.pine3, c.turf, c.grass, c.sunlit];
    for (let j = 0; j < 3; ++j) {
      for (let i = 0; i < r + 2; ++i) {
        const dx = rnd(2 * r + 1) - r, dy = F(Math.abs(dx) * .38) - j - rnd(3);
        box(x + dx, y + dy, 1 + rnd(3), 1 + rnd(3), pal[level + j]);
      }
    }
    for (let i = 0; i < r; ++i) {
      const dx = rnd(2 * r) - r;
      dot(x + dx, y - 4 + F(Math.abs(dx) * .38) - rnd(2), c.snowCover > .3 && rnd(3) ? c.snow : pal[level + 3]);
    }
  }
  function pine(x, y, h) {
    box(x - 1, y - h + 3, 2, h - 3, c.pine0);
    for (let j = 0; j < h - 3; ++j) {
      const w = F(j * .19) + rnd(2) - (j % 5 === 0 ? 1 : 0);
      box(x - w, y - h + j, Math.max(1, 2 * w + 1), 1, c.pine0);
      if (j % 4 !== 0) box(x - w, y - h + j, w + rnd(2), 1, c.pine1);
      if (rnd(3)) dot(x - w, y - h + j, c.snowCover > .5 ? c.snow : c.pine2);
    }
  }
  function lanternHouse() {
    // 守塔人的小院。
    box(188, 119, 25, 17, c.ink);
    box(189, 120, 23, 14, c.wall1);
    box(188, 119, 10, 16, c.wall2);
    poly(c.wall2, 187,120, 193,112, 200,120);
    box(206, 108, 4, 9, c.red0);
    box(205, 108, 6, 2, c.ink);
    box(206, 110, 2, 4, c.red2);
    poly(c.red0, 184,121, 192,111, 209,111, 217,122, 198,122, 193,115, 187,121);
    poly(c.red1, 192,112, 208,112, 215,120, 199,120);
    for (let j = 0; j < 7; j++) {
      box(193 + j, 112 + j, 15, 1, j % 2 ? c.red1 : c.red2);
      for (let i = 0; i < 3; i++) dot(194 + j + rnd(14),112 + j,c.red1);
    }
    box(192, 111, 17, 1, c.snowCover > .25 ? c.snow : c.red3);
    line(184, 120, 192, 111, c.red2);
    line(185, 120, 192, 112, c.red3);
    box(191, 124, 4, 10, c.red0);
    box(192, 125, 2, 8, c.red1);
    dot(194,129,c.lamp);
    for (const [x, y] of [[201,124],[208,124],[191,118]]) {
      box(x - 1, y - 1, 5, 6, c.wall3);
      box(x, y, 3, 4, c.ink);
      box(x, y, 1, 3, c.night > .35 ? c.lamp : c.glass);
      box(x + 2, y, 1, 3, c.night > .35 ? c.yellow : c.glass);
      box(x - 1, y + 4, 5, 1, c.wall0);
    }
    box(186, 134, 29, 2, c.rock1);
  }
  function lighthouse() {
    // 灯塔的锥形墙身、水平环带与面向海面的窗。
    box(157, 137, 29, 3, c.crack);
    box(158, 136, 26, 3, c.rock2);
    box(158, 136, 20, 1, c.sandstone);
    for (let y = 90; y <= 135; ++y) {
      const r = 6 + F((y - 88) * .104);
      const band = y < 96 || (y >= 105 && y < 114) || (y >= 124 && y < 132);
      const colors = band ? [c.red0, c.red1, c.red2, c.red3] : [c.wall0, c.wall1, c.wall2, c.wall3];
      box(171 - r, y, r * 2 + 1, 1, colors[0]);
      box(171 - r + 1, y, r * 2 - 2, 1, colors[1]);
      box(171 - r + 1, y, R(r * 1.23), 1, colors[2]);
      box(171 - r + 2, y, r > 7 ? 2 : 1, 1, colors[3]);
      if (y % 4 === 0) dot(172 + rnd(r - 1), y, colors[0]);
    }
    for (const y of [98, 108, 117]) {
      const x = y === 108 ? 173 : 168;
      box(x - 1, y, 5, 5, y === 108 ? c.red1 : c.wall1);
      box(x, y - 1, 3, 5, c.ink);
      box(x + 1, y, 1, 3, c.night > .4 ? c.lamp : c.glass);
      box(x - 1, y + 4, 5, 1, y === 108 ? c.red3 : c.wall3);
    }
    for (let i = 0; i < 3; ++i) box(165 - i, 134 + 2 * i, 9 + i * 2, 2, i % 2 ? c.wall1 : c.wall2);
    box(166, 126, 7, 10, c.wall2);
    box(167, 125, 5, 11, c.ink);
    box(168, 127, 3, 9, c.red0);
    box(168, 127, 3, 2, c.glass);
    dot(170,132,c.lamp);
    for (const x of [162, 179]) {
      line(x, 88, x < 170 ? 166 : 176, 93, c.ink);
      line(x + 1, 88, x < 170 ? 166 : 176, 92, c.ink);
    }
    box(164, 77, 15, 11, c.black);
    box(165, 78, 13, 8, c.glass);
    box(166, 78, 2, 7, c.wall1);
    box(169, 79, 5, 6, c.lamp);
    box(170, 80, 3, 4, '#fffce0');
    box(176, 78, 1, 7, c.wall0);
    for (const x of [164,168,174,178]) box(x, 78, 1, 8, c.ink);
    box(160, 87, 23, 2, c.black);
    box(162, 89, 19, 2, c.ink);
    box(161, 87, 15, 1, c.wall2);
    for (let x = 160; x <= 182; x += 2) box(x, 84, 1, 3, c.ink);
    box(159, 83, 25, 1, c.ink);
    box(161, 83, 6, 1, c.wall1);
    box(162, 76, 19, 2, c.black);
    poly(c.red0, 162,76, 170,71, 174,71, 181,76);
    poly(c.red2, 163,76, 170,71, 173,72, 175,76);
    line(164, 75, 170, 72, c.snowCover > .25 ? c.snow : c.red3);
    box(170, 69, 2, 3, c.black);
    box(169, 70, 4, 1, c.ink);
  }
  function fence(points) {
    for (let i = 1; i < points.length; ++i) {
      const [x,y] = points[i - 1], [u,v] = points[i];
      for (const dy of [-5,-2]) {
        line(x,y + dy,u,v + dy,c.dirt);
        line(x,y + dy - 1,u,v + dy - 1,c.path);
      }
    }
    for (const [x,y] of points) {
      box(x, y - 7, 2, 8, c.rock1);
      box(x, y - 7, 1, 7, c.wall2);
      box(x, y - 7, 2, 1, c.wall3);
    }
  }
  function wildflowers(x, y, r, count) {
    for (let i = 0; i < count; ++i) {
      const u = x + rnd(2 * r) - r, v = y + rnd(r) - F(r / 2), s = rnd(5);
      line(u, v, u + 1, v + 3 + rnd(3), c.pine1);
      dot(u - 1, v + 2, c.grass);
      const ink = s === 1 ? c.yellow : s < 3 ? c.wall3 : c.lilac;
      box(u - 1, v, 3, 1, ink);
      box(u, v - 1, 1, 3, ink);
      dot(u, v, s < 3 ? c.yellow : c.violet);
    }
  }
  function headland() {
    seed = 4033;
    // 被浪花冲刷的礁石与山脚。
    poly(c.deep, 94,179, 108,164, 136,151, 213,139, 240,152, 240,220, 164,220, 130,199, 127,187);
    poly(c.crack, 101,175, 114,154, 137,143, 157,136, 209,127, 240,121, 240,220, 168,220,
      150,191, 127,183, 121,177);
    for (const v of [[99,159,31,19],[115,149,36,31],[128,143,22,31],[143,146,35,39],
      [109,167,23,16],[127,162,18,24],[143,168,32,24],[156,156,31,37],[173,161,35,41],
      [148,186,30,16],[170,184,24,24],[125,179,19,11],[182,176,24,30]]) rocky(...v);
    for (const v of [[94,172,10,7],[88,177,12,5],[118,181,11,7],[134,187,13,7],
      [64,188,20,10],[76,193,16,7],[49,196,12,5],[38,169,8,4],[33,172,5,2]]) rocky(...v,true);
    for (const v of [[136,155,4,0],[149,161,7,0],[119,159,6,0],[159,173,5,0],
      [170,183,6,1],[185,188,6,1],[108,166,4,0],[129,174,3,0]]) bush(...v);
    // 远端针叶林、草坪与塔院。
    for (let x = 213; x < 248; x += 3) pine(x, 133 + rnd(5), 18 + rnd(17));
    for (let x = 205; x < 245; x += 6) bush(x, 128 - rnd(6), 6, 0);
    poly(c.pine1, 106,159, 121,149, 150,138, 180,134, 217,128, 240,123, 240,220,
      186,220, 184,187, 170,178, 160,161, 135,154, 119,157);
    poly(c.turf, 110,155, 132,145, 153,137, 190,133, 225,129, 240,125, 240,220,
      199,220, 186,188, 174,173, 169,154, 154,151, 128,151);
    for (let i = 0; i < 190; ++i) {
      const x = 120 + rnd(122), y = 136 + Math.max(0,F((169 - x) * .3)) + rnd(7);
      box(x, y, 1 + rnd(5), 1, [c.grass,c.pine3,c.sunlit][rnd(3)]);
    }
    lanternHouse();
    for (let x = 211; x <= 244; x += 3) bush(x, 135 - rnd(4), 4, 1);
    lighthouse();
    poly(c.pine3, 177,141, 199,136, 240,135, 240,173, 211,160, 193,148);
    // 石阶接向蜿蜒的海边步道。
    poly(c.sand, 165,139, 176,139, 195,143, 214,144, 240,151, 240,164, 214,153, 187,148);
    poly(c.path, 168,139, 175,139, 196,144, 214,145, 240,152, 240,159, 211,150, 193,148);
    for (let i = 0; i < 42; ++i) {
      const x = 174 + rnd(70), y = 140 + F((x - 174) * .21) + rnd(4);
      box(x, y, 1 + rnd(3), 1, [c.sand,c.dirt,c.path][rnd(3)]);
    }
    for (let x = 112; x < 172; x += 3) {
      const y = 151 + F(Math.abs(142 - x) * .12) - rnd(4);
      bush(x, y, 4, x < 143 ? 1 : 2);
    }
    fence([[127,148],[137,145],[147,142],[157,141]]);
    fence([[182,149],[192,152],[203,154],[215,158],[228,162],[241,168]]);
    for (let x = 162; x < 247; x += 4) {
      const y = 158 + F((x - 162) * .22) + rnd(6);
      bush(x, y, 7, 1);
      bush(x + 2, y - 4, 5, 2);
    }
    for (let x = 181; x < 248; x += 4) {
      for (let y = 165; y < 224; y += 5) {
        if (x > 176 + (y - 165) * .24) bush(x + rnd(3), y, 5, y < 179 ? 2 : 1);
      }
    }
    for (const v of [[188,158,6,5],[204,165,7,6],[222,173,10,8],[215,187,9,9],[230,198,12,14]]) wildflowers(...v);
    // 近景灌丛把视线引向海面。
    poly(c.pine0, 0,182, 10,189, 23,201, 43,207, 53,218, 71,220, 0,220);
    for (let x = -5; x < 69; x += 4) {
      const y = 185 + F(x * .55) + rnd(6);
      bush(x, y, 6, 1);
      for (let j = y + 4; j < 226; j += 5) bush(x, j, 6, rnd(2));
    }
    for (let x = 150; x < 249; x += 4) {
      const y = 222 - F((x - 150) * .41) + rnd(6);
      for (let j = y; j < 228; j += 5) bush(x, j, 6, j === y ? 1 : rnd(2));
    }
    for (const v of [[7,193,8,7],[23,203,8,6],[43,213,6,5],[184,212,9,7],[213,208,13,12],[236,192,9,8]]) wildflowers(...v);
  }

  function sail(x, y, scale, t) {
    const X = n => R(x + n * scale), Y = n => R(y + n * scale);
    const shape = (color, ...points) => poly(color, ...points.map((n,i) => (i % 2 ? Y : X)(n)));
    const tip = sin(t * 1.5);
    for (let i = 0; i < 8; i++) {
      const w = (13 - i) * scale;
      g.globalAlpha = .55 - i * .045;
      box(x + sin(i + t * 3) * 2 - w / 2, y + i * 2 + 2, w, 1, i < 2 ? c.deep : c.white);
    }
    g.globalAlpha = 1;
    line(X(0),Y(-29), X(0),Y(-3),c.ink);
    shape(c.wall1, X(0) - X(0) - 1,-27, -2,-6, -13,-6);
    shape(c.wall3, -1,-27, -3,-9, -12,-7);
    shape(c.wall2, 1,-26, 6,-20, 10,-12, 11,-6, 1,-6);
    shape(c.wall3, 1,-25, 5,-20, 8,-12, 8,-8, 1,-8);
    shape(c.red2, 0,-29, 7,-28 + tip, 0,-26);
    shape(c.wall2, -6,-5, 3,-5, 6,-3, -6,-3);
    shape(c.red1, -13,-3, 13,-3, 10,1, -8,1);
    box(X(-11),Y(-3),22 * scale,1,c.wall3);
    box(X(-8),Y(0),17 * scale,1,c.ink);
    box(X(-12),Y(1),22 * scale,1,c.foam);
    if (c.night > .4) dot(X(-2),Y(-4),c.lamp);
  }
  function water(t, speed, sunX) {
    seed = 91203;
    for (let i = 0; i < 215; ++i) {
      const x = rnd(200), y = 124 + rnd(92), n = rnd(99), v = (y - 123) / 97;
      const a = sin(t * speed * (1.2 + v) + n);
      if (a < -.55) continue;
      const w = 1 + F((a + 1) * (1 + v * 3));
      g.globalAlpha = clamp(.32 + a * .53);
      box(x + a * (1 + v * 3), y, w, 1, n % 3 ? c.foam : c.ripple);
    }
    for (let i = 0; i < 86; i++) {
      const y = 124 + rnd(87), x = sunX + (rnd(51) - 25) * (.32 + (y - 124) / 100);
      const a = sin(t * speed * 2.4 + i * 5.3);
      if (a < 0) continue;
      g.globalAlpha = a * .83;
      box(x + a * 1.7, y, 1 + F(5 * a), 1, c.glare);
    }
    g.globalAlpha = 1;
    sail(116 + sin(t * .05) * 4, 134 + sin(t) * .45, .43, t);
    sail(51 + sin(t * .045) * 9, 159 + sin(t * 1.45) * .82, 1.05, t);
  }
  function breakers(t, speed) {
    seed = 722;
    const edges = [[93,179,16],[109,182,14],[125,188,17],[137,194,12],[148,201,22],
      [155,207,21],[164,211,12],[62,198,26],[48,201,13],[35,173,10],[87,182,10]];
    for (const [x,y,w] of edges) {
      const phase = t * speed * 1.6 + x;
      const a = sin(phase), u = x - R(a * 2);
      box(u - 1,y,w,1,c.deep);
      box(u - 3,y + 1,w - 4,1,c.foam);
      box(u + w - 6,y + 1,6,1,c.swell);
      for (let j = 0; j < 12; ++j) {
        const dx = rnd(w + 7) - 5, s = sin(j + phase);
        const dy = rnd(5) - 1 + F(1.4 * s);
        if (s > -.58) box(u + dx, y + dy, 1 + rnd(3), 1, s > .5 ? c.white : c.foam);
      }
      if (a > .5 && w > 13) {
        for (let i = 0; i < 5; i++) dot(u - i + rnd(3), y - 1 - rnd(4) * a, c.white);
      }
    }
  }
  function beam(t) {
    if (c.night <= .08) return;
    const angle = t * .58, dir = sin(angle), length = R(153 * Math.abs(dir));
    for (let i = 1; i < length; ++i) {
      const x = 171 + i * Math.sign(dir);
      if (x > 239) break;
      const y = 81 + R(i * .063 * cos(angle));
      const h = 1 + F(i * .105);
      const alpha = c.night * (.34 - .25 * i / length);
      g.globalAlpha = alpha;
      const top = Math.max(69, y - h);
      box(x, top, 1, y + h + 1 - top, '#ffe695');
      g.globalAlpha = alpha * .62;
      box(x, Math.max(69,y - F(h * .58)), 1, h + 1, '#fff8bb');
    }
    g.globalAlpha = 1;
  }
  function birds(t) {
    for (let i = 0; i < 3; i++) {
      const x = R(((t * 2.6 + 43 + i * 15) % 290) - 14);
      const y = R(91 + i * 4 + sin(t * .65 + i) * 2);
      const flap = R(sin(t * 2.9 + i * .9) * 1.1 - .8), span = i === 1 ? 4 : 3;
      line(x - span, y + flap, x - 1, y - 1, c.isleShade);
      line(x + 1, y - 1, x + span, y + flap, c.isleShade);
      dot(x, y, c.isleShade);
    }
  }
  window.drawCoast = function (ctx, env) {
    const { t, day, dusk, snow, rain, wind, sunX } = env;
    const key = [day,dusk,rain,snow].map(x => R(x * 36)).join('/');
    if (key !== state) {
      c = palette(day, dusk, rain, snow);
      seed = 7193;
      back = layer(skyline);
      shore = layer(headland);
      state = key;
    }
    g = ctx;
    g.save();
    g.imageSmoothingEnabled = false;
    const speed = 1 + Math.min(wind, 60) / 55;
    g.drawImage(back,0,0);
    water(t, speed, sunX);
    if (c.night < .65 && rain < .7) birds(t);
    beam(t);
    g.drawImage(shore,0,0);
    breakers(t, speed);
    if (c.night > .15) {
      const flash = Math.pow(Math.max(0, cos(t * .58)), 8);
      for (let i = 8; i >= 2; i--) {
        g.globalAlpha = (.024 + .042 * flash) * c.night;
        box(171 - i, 81 - F(i * .72), 2 * i + 1, 1 + F(i * .72) * 2, '#ffde75');
      }
      g.globalAlpha = c.night;
      box(169,80,5,3,'#fff8b4');
      box(170,79,3,5,'#fffdd7');
    }
    g.restore();
  };
})();
