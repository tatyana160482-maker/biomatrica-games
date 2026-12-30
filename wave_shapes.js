/* Формы 7 волн + пастельный Мягкий контур (М-1…М-3) */
window.WAVE_PALETTE = {
  green: "#00A86B", blue: "#0F52BA", violet: "#6F2DA8", purple: "#6F2DA8",
  red: "#E0115F", yellow: "#FFD700", orange: "#FF7F00", diamond: "#B9F2FF",
  soft1: "#7FD8BE",
  soft2: "#89CFF0",
  soft3: "#F8FAFC",
};
window.SHAPE_BY_COLOR = {
  green: "leaf", blue: "drop", violet: "moon", red: "heart",
  yellow: "star", orange: "flower", diamond: "diamond",
  soft1: "softleaf", soft2: "softdrop", soft3: "pearl",
};
window.SOFT_COLOR_KEYS = ["soft1", "soft2", "soft3"];
window.FULL_COLOR_KEYS = ["green", "blue", "violet", "red", "yellow", "orange", "diamond"];

window.parseGameMode = function (params) {
  const soft = parseInt(params.get("soft") || "0", 10) || 0;
  const colorParam = (params.get("color") || "green").toLowerCase();
  if (soft >= 1 && soft <= 3) {
    const waveKey = "soft" + soft;
    return {
      pastel: true,
      softSlot: soft,
      colorKeys: window.SOFT_COLOR_KEYS.slice(),
      colorKey: colorParam.startsWith("soft") ? colorParam : waveKey,
      speedMul: 0.72,
      waveName: params.get("wave") || "",
    };
  }
  return {
    pastel: false,
    softSlot: 0,
    colorKeys: window.FULL_COLOR_KEYS.slice(),
    colorKey: colorParam,
    speedMul: 1,
    waveName: params.get("wave") || "",
  };
};

window.drawWaveShape = function (ctx, x, y, size, colorKey, options) {
  const pal = window.WAVE_PALETTE;
  const color = pal[colorKey] || pal.green;
  const shape = window.SHAPE_BY_COLOR[colorKey] || "drop";
  const glow = options && options.glow;
  ctx.save();
  ctx.translate(x, y);
  if (glow) {
    ctx.shadowColor = colorKey.startsWith("soft") ? color : "#ffd700";
    ctx.shadowBlur = colorKey === "soft3" ? 14 : 12;
  }
  ctx.fillStyle = color;
  ctx.strokeStyle = colorKey === "soft3" ? "#d0d8e0" : glow ? "#ffd700" : "#ffffff66";
  ctx.lineWidth = 1.2;
  const s = size;

  if (shape === "softleaf" || shape === "softdrop" || shape === "pearl") {
    if (shape === "pearl") {
      const grd = ctx.createRadialGradient(-s * 0.2, -s * 0.2, s * 0.1, 0, 0, s * 0.85);
      grd.addColorStop(0, "#ffffff");
      grd.addColorStop(0.45, color);
      grd.addColorStop(1, "#e8eef2");
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (shape === "softleaf") {
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.55, s * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, s * 0.1, s * 0.5, s * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (shape === "leaf") {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s, -s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s, -s * 0.2, 0, -s);
    ctx.fill(); ctx.stroke();
  } else if (shape === "drop") {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.15, s * 0.55, s * 0.75, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (shape === "moon") {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.7, 0.3, Math.PI * 1.7);
    ctx.arc(s * 0.25, 0, s * 0.55, Math.PI * 1.2, Math.PI * 0.2, true);
    ctx.fill(); ctx.stroke();
  } else if (shape === "heart") {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s, -s * 0.2, -s * 0.9, s * 0.5, 0, s);
    ctx.bezierCurveTo(s * 0.9, s * 0.5, s, -s * 0.2, 0, s * 0.35);
    ctx.fill(); ctx.stroke();
  } else if (shape === "star") {
    const spikes = 6, outer = s, inner = s * 0.45;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (Math.PI / spikes) * i - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (shape === "flower") {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.35, Math.sin(a) * s * 0.35, s * 0.35, s * 0.22, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.fillStyle = "#fff8";
    ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.65, 0);
    ctx.lineTo(0, s);
    ctx.lineTo(-s * 0.65, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
};