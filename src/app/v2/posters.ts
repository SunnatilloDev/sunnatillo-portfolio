// A print series about how the work gets made: nine poster sheets drawn on
// canvases at runtime. Used in the hero's reel.
const W = 720;
const H = 1018; // 1 : 1.414, same sheet ratio as a printed poster
const TAU = Math.PI * 2;
const INK = "#0e0e10";
const BONE = "#efece6";
const TAN = "#cdb898";
const RED = "#d92b1f";
const BLUE = "#2547ff";

// A print series about how the work gets made. Nine sheets, like a small
// exhibition: each is its own composition, all share one sheet size, one
// typeface, a line of small print, and paper grain.
// Drawn in W x H units; `scale` sets the canvas size (the reel shows them as thumbnails).
export async function printPosters(font: string, scale = 1): Promise<HTMLCanvasElement[]> {
  await document.fonts.load(`500 100px ${font}`);
  type C = CanvasRenderingContext2D;
  const type = (c: C, size: number, weight = 500) => {
    c.font = `${weight} ${size}px ${font}`;
    c.letterSpacing = `${-size * 0.05}px`;
  };
  const small = (c: C, n: number, label: string, col: string) => {
    type(c, 20);
    c.fillStyle = col;
    c.textAlign = "left";
    c.fillText(`N°0${n}`, 44, 62);
    c.textAlign = "right";
    c.fillText(label, W - 44, 62);
    c.textAlign = "left";
  };
  const glow = (c: C, x: number, y: number, r: number, stops: [number, string][]) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const grainCv = document.createElement("canvas");
  grainCv.width = grainCv.height = 256;
  const gc = grainCv.getContext("2d")!;
  const px = gc.createImageData(256, 256);
  for (let i = 0; i < px.data.length; i += 4) {
    px.data[i] = px.data[i + 1] = px.data[i + 2] = Math.random() > 0.5 ? 255 : 0;
    px.data[i + 3] = Math.random() * 26;
  }
  gc.putImageData(px, 0, 0);

  const sheet = (draw: (c: C) => void) => {
    const cv = document.createElement("canvas");
    cv.width = Math.round(W * scale);
    cv.height = Math.round(H * scale);
    const c = cv.getContext("2d")!;
    c.scale(scale, scale);
    draw(c);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = c.createPattern(grainCv, "repeat")!;
    c.fillRect(0, 0, W, H);
    return cv;
  };

  return [
    // 01 Signal: one beam of light in the dark
    sheet((c) => {
      c.fillStyle = INK;
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(W * 0.5, H * 0.56);
      c.rotate(-0.62);
      c.scale(1, 0.16);
      glow(c, 0, 0, 620, [[0, "rgba(255,120,40,.95)"], [0.35, "rgba(217,43,31,.55)"], [1, "rgba(217,43,31,0)"]]);
      c.scale(1, 0.25);
      glow(c, -40, 0, 520, [[0, "rgba(255,244,220,1)"], [0.5, "rgba(255,170,90,.5)"], [1, "rgba(255,120,40,0)"]]);
      c.restore();
      small(c, 1, "Signal over noise", "#8a8a8f");
      c.save();
      c.translate(84, H - 60);
      c.rotate(-Math.PI / 2);
      type(c, 92, 400);
      c.fillStyle = BONE;
      c.fillText("Signal", 0, 0);
      c.restore();
    }),
    // 02 Schema: a dark mass on paper, set on a grid
    sheet((c) => {
      c.fillStyle = TAN;
      c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(14,14,16,.16)";
      for (let x = 44; x < W; x += 79) c.fillRect(x, 0, 1, H);
      type(c, 196, 600);
      c.fillStyle = INK;
      c.fillText("Schema", 30, 250);
      c.beginPath();
      c.ellipse(W * 0.5, H * 0.66, 250, 290, 0, Math.PI, 0);
      c.lineTo(W * 0.5 + 250, H * 0.9);
      c.lineTo(W * 0.5 - 250, H * 0.9);
      c.fill();
      glow(c, W * 0.42, H * 0.56, 200, [[0, "rgba(255,255,255,.14)"], [1, "rgba(255,255,255,0)"]]);
      small(c, 2, "Data first", INK);
      type(c, 22);
      c.fillText("Model it before you build it.", 44, H - 44);
    }),
    // 03 Ship: two spheres on red
    sheet((c) => {
      c.fillStyle = RED;
      c.fillRect(0, 0, W, H);
      glow(c, W * 0.5, H * 0.78, 520, [[0, "rgba(90,0,0,.55)"], [1, "rgba(90,0,0,0)"]]);
      const ball = (x: number, y: number, r: number, stops: [number, string][]) => {
        c.save();
        c.beginPath();
        c.ellipse(x + r * 0.2, y + r * 0.98, r * 1.1, r * 0.2, 0, 0, TAU);
        c.fillStyle = "rgba(40,0,0,.45)";
        c.fill();
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.clip();
        const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.1);
        stops.forEach(([o, col]) => g.addColorStop(o, col));
        c.fillStyle = g;
        c.fillRect(x - r, y - r, r * 2, r * 2);
        c.restore();
      };
      ball(W * 0.62, H * 0.6, 150, [[0, "#4a4a4f"], [0.5, "#17171a"], [1, "#050506"]]);
      ball(W * 0.36, H * 0.66, 120, [[0, "#fff"], [0.25, "#d9d9de"], [0.55, "#5a5a60"], [0.8, "#15151a"], [1, "#9a3a30"]]);
      small(c, 3, "Friday, 17:00", "#ffd9d4");
      type(c, 150, 600);
      c.fillStyle = "#fff";
      c.fillText("Ship it.", 34, 230);
    }),
    // 04 Pixels: a ribbon against a clear sky
    sheet((c) => {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#1d4fd6");
      g.addColorStop(1, "#9cc6f2");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.lineCap = "round";
      ([[150, INK], [26, "rgba(255,255,255,.28)"]] as [number, string][]).forEach(([w, col], k) => {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(W * 0.72 - k * 34, H * 0.2 - k * 30);
        c.bezierCurveTo(W * 0.1, H * 0.34, W * 0.98, H * 0.5, W * 0.4 - k * 20, H * 0.76 - k * 40);
        c.stroke();
      });
      c.fillStyle = BONE;
      c.fillRect(0, H * 0.8, W, H * 0.2);
      small(c, 4, "Front of house", "#fff");
      type(c, 120, 600);
      c.fillStyle = INK;
      c.fillText("Pixels", 36, H - 54);
    }),
    // 05 API: one enormous letter
    sheet((c) => {
      c.fillStyle = BONE;
      c.fillRect(0, 0, W, H);
      type(c, 1180, 700);
      c.fillStyle = RED;
      c.fillText("A", -60, H * 0.92);
      c.fillStyle = INK;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) c.fillRect(W - 190 + x * 26, 110 + y * 26, 5, 5);
      small(c, 5, "Contract", INK);
      type(c, 64, 600);
      c.fillText("API", 44, 160);
      type(c, 22);
      c.fillText("Say what it does. Then do only that.", 44, H - 44);
    }),
    // 06 Onward: a red tunnel
    sheet((c) => {
      c.fillStyle = "#120504";
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(W * 0.5, H * 0.44);
      for (let i = 0; i < 9; i++) {
        const k = 1 - i / 9;
        c.rotate(0.085);
        c.fillStyle = i % 2 ? "#1a0705" : `rgb(${Math.round(120 + 110 * k)},${Math.round(22 + 30 * k)},${Math.round(14 + 18 * k)})`;
        c.fillRect(-470 * k, -560 * k, 940 * k, 1120 * k);
      }
      c.restore();
      small(c, 6, "Idea to production", "#e9b8b0");
      type(c, 138, 700);
      c.fillStyle = BONE;
      c.fillText("Onward", 34, H - 60);
    }),
    // 07 Solo: a paper plane
    sheet((c) => {
      c.fillStyle = "#d9dbdf";
      c.fillRect(0, 0, W, H);
      glow(c, W * 0.3, H * 0.3, 520, [[0, "rgba(255,255,255,.8)"], [1, "rgba(255,255,255,0)"]]);
      const tri = (pts: number[], col: string) => {
        c.beginPath();
        c.moveTo(pts[0], pts[1]);
        c.lineTo(pts[2], pts[3]);
        c.lineTo(pts[4], pts[5]);
        c.fillStyle = col;
        c.fill();
      };
      c.save();
      c.translate(W * 0.5, H * 0.36);
      c.rotate(0.12);
      c.filter = "blur(18px)";
      tri([-230, 150, 250, 60, -40, 190], "rgba(0,0,0,.22)");
      c.filter = "none";
      tri([-250, 40, 270, -90, -20, 30], RED);
      tri([-20, 30, 270, -90, 30, 120], "#a51d14");
      tri([-250, 40, -20, 30, -90, 110], "#ef4a3d");
      c.restore();
      small(c, 7, "One pair of hands", INK);
      type(c, 136, 600);
      c.fillStyle = INK;
      ["Built", "solo."].forEach((w, i) => c.fillText(w, 36, H - 190 + i * 124));
    }),
    // 08 Agents: type-led, with a tower
    sheet((c) => {
      c.fillStyle = "#c9cace";
      c.fillRect(0, 0, W, H);
      type(c, 108, 700);
      c.fillStyle = INK;
      ["Agents", "at work", "today"].forEach((w, i) => c.fillText(w, 36, 190 + i * 100));
      c.fillStyle = RED;
      c.fillRect(44, H * 0.56, 300, 330);
      c.save();
      c.translate(W * 0.6, H * 0.98);
      c.transform(1, -0.12, 0, 1, 0, 0);
      c.fillStyle = "#2a2a2e";
      c.fillRect(0, -520, 190, 520);
      c.fillStyle = "#77777d";
      c.fillRect(190, -520, 70, 520);
      c.fillStyle = "#c9cace";
      for (let y = 0; y < 24; y++) c.fillRect(14, -506 + y * 21, 162, 6);
      c.restore();
      small(c, 8, "Claude Code", INK);
    }),
    // 09 Scale: a number on blue
    sheet((c) => {
      c.fillStyle = BLUE;
      c.fillRect(0, 0, W, H);
      glow(c, W * 0.8, H * 0.2, 560, [[0, "rgba(140,170,255,.7)"], [1, "rgba(140,170,255,0)"]]);
      c.strokeStyle = "rgba(255,255,255,.55)";
      c.lineWidth = 2;
      [150, 240, 330].forEach((r) => {
        c.beginPath();
        c.arc(W * 0.5, H * 0.42, r, 0, TAU);
        c.stroke();
      });
      small(c, 9, "People served", "#dfe5ff");
      type(c, 300, 600);
      c.fillStyle = "#fff";
      c.fillText("5k+", 22, H - 150);
      type(c, 30);
      c.fillText("and counting", 46, H - 80);
    }),
  ];
}

