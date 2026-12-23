/* Prachi & Divyam | Each card uses 756 x 1344 artwork coordinates. */
function Invitation(images, paper, wax, create, folds, overlay) {
  const W = 756, H = 1344, X = W / 2, PI = Math.PI, T = 2 * PI, AH = 896;
  const { sin, cos, pow, exp, floor, min, max, round } = Math;
  const clamp = (x) => min(1, max(0, x)), mix = (a, b, x) => a + (b - a) * x;
  const smooth = (x) => (x = clamp(x), x * x * (3 - 2 * x));
  const during = (v, a, b) => smooth((v - a) / (b - a)), bell = (x, width) => exp(-.5 * (x / width) ** 2);
  const pos = [
    0,
    H - 276,
    H + AH,
    2 * H + AH,
    3 * H + AH,
    4 * H + AH,
    5 * H + AH
  ];
  const cards = [
    0,
    pos[2],
    pos[3],
    pos[4],
    pos[5],
    pos[6]
  ];
  let seed = 91823;
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const grad = (g, cols) => {
    for (const a of cols)g.addColorStop(...a);
    return g;
  };

  function layer(w, h, fn, scale = 1) {
    const c = create(round(w * scale), round(h * scale)), p = c.getContext('2d');
    p.scale(scale, scale);
    p.imageSmoothingEnabled = true;
    p.imageSmoothingQuality = 'high';
    fn(p, c);
    return c;
  }

  function line(c, x, y, x1, y1, color, w = 1) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x1, y1);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }

  function disc(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, T);
    c.fillStyle = color;
    c.fill();
  }

  function glowTile(a, b) {
    return layer(160, 160, (c) => {
      c.fillStyle = grad(c.createRadialGradient(80, 80, 0, 80, 80, 80), [
        [
          0,
          a
        ],
        [
          .22,
          b
        ],
        [
          1,
          'rgba(255,185,70,0)'
        ]
      ]);
      c.fillRect(0, 0, 160, 160);
    });
  }
  const glow = glowTile('rgba(255,255,240,1)', 'rgba(255,218,113,.56)');
  const flare = glowTile('rgba(255,255,253,.99)', 'rgba(255,253,201,.72)');

  function shine(c, x, y, r, alpha = 1, source = glow, ry = r) {
    if (alpha < .002 || r <= 0 || ry <= 0) return;
    const a = c.globalAlpha;
    c.globalAlpha = a * clamp(alpha);
    c.drawImage(source, x - r, y - ry, r * 2, ry * 2);
    c.globalAlpha = a;
  }
  const star = layer(156, 156, (c) => {
    c.translate(78, 78);
    shine(c, 0, 0, 78, .89);
    shine(c, 0, 0, 33, 1, flare);
    for(let i = 0; i < 4; i++){
      c.rotate(PI / 2);
      c.beginPath();
      c.moveTo(-8, 0);
      c.quadraticCurveTo(-1, -5, 0, -(i % 2 ? 74 : 50));
      c.quadraticCurveTo(2, -5, 7, 0);
      c.fillStyle = '#fffeed';
      c.fill();
    }
  });

  function sparkle(c, x, y, r, v, rot = 0) {
    if (v < .01) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    shine(c, 0, 0, r * (.5 + .5 * v), v, star);
    c.restore();
  }
  const paperGrain = layer(252, 252, (p) => {
    let a = p.createImageData(252, 252);
    for(let i = 0; i < a.data.length; i += 4){
      const lum = rand() > .4 ? 255 : 65;
      a.data[i] = lum;
      a.data[i + 1] = lum * .84;
      a.data[i + 2] = lum * .55;
      a.data[i + 3] = rand() * 17;
    }
    p.putImageData(a, 0, 0);
  });
  const darkInk = '#583721', burnish = '#90602e', gilt = '#b88540';

  function label(c, s, y, sz, f = '', ink = darkInk, x = X, spacing = 0) {
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillStyle = ink;
    c.font = f + ' ' + sz + 'px "Cormorant Garamond", Georgia, serif';
    if (!spacing) c.fillText(s, x, y);
    else {
      let widths = [
        ...s
      ].map((l) => c.measureText(l).width);
      let left = x - (widths.reduce((a, b) => a + b, 0) + spacing * (s.length - 1)) / 2;
      [
        ...s
      ].forEach((l, i) => {
        c.fillText(l, left + widths[i] / 2, y);
        left += widths[i] + spacing;
      });
    }
    c.restore();
  }

  function rosette(c, x, y, r, color, inside, petals = 12) {
    c.save();
    c.translate(x, y);
    c.scale(r / 40, r / 40);
    c.lineWidth = 1.1;
    c.strokeStyle = color;
    c.fillStyle = inside;
    for(let i = 0; i < petals; i++){
      c.rotate(T / petals);
      c.beginPath();
      c.moveTo(0, -8);
      c.bezierCurveTo(-6, -16, -9, -24, 0, -40);
      c.bezierCurveTo(9, -24, 6, -16, 0, -8);
      c.fill();
      c.stroke();
      line(c, 0, -15, 0, -32, color, .95);
      disc(c, 0, -45, 1.9, color);
    }
    disc(c, 0, 0, 10, color);
    disc(c, 0, 0, 8, inside);
    disc(c, 0, 0, 5.7, color);
    c.restore();
  }

  function flourish(c, x, y, w = 165, color = gilt, sep = false) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = color;
    c.fillStyle = color;
    for(let j = 0; j < 2; j++){
      c.scale(-1, 1);
      line(c, 46, 0, w, 0, color, 1.3);
      disc(c, w + 7, 0, 2.6, color);
      c.beginPath();
      c.moveTo(20, 0);
      c.bezierCurveTo(34, 6, 44, -16, 54, -5);
      c.bezierCurveTo(63, 3, 42, 10, 47, -1);
      c.stroke();
      for(let m = 0; m < 2; m++){
        c.scale(1, -1);
        c.beginPath();
        c.moveTo(18, 0);
        c.bezierCurveTo(43, 0, 47, -22, 76, -10);
        c.stroke();
        c.beginPath();
        c.moveTo(61, -13);
        c.quadraticCurveTo(71, -20, 88, -6);
        c.quadraticCurveTo(70, -7, 61, -13);
        c.fill();
        disc(c, 39, -14, 2.7, color);
      }
    }
    rosette(c, 0, 0, sep ? 24 : 20, color, sep ? '#fdf2d7' : '#fff5de');
    c.restore();
  }
  const join = layer(W, 80, (c) => {
    let g = grad(c.createLinearGradient(0, 0, W, 0), [
      [
        0,
        '#8d5422'
      ],
      [
        .18,
        '#ffe6a1'
      ],
      [
        .35,
        '#bd813a'
      ],
      [
        .55,
        '#ffe9b5'
      ],
      [
        .76,
        '#9d6527'
      ],
      [
        1,
        '#ffdd8c'
      ]
    ]);
    c.fillStyle = g;
    c.fillRect(0, 36, W, 8);
    line(c, 0, 40, W, 40, '#fff2c8', 2);
    for (const r of [31, 27]){
      disc(c, X, 40, r, r === 31 ? g : '#fff4da');
    }
    rosette(c, X, 40, 20, '#ac702c', '#fff5d8');
  }, 1.5);

  // Coordinates of the four seams in the 941 x 1672 paper texture.
  const pw = 941, ph = 1672, px = 470.5, py = 826;
  const ly = [0, 140, 180, 220, 260, 300, 340, 380, 420, 460, 500, 540, 580, 620, 660, 700, 740, 780, 826];
  const lx = [0, 1, 25, 49, 73, 98, 123, 149, 175, 202, 231, 259, 287, 316, 345, 374, 403, 432, 470.5];
  const by = [
    826,
    860,
    900,
    940,
    980,
    1020,
    1060,
    1100,
    1140,
    1180,
    1220,
    1260,
    1300,
    1340,
    1380,
    1420,
    1460,
    1490,
    ph
  ];
  const bx = [470.5, 452, 421, 391, 361, 331, 303, 273, 244, 216, 187, 159, 131, 103, 75, 48, 20, 0, 0];
  const lt = lx.map((v, i) => [
      v,
      ly[i]
    ]), rt = lt.map(([x, y], i) => [
      pw - x - (i > 9 && i < lt.length - 1 ? 1.5 : 0),
      y
    ]);
  const lb = bx.map((v, i) => [
      v,
      by[i]
    ]), rb = lb.map(([x, y], i) => [
      pw - x - (i > 0 && i < lb.length - 2 ? 1.5 : 0),
      y
    ]);
  const panels = [
    [
      ...lt,
      ...rt.slice().reverse()
    ],
    [
      ...lb,
      ...rb.slice().reverse()
    ],
    [
      ...lt,
      ...lb
    ],
    [
      ...rt,
      ...rb
    ]
  ];
  const [light, left, right, bottom, top] = folds.children;
  const ink = overlay.getContext("2d");
  const paperFaces = [
    top,
    bottom,
    left,
    right
  ];
  panels.forEach((points, i) => {
    const shape = points.map(([x, y]) => 100 * x / pw + "% " + 100 * y / ph + "%").join(",");
    paperFaces[i].style.clipPath = "polygon(" + shape + ")";
  });

  // Rotate each sheet around its hinge with CSS perspective.
  function foldPaper(zoom, open, lower, side, opacity) {
    folds.style.transform = "scale(" + zoom + ")";
    light.style.opacity = opacity;
    top.style.transform = "rotateX(" + open + "rad)";
    bottom.style.transform = "rotateX(" + -lower + "rad)";
    left.style.transform = "rotateY(" + -side + "rad)";
    right.style.transform = "rotateY(" + side + "rad)";
  }
  const seal = layer(440, 440, (c) => {
    c.shadowColor = 'rgba(99,50,4,.44)';
    c.shadowBlur = 19;
    c.shadowOffsetY = 14;
    c.shadowOffsetX = 3;
    c.drawImage(wax, 47, 47, 346, 346);
    c.shadowBlur = 4;
    c.shadowOffsetY = 4;
    c.shadowOffsetX = 1;
    c.drawImage(wax, 47, 47, 346, 346);
  }, 1.3);
  const envelopeGems = [
    [206, 22],
    [882, 136],
    [186, 280],
    [473, 414],
    [164, 613],
    [44, 475],
    [795, 641],
    [862, 975],
    [340, 287],
    [95, 1024],
    [659, 1398],
    [253, 1503],
    [479, 1626],
    [453, 1181],
    [749, 1421],
    [170, 1556]
  ];
  const specks = Array.from({
    length: 136
  }, () => [
      rand() * T,
      rand(),
      rand(),
      rand(),
      rand()
    ]);

  function mark(c, x, y, sx, sy, t, alpha = 1) {
    c.save();
    c.translate(x, y);
    c.scale(sx, sy);
    c.globalAlpha *= alpha;
    c.drawImage(seal, -198, -198, 396, 396);
    let blink = bell(t % 3.6 - 1.1, .21);
    sparkle(c, -75, -82, 32, blink, -.19);
    sparkle(c, 69, 76, 25, bell(t % 3.6 - 1.91, .21), .1);
    sparkle(c, 95, -38, 21, bell(t % 3.6 - 1.67, .17), .25);
    let s = clamp(((t + .38) % 3.6 - .68) / 1.83);
    if (s > 0 && s < 1) {
      c.beginPath();
      c.arc(0, 0, 143, 0, T);
      c.clip();
      c.rotate(.4);
      const k = mix(-253, 253, s), g = c.createLinearGradient(k - 90, 0, k + 90, 0);
      grad(g, [
        [
          0,
          '#ffeda400'
        ],
        [
          .26,
          '#ffe6ad26'
        ],
        [
          .5,
          '#fff7d285'
        ],
        [
          .55,
          '#fffac64b'
        ],
        [
          .83,
          '#ffecab29'
        ],
        [
          1,
          '#ffe09400'
        ]
      ]);
      c.fillStyle = g;
      c.fillRect(-200, -200, 400, 400);
    }
    c.restore();
  }

  function envelope(c, t, phase, waiting, ratio) {
    if (phase >= 4.96) return;
    c.setTransform(c.canvas.width / W, 0, 0, c.canvas.height / H, 0, 0);
    c.clearRect(0, 0, W, H);
    c.save();
    c.scale(W / pw, H / ph);
    const press = bell(phase - .34, .12), open = 1.62 * pow(during(phase, 1.35, 4.18), 1.24), lower = 1.62 * pow(during(phase, 2.3, 4.34), 1.12), side = 1.62 * pow(during(phase, 2.0, 4.25), 1.12), lit = during(phase, .9, 2.86);
    const z = 1 + .045 * during(phase, 0, 3.85);
    c.translate(px, py);
    c.scale(z, z);
    c.translate(-px, -py);
    foldPaper(z, open, lower, side, 1 - during(phase, 2.92, 4.57));
    let sun = t % 4.7 / 4.7;
    if (phase < 2.12) {
      c.save();
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = .36 * (1 - during(phase, 1.33, 2.12));
      let x = -600 + sun * 2080;
      let g = grad(c.createLinearGradient(x - 190, 0, x + 270, 200), [
        [
          0,
          '#ffdc9800'
        ],
        [
          .44,
          '#fffbda9a'
        ],
        [
          .67,
          '#ffe29044'
        ],
        [
          1,
          '#ffcb5b00'
        ]
      ]);
      c.fillStyle = g;
      c.fillRect(0, 0, pw, ph);
      c.restore();
      envelopeGems.forEach(([xx, yy], i) => {
        const v = bell((t + i * 2.705) % 4.8 - 2.4, .21) * (1 - during(phase, 1.45, 2.1));
        sparkle(c, xx, yy, 30 + i % 4 * 4, v, .2);
        shine(c, xx, yy, 82, v * .52);
      });
    }
    const radiant = lit * (1 - during(phase, 3.32, 4.96));
    if (radiant > .01) {
      c.save();
      c.globalCompositeOperation = 'source-over';
      shine(c, px, py, 160 + 520 * lit, .56 * radiant);
      shine(c, px, py, 60 + 300 * lit, radiant, flare);
      c.translate(px, py);
      c.rotate(.1 * t);
      for(let j = 0; j < 28; j++){
        c.rotate(2.4);
        let l = (290 + sin(j * 12.4) * 150) * (.4 + lit), w = 16 + 10 * sin(j * 10.34);
        let g = grad(c.createLinearGradient(0, 0, l, 0), [
          [
            0,
            '#fffce9'
          ],
          [
            1,
            '#fed17600'
          ]
        ]);
        c.fillStyle = g;
        c.globalAlpha = radiant * .36;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(l, -w);
        c.lineTo(l, w);
        c.closePath();
        c.fill();
      }
      c.restore();
    }
    if (open < 1.54) {
      const k = 4100 / (4100 - py * sin(open)), topY = ph / 2 + (py * cos(open) - ph / 2) * k;
      const size = k * (1 - .042 * press + .052 * during(phase, .4, 2.1)) * (waiting ? 1 + .012 * sin(t * 2.6) : 1);
      mark(c, px, topY, size, size * ratio * (.34 + .66 * cos(open)), phase > 0 ? phase : t, 1 - during(open, 1.27, 1.54));
    }
    if (phase > 1.7) {
      for (const [a, u, q, d, v] of specks){
        const p = clamp((phase - 1.7 - .93 * q) / (1.4 + d * 1.94));
        const r = (.24 + u) * 700 * (1 - (1 - p) ** 1.84), x = px + cos(a) * r, y = py + sin(a) * r * 1.44 - 60 * p;
        const f = sin(PI * p) * (1 - during(phase, 4.06, 4.9));
        shine(c, x, y, 7 + 8 * v, f * .9);
        if (v > .7) sparkle(c, x, y, 14 + 14 * d, f, p);
      }
    }
    c.restore();
  }

  // Gold foil scratch panels between the cover and the family invitation.
  const tiles = [
    {
      x: 78,
      w: 163,
      text: '10',
      label: 'DAY',
      size: 79
    },
    {
      x: 261,
      w: 234,
      text: 'February',
      label: 'MONTH',
      size: 49
    },
    {
      x: 515,
      w: 163,
      text: '2027',
      label: 'YEAR',
      size: 58
    }
  ];
  const tileY = 335, th = 176;

  function rounded(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function plaque(c, x, y, w, h, shape, stroke, weight = 1.25) {
    const r = 18;
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.arc(x + w, y, r, PI, PI / 2, true);
    c.lineTo(x + w, y + h - r);
    c.arc(x + w, y + h, r, -PI / 2, -PI, true);
    c.lineTo(x + r, y + h);
    c.arc(x, y + h, r, 0, -PI / 2, true);
    c.lineTo(x, y + r);
    c.arc(x, y, r, PI / 2, 0, true);
    c.closePath();
    if (shape) {
      c.fillStyle = shape;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = weight;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }

  function traceTile(c, x, y, w, h, fill, stroke, lineSize = 1.3) {
    rounded(c, x, y, w, h, 11);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.lineWidth = lineSize;
      c.strokeStyle = stroke;
      c.stroke();
    }
  }
  const makeStrip = () => layer(W, AH, (c) => {
      c.fillStyle = grad(c.createLinearGradient(0, 0, W, AH), [
        [
          0,
          '#f2ddc3'
        ],
        [
          .22,
          '#fff3e0'
        ],
        [
          .53,
          '#fffaf1'
        ],
        [
          .8,
          '#fff4e4'
        ],
        [
          1,
          '#edd1ac'
        ]
      ]);
      c.fillRect(0, 0, W, AH);
      c.save();
      c.globalAlpha = .66;
      for(let yi = 0; yi < AH; yi += 252)for(let xi = 0; xi < W; xi += 252)c.drawImage(paperGrain, xi, yi);
      c.restore();
      let glint = grad(c.createLinearGradient(0, 0, W, AH), [
        [
          0,
          '#855223'
        ],
        [
          .29,
          '#dca762'
        ],
        [
          .48,
          '#8c5524'
        ],
        [
          .7,
          '#e0b56d'
        ],
        [
          1,
          '#a46b30'
        ]
      ]);
      const corner = layer(223, 230, (p) => {
        p.drawImage(paper, 0, 0, 460, 470, -8, -6, 231, 236);
        p.globalCompositeOperation = 'destination-in';
        p.fillStyle = grad(p.createRadialGradient(0, 0, 40, 0, 0, 221), [
          [
            0,
            '#fff'
          ],
          [
            .59,
            '#fff8'
          ],
          [
            1,
            '#fff0'
          ]
        ]);
        p.fillRect(0, 0, 223, 230);
      }, 1.5);
      for(let side = 0; side < 4; side++){
        c.save();
        c.translate(side % 2 ? W : 0, side > 1 ? AH : 0);
        c.scale(side % 2 ? -1 : 1, side > 1 ? -1 : 1);
        c.drawImage(corner, 0, 0, 223, 230);
        c.restore();
      }
      const matte = grad(c.createRadialGradient(X, AH / 2, 170, X, AH / 2, 557), [
        [
          0,
          '#fff6e8'
        ],
        [
          .63,
          '#fff8eaf8'
        ],
        [
          .81,
          '#fff3e583'
        ],
        [
          1,
          '#ffecd300'
        ]
      ]);
      c.fillStyle = matte;
      c.fillRect(0, 0, W, AH);
      plaque(c, 25, 27, W - 50, AH - 54, null, glint, 1.45);
      plaque(c, 31, 33, W - 62, AH - 66, null, glint, .65);
      flourish(c, X, 105, 108);
      label(c, 'THE WEDDING', 175, 24, 'bold', burnish, X, 6.5);
      label(c, 'Save the Date', 268, 89, 'italic', darkInk);
      for (const q of tiles){
        const x = q.x, w = q.w, y = tileY;
        let g = grad(c.createLinearGradient(x, y, x + w, y + th), [
          [
            0,
            '#f4e1c4'
          ],
          [
            .43,
            '#fffcf1'
          ],
          [
            .83,
            '#f5e4c8'
          ],
          [
            1,
            '#ebcea2'
          ]
        ]);
        c.save();
        c.shadowBlur = 12;
        c.shadowColor = '#753a0c32';
        c.shadowOffsetY = 6;
        traceTile(c, x, y, w, th, g);
        c.restore();
        traceTile(c, x, y, w, th, null, glint, 1.6);
        plaque(c, x + 7, y + 7, w - 14, th - 14, null, '#c29a5d', .9);
        label(c, q.text, y + th * .5 + q.size * .30, q.size, q.text === 'February' ? 'italic' : '', darkInk, x + w / 2);
        label(c, q.label, y + th + 46, 23, 'bold', burnish, x + w / 2, 4.4);
      }
      flourish(c, X, 779, 126);
    }, 1.5);
  const foil = layer(W, th + 4, (c) => {
    let g = grad(c.createLinearGradient(82, 0, 685, 130), [
      [
        0,
        '#aa6b25'
      ],
      [
        .15,
        '#e5b363'
      ],
      [
        .28,
        '#ffeaab'
      ],
      [
        .47,
        '#d19943'
      ],
      [
        .65,
        '#ebbe70'
      ],
      [
        .78,
        '#fce2a3'
      ],
      [
        .97,
        '#be803c'
      ],
      [
        1,
        '#e6b968'
      ]
    ]);
    tiles.forEach(({ x, w }) => {
      const d = x + w / 2;
      traceTile(c, x, 2, w, th, g, '#a76a25');
      c.save();
      c.clip();
      for(let j = 0; j < 1800; j++){
        c.fillStyle = j % 2 ? '#8f430431' : '#fffed472';
        c.fillRect(x + rand() * w, rand() * th, rand() * 1.5, rand() * 1.5);
      }
      for(let j = 0; j < 42; j++){
        let k = .25 * j;
        line(c, d + cos(k) * 48, 90 + sin(k) * 48, d + cos(k) * 144, 90 + sin(k) * 144, '#fff4bb36', 1);
      }
      c.restore();
      plaque(c, x + 7, 9, w - 14, th - 14, null, '#fff5cf', 1.3);
      rosette(c, d, 89, 43, '#a8702c', '#f5d398', 16);
      rosette(c, d, 89, 27, '#ffefbc', '#c58d40', 12);
      disc(c, d, 89, 5, '#ffedaa');
    });
  }, 1.5);
  const mask = create(1134, 270), brush = mask.getContext('2d');
  let strip, locationOverlay;

  function pinMedallion(c, x, y, r = 24) {
    c.save();
    c.translate(x, y);
    c.shadowBlur = 8;
    c.shadowColor = '#6f3b0e2e';
    c.shadowOffsetY = 3;
    disc(c, 0, 0, r, '#b88540');
    c.restore();
    disc(c, x, y, r - 2.5, '#fff8ea');
    c.save();
    c.translate(x, y);
    c.strokeStyle = '#9c6429';
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(0, 0, r - 5, 0, T);
    c.stroke();
    c.fillStyle = '#965a22';
    c.beginPath();
    c.moveTo(0, 11.5);
    c.bezierCurveTo(-5, 5.5, -8.2, 1.2, -8.2, -2.5);
    c.arc(0, -2.5, 8.2, PI, 0, false);
    c.bezierCurveTo(8.2, 1.2, 5, 5.5, 0, 11.5);
    c.closePath();
    c.fill();
    disc(c, 0, -2.5, 3.1, '#fff8ea');
    c.restore();
  }

  function makeLocationOverlay() {
    const venues = [
      {
        y: 298,
        h: 328,
        event: 'ENGAGEMENT & LAGAN',
        time: '4 February 2027  ·  5 PM Onwards  ·  Dinner 8 PM',
        name: 'The Govishan Heritage',
        line1: 'Bazpur Rd, Kashipur',
        line2: 'Uttarakhand 244713'
      },
      {
        y: 726,
        h: 332,
        event: 'WEDDING CEREMONY',
        time: '10 February 2027  ·  7 PM Onwards  ·  Dinner 8 PM',
        name: 'Aarambh Hotel & Banquet',
        line1: 'Plot No. 362, Milak Lachchhi',
        line2: 'Greater Noida, Uttar Pradesh 203207'
      }
    ];
    return layer(W, H, (c) => {
      const glint = grad(c.createLinearGradient(64, 298, 692, 1058), [
        [0, '#8f5824'],
        [.26, '#dfa85d'],
        [.5, '#8f5824'],
        [.76, '#e0b46b'],
        [1, '#9d662b']
      ]);
      flourish(c, X, 126, 86);
      label(c, 'DIRECTIONS & MAPS', 174, 19, 'bold', burnish, X, 5);
      label(c, 'Venue Locations', 240, 68, 'italic', darkInk);

      for (const v of venues) {
        const x = 64, w = W - 128;
        c.save();
        c.shadowBlur = 16;
        c.shadowColor = '#6b380c24';
        c.shadowOffsetY = 6;
        const fill = grad(c.createLinearGradient(x, v.y, x + w, v.y + v.h), [
          [0, 'rgba(255,249,235,0.92)'],
          [.5, 'rgba(255,253,247,0.94)'],
          [1, 'rgba(250,236,210,0.91)']
        ]);
        plaque(c, x, v.y, w, v.h, fill);
        c.restore();
        plaque(c, x, v.y, w, v.h, null, glint, 1.5);
        plaque(c, x + 7, v.y + 7, w - 14, v.h - 14, null, '#c99f62', .85);
        pinMedallion(c, X, v.y, 24);
        label(c, v.event, v.y + 52, 21, 'bold', burnish, X, 3.6);
        label(c, v.time, v.y + 84, 23, 'italic', '#7c4f28');
        line(c, X - 132, v.y + 106, X - 14, v.y + 106, '#cfa366', 1);
        line(c, X + 14, v.y + 106, X + 132, v.y + 106, '#cfa366', 1);
        c.save();
        c.translate(X, v.y + 106);
        c.rotate(PI / 4);
        c.fillStyle = gilt;
        c.fillRect(-3.4, -3.4, 6.8, 6.8);
        c.restore();
        label(c, v.name, v.y + 153, 42, '', darkInk);
        label(c, v.line1, v.y + 189, 26, '', '#673919');
        label(c, v.line2, v.y + 219, 26, '', '#673919');
      }

      line(c, X - 145, 663, X - 18, 663, '#cfa366', 1.15);
      line(c, X + 18, 663, X + 145, 663, '#cfa366', 1.15);
      disc(c, X - 151, 663, 2.2, gilt);
      disc(c, X + 151, 663, 2.2, gilt);
      c.save();
      c.translate(X, 663);
      c.rotate(PI / 4);
      c.fillStyle = gilt;
      c.fillRect(-5, -5, 10, 10);
      c.fillStyle = '#fff8ea';
      c.fillRect(-2.4, -2.4, 4.8, 4.8);
      c.restore();
      label(c, 'We look forward to celebrating with you', 1114, 26, 'italic', '#754720');
    }, 1.5);
  }

  function scratchLine(c, x, y, xx, yy, r = 41) {
    c.lineWidth = r * 2;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = '#000';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(xx, yy);
    c.stroke();
  }

  function dateScene(c, t, automatic, strokes, progress, remaining) {
    if (!strip) strip = makeStrip();
    c.drawImage(strip, 0, 0, W, AH);
    let cover = 1 - smooth((progress - .86) / .14);
    if (cover > .001) {
      brush.save();
      brush.scale(1.5, 1.5);
      brush.clearRect(0, 0, W, 180);
      brush.drawImage(foil, 0, 0, W, 180);
      brush.save();
      brush.globalCompositeOperation = 'source-atop';
      let k = t % 3.6 / 3.6 * (W + 500) - 240;
      brush.fillStyle = grad(brush.createLinearGradient(k - 94, 0, k + 94, 38), [
        [
          0,
          '#ffffff00'
        ],
        [
          .47,
          '#fffde684'
        ],
        [
          .65,
          '#fffcdd4a'
        ],
        [
          1,
          '#ffedb000'
        ]
      ]);
      brush.fillRect(0, 0, W, 180);
      brush.restore();
      brush.globalCompositeOperation = 'destination-out';
      if (strokes) for (const a of strokes)scratchLine(brush, ...a);
      if (automatic > 0) {
        for(let i = 0; i < 120; i++){
          let n = clamp((automatic - i / 153) * 4.8), x = 19 + 6.1 * i, off = 12 * sin(i * .83) + 8 * cos(i * .77);
          if (n > 0) scratchLine(brush, x - 6, 203 + off, x + 37, 203 + off - 242 * n, 21 + 5 * cos(i * 1.77));
        }
      }
      brush.restore();
      c.globalAlpha = cover;
      c.drawImage(mask, 0, tileY - 2, W, 180);
      c.globalAlpha = 1;
      if (automatic > 0) {
        for (const [a, u, q, d, v] of specks){
          const f = clamp((automatic - u * .79) * 4.3), x = 32 + u * 752 + cos(a) * f * 114, y = tileY + q * th - 185 * f * d + 62 * f * f;
          if (x < 60 || x > 695 || f <= 0 || f >= 1) continue;
          const alpha = sin(f * PI);
          c.globalAlpha = alpha;
          disc(c, x, y, 1.5 + 2.1 * v, '#d49841');
          if (v > .58) sparkle(c, x, y, 16, alpha, f);
          c.globalAlpha = 1;
        }
      }
    }
    let fade = smooth((progress - .56) / .44);
    {
      if (fade < 1) {
        c.globalAlpha = 1 - fade;
        label(c, 'Scratch the gold to reveal the date', 665, 39, 'italic', darkInk);
        label(c, 'OR TAP TO REVEAL', 712, 23, 'bold', burnish, X, 3.1);
        c.globalAlpha = 1;
      }
      if (fade > 0) {
        c.globalAlpha = fade;
        const n = max(0, remaining || 0);
        if (n > 0) {
          let list = [
            floor(n / 86400),
            floor(n / 3600) % 24,
            floor(n / 60) % 60,
            n % 60
          ];
          list.forEach((v, j) => {
            let x = X + (j - 1.5) * 138;
            label(c, String(v).padStart(2, '0'), 666, 53, '', darkInk, x);
            label(c, [
              'DAYS',
              'HOURS',
              'MINUTES',
              'SECONDS'
            ][j], 707, 20, 'bold', burnish, x, 2.8);
            if (j < 3) disc(c, x + 69, 649, 3, gilt);
          });
        } else {
          label(c, 'Prachi & Divyam', 660, 58, 'italic');
          label(c, '10 FEBRUARY 2027', 712, 21, 'bold', burnish, X, 3.8);
        }
        c.globalAlpha = 1;
      }
    }
    sparkle(c, X + 50, 105, 21, .9 * bell(t % 2.8 - 1.4, .28));
    sparkle(c, X - 49, 779, 21, .85 * bell(t % 2.8 - .4, .22));
  }

  // Anchor points for each of the five cards in original image pixels.
  const lights = [
    [
      [243, 1290, 18],
      [531, 1290, 18],
      [181, 1130, 21],
      [595, 1131, 21],
      [334, 1128, 16],
      [438, 1128, 16],
      [86, 1223, 16],
      [690, 1223, 16],
      [274, 1247, 12],
      [501, 1247, 12],
      [386, 1083, 56]
    ],
    [
      [299, 1236, 28],
      [455, 1236, 28],
      [101, 1245, 18],
      [654, 1245, 18],
      [376, 1213, 33]
    ],
    [
      [184, 818, 25],
      [571, 817, 28],
      [46, 811, 27],
      [710, 811, 27],
      [252, 1072, 22],
      [501, 1070, 22],
      [68, 348, 20],
      [679, 348, 20],
      [110, 281, 16],
      [646, 281, 16],
      [138, 168, 12],
      [211, 168, 14],
      [547, 167, 16],
      [617, 168, 16],
      [38, 999, 18],
      [715, 997, 18]
    ],
    [
      [143, 279, 12],
      [161, 271, 17],
      [185, 274, 18],
      [204, 275, 12],
      [555, 279, 15],
      [573, 272, 17],
      [597, 275, 16],
      [612, 276, 14],
      [379, 1236, 60],
      [341, 1239, 15],
      [418, 1239, 15],
      [274, 1242, 14],
      [483, 1242, 14],
      [180, 1174, 25],
      [576, 1173, 25]
    ],
    [
      [609, 166, 25],
      [539, 138, 14],
      [156, 170, 22],
      [102, 226, 18]
    ],
    [
      [608, 162, 32],
      [101, 224, 15],
      [228, 1316, 16],
      [274, 1283, 12],
      [482, 1283, 12],
      [528, 1316, 16],
      [378, 1244, 24]
    ]
  ];
  const bulbs = [
    [],
    [],
    [
      [122, 107],
      [151, 105],
      [207, 99],
      [237, 91],
      [261, 85],
      [289, 72],
      [314, 55],
      [326, 45],
      [350, 22],
      [364, 7],
      [191, 50],
      [213, 64],
      [236, 75],
      [261, 84],
      [286, 91],
      [313, 96],
      [338, 99],
      [363, 101],
      [389, 102],
      [419, 100],
      [444, 96],
      [470, 91],
      [495, 84],
      [519, 75],
      [544, 65],
      [566, 50],
      [630, 108],
      [603, 105],
      [550, 99],
      [519, 90],
      [490, 83],
      [465, 70],
      [441, 53],
      [425, 42],
      [411, 27],
      [393, 7],
      [219, 130],
      [259, 118],
      [286, 104],
      [321, 75],
      [434, 74],
      [470, 106],
      [492, 119],
      [523, 130]
    ],
    [
      [142, 223],
      [172, 218],
      [202, 208],
      [231, 195],
      [256, 186],
      [283, 172],
      [295, 157],
      [308, 139],
      [328, 145],
      [346, 124],
      [359, 103],
      [274, 119],
      [302, 133],
      [351, 146],
      [378, 149],
      [406, 147],
      [431, 142],
      [457, 131],
      [481, 119],
      [398, 103],
      [412, 123],
      [429, 139],
      [449, 148],
      [473, 173],
      [495, 187],
      [524, 195],
      [554, 209],
      [583, 219],
      [611, 223]
    ],
    [],
    []
  ];
  const gems = [
    [
      [299, 161],
      [399, 182],
      [378, 265],
      [326, 337],
      [443, 376],
      [492, 323],
      [386, 708],
      [416, 753],
      [381, 1181],
      [271, 523],
      [439, 471]
    ],
    [
      [379, 60],
      [364, 143],
      [317, 512],
      [347, 708],
      [356, 1196],
      [453, 1278],
      [595, 995]
    ],
    [
      [167, 210],
      [580, 212],
      [300, 395],
      [450, 527],
      [378, 881],
      [569, 834],
      [378, 943],
      [175, 127],
      [599, 734]
    ],
    [
      [375, 64],
      [375, 204],
      [317, 433],
      [488, 489],
      [375, 591],
      [202, 594],
      [557, 596],
      [74, 532],
      [652, 414],
      [379, 1102],
      [555, 1135],
      [171, 291],
      [585, 298],
      [275, 119],
      [461, 137],
      [245, 444],
      [470, 447]
    ],
    [
      [156, 177],
      [535, 139],
      [604, 113],
      [513, 701],
      [258, 667],
      [376, 636],
      [252, 810],
      [491, 793],
      [376, 712],
      [104, 232]
    ],
    [
      [102, 232],
      [608, 148],
      [147, 136],
      [117, 1086],
      [640, 1086],
      [378, 1222],
      [228, 1312],
      [528, 1312]
    ]
  ];
  const spray = Array.from({
    length: 66
  }, () => [
      rand(),
      rand(),
      rand(),
      rand()
    ]);
  const dust = Array.from({
    length: 72
  }, () => [
      rand(),
      rand(),
      rand(),
      rand(),
      rand()
    ]);
  const petals = Array.from({
    length: 22
  }, (_, i) => ({
      speed: 48 + rand() * 55,
      side: i % 2,
      u: rand(),
      v: rand(),
      s: .35 + rand() * .74,
      a: T * rand(),
      z: rand(),
      j: i % 3
    }));
  const allPetals = [
    [
      '#a92e41',
      '#e56568',
      '#ffc3b0'
    ],
    [
      '#cb5360',
      '#ed8b87',
      '#ffe1c5'
    ],
    [
      '#d17618',
      '#f6b43d',
      '#ffdf89'
    ]
  ];

  function flower(c, x, y, angle, q, tilt, hue, alpha) {
    let chars = allPetals[hue];
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(q, q);
    const k = sin(tilt), b = cos(tilt), d = 2.5 * k;
    let g = grad(c.createLinearGradient(-8, -5, 9, 8), [
      [
        0,
        chars[2]
      ],
      [
        .28,
        chars[1]
      ],
      [
        .78,
        chars[0]
      ],
      [
        1,
        chars[1]
      ]
    ]);
    c.globalAlpha = alpha;
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 12);
    c.bezierCurveTo(-4 * b + d, 10, -15 * b + 2 * d, -5, -9 * b + d, -9);
    c.bezierCurveTo(-5 * b + d, -13, -2 * b + d, -11, 0, -9);
    c.bezierCurveTo(4 * b, -14, 13 * b + 2 * d, -9, 11 * b + d, -3);
    c.quadraticCurveTo(9 * b + d, 6, 0, 12);
    c.fill();
    c.fillStyle = chars[2] + '77';
    c.beginPath();
    c.moveTo(-9 * b + d, -9);
    c.quadraticCurveTo(3 * b, 1, 0, 12);
    c.quadraticCurveTo(4 * b, -3, -9 * b + d, -9);
    c.fill();
    c.restore();
  }

  function water(c, x, y, h, width, t, night) {
    c.save();
    c.translate(x, y);
    c.globalCompositeOperation = 'source-over';
    for(let j = 0; j < spray.length; j++){
      const [u, a, q, v] = spray[j], p = (q + t * (1.13 + v * .43)) % 1, dir = j % 2 ? -1 : 1;
      const x1 = dir * (p * width * (a * .88 + .12) + sin(t * 3) * p), y1 = -4 * h * (.48 + u * .5 + .035 * sin(t * 4 + j)) * p * (1 - p);
      c.globalAlpha = .18 + .59 * sin(p * PI);
      line(c, x1, y1, x1 + .8 * dir, y1 + h * (p - .5) * .15, night ? '#fdf3d8' : '#dafffc', .32 + v);
    }
    c.lineWidth = .85;
    for(let j = 0; j < 3; j++){
      let p = (t * .65 + j / 3) % 1;
      c.strokeStyle = '#e2ffff';
      c.globalAlpha = .66 * sin(p * PI);
      c.beginPath();
      c.ellipse(0, 2, width * (.73 + p * 1.08), 2.4 + p * 4.4, 0, 0, T);
      c.stroke();
    }
    c.restore();
  }

  function scene(c, i, t, adv) {
    c.save();
    c.beginPath();
    c.rect(0, -.25, W, H + .5);
    c.clip();
    c.drawImage(images[i], 0, -.17, W, H + .34);
    if (i === 5) {
      if (!locationOverlay) locationOverlay = makeLocationOverlay();
      c.drawImage(locationOverlay, 0, 0, W, H);
    }
    if (!adv) {
      c.restore();
      return;
    }
    const night = i === 3;
    if (i === 0) {
      water(c, 385, 1214, 82, 31, t, false);
      water(c, 291, 1214, 22, 8, t + .18, false);
      water(c, 483, 1214, 24, 9, t + .12, false);
      shine(c, 386, 1083, 128, .16 + .07 * sin(.85 * t));
      shine(c, 70, 793, 281, .21 + .18 * sin(t * .93));
    } else if (i === 1) {
      water(c, 199, 1314, 55, 15, t, false);
      water(c, 557, 1314, 55, 15, t + .5, false);
      shine(c, 603, 983, 144, .32 + .14 * sin(1.6 * t));
    } else if (i === 3) {
      water(c, 169, 1293, 60, 16, t, true);
      water(c, 585, 1293, 60, 16, t + .63, true);
      water(c, 378, 1283, 46, 13, t + .28, true);
      for(let j = 0; j < 18; j++){
        const y = 1300 + j * 17 % 44, w = (.4 + .3 * cos(t * 3 + j)) * 24;
        line(c, 378 - w + 10 * sin(t + 4 * j), y, 378 + w + 10 * sin(t + 4 * j), y, 'rgba(255,235,170,' + (.3 + .24 * sin(t * 2.1 + j * 2.4)) + ')', 1.3);
      }
      shine(c, 378, 1254, 214, .21 + .08 * sin(t * 1.7));
    } else if (i === 5) {
      water(c, 378, 1244, 42, 16, t, false);
      water(c, 314, 1264, 16, 6, t + .24, false);
      water(c, 442, 1264, 16, 6, t + .12, false);
      shine(c, 608, 162, 95, .18 + .08 * sin(1.3 * t));
    }
    c.save();
    c.globalCompositeOperation = 'source-over';
    for(let j = 0; j < bulbs[i].length; j++){
      const [x, y] = bulbs[i][j], k = (sin(t * 2.5 + x * .024) + 1) / 2, a = .15 + .72 * k * k;
      shine(c, x, y, 12 + 8 * k, a, flare);
      if (j % 7 === 2) sparkle(c, x, y, 15, k ** 6, .26);
    }
    lights[i].forEach(([x, y, r], j) => {
      let f = .53 + .12 * sin(t * 4 + j * 2.9) + .066 * sin(t * 10.7 + j * 1.2) + .25 * sin(t * 1.83 + .34 * j);
      shine(c, x, y, r * 1.46, f);
      shine(c, x, y, r * .37, .36 + f * .4, flare);
    });
    gems[i].forEach(([x, y], k) => {
      let u = (t + k * 2.945) % 6.75;
      sparkle(c, x, y, k < 5 ? 31 : 21, bell(u - 3.36, .245), -.2 + .19 * sin(t + k));
    });
    if (night) {
      for(let j = 0; j < dust.length; j++){
        const [u, v, a, k, l] = dust[j], x = 72 + u * 612, y = 117 + v * 1023;
        if (x > 159 && x < 598 && y > 363 && y < 524 || y > 656 && y < 1022 && x > 95 && x < 663) continue;
        const f = .13 + .84 * pow(.5 + .5 * cos(2 * t + T * a), 6);
        if (k > .7) sparkle(c, x, y, 6 + 7 * l, f, .16);
        else {
          c.globalAlpha = f;
          disc(c, x, y, .9 + l, '#fff7e3');
          c.globalAlpha = 1;
        }
      }
    }
    c.restore();
    petals.forEach((p, j) => {
      let { u, v, s, a, z, side, speed } = p;
      const y = (v * (H + 90) + t * speed) % (H + 90) - 45;
      let margin = [169, 111, 156, 114, 137, 82][i];
      const x0 = margin * u + 47 * sin(.9 * t + a) + 17 * sin(t * 1.81 + T * z), x = side ? W - x0 : x0;
      if (x < -23 || x > W + 23) return;
      const onType = i === 0 ? y > 392 && y < 707 : i === 1 ? y > 181 && y < 893 : i === 2 ? y > 384 && y < 648 : i === 3 ? y > 645 && y < 1048 : i === 5 ? y > 155 && y < 1135 : y > 290 && y < 1282;
      const textArea = i === 1 ? 11 : i === 3 ? 93 : i === 0 ? 158 : i === 2 ? 146 : i === 5 ? 58 : 184;
      let alpha = (.55 + .37 * z) * (onType ? 1 - during(x0, textArea - 32, textArea + 7) : 1);
      if (i === 3 && j % 3) alpha = 0;
      if (alpha < .024) return;
      let h = i === 4 || i === 3 || i === 5 ? 2 : p.j === 2 && i === 0 ? 1 : p.j;
      flower(c, x, y, a + .73 * t + .48 * sin(t * 1.6 + a), s, .1 + a + 2.2 * t + sin(t * 1.4) * .5, h, alpha);
    });
    for(let j = 0; j < dust.length; j++){
      const [u, v, a, k, l] = dust[j], x = u * W + 12 * sin(a * 7 + t * .53), y = H - (v * H + (8 + 23 * k) * t) % H;
      if (x > 126 && x < 630 && y > 150 && y < 990) continue;
      const b = (.52 + .47 * sin(t * 1.7 + l * 8)) * (night ? .68 : .74);
      shine(c, x, y, 4 + a * 9, b * .86);
      c.globalAlpha = b;
      disc(c, x, y, .5 + 1.4 * a, night ? '#ffda86' : '#fffce9');
      c.globalAlpha = 1;
    }
    c.restore();
  }

  // Draw only the visible artwork and any adjoining card during a swipe.
  function render(c, state) {
    const { time: t, opening, scroll, waiting = false, scratch = 0, strokes = null, progress = scratch, remaining = 0, animate = true } = state;
    c.save();
    c.setTransform(c.canvas.width / W, 0, 0, c.canvas.height / H, 0, 0);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'low';
    if (opening > 2.8) {
      for(let j = 0; j < cards.length; j++){
        const y = cards[j] - scroll;
        if (y >= H || y <= -H) continue;
        c.save();
        c.translate(0, y);
        scene(c, j, t, animate);
        c.restore();
      }
      if (scroll > 0 && scroll < H + AH) {
        c.save();
        c.translate(0, H - scroll);
        dateScene(c, t, scratch, strokes, progress, remaining);
        c.restore();
      }
      for (const y of [
        H,
        ...cards.slice(1)
      ]){
        if (y - scroll < 1 || y - scroll > H - 1) continue;
        let edge = y - scroll, a = smooth(min(edge, H - edge) / 80);
        c.globalAlpha = a;
        c.fillStyle = grad(c.createLinearGradient(0, edge - 72, 0, edge + 62), [
          [
            0,
            '#4e270000'
          ],
          [
            .48,
            '#5735124b'
          ],
          [
            .54,
            '#67380540'
          ],
          [
            1,
            '#85521a00'
          ]
        ]);
        c.fillRect(0, edge - 72, W, 134);
        c.drawImage(join, 0, edge - 40, W, 80);
        c.globalAlpha = 1;
        sparkle(c, X, edge, 35, .64);
      }
    }
    if (opening < 4.96) envelope(ink, t, opening, waiting, state.sealRatio);
    c.restore();
  }
  return {
    render,
    pos,
    tiles,
    AH,
    tileY,
    th
  };
}
