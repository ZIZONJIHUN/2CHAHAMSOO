// Canvas 렌더링 — "어떻게 그릴지"만 담당. 데이터는 model에서 가져옴.
import { profit, maxProfit } from './model.js';

export function createGraph(canvas, params) {
  const ctx = canvas.getContext('2d');
  const pad = { left: 56, right: 16, top: 20, bottom: 36 };

  const xMin = params.c;            // 이익 0인 왼쪽 근(원가)
  const xMax = params.a / params.b; // 이익 0인 오른쪽 근(수요 0)
  const yMin = 0;
  const yMax = maxProfit(params) * 1.15;

  let W = 0, H = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const sx = (P) => pad.left + (P - xMin) / (xMax - xMin) * (W - pad.left - pad.right);
  const sy = (v) => H - pad.bottom - (v - yMin) / (yMax - yMin) * (H - pad.top - pad.bottom);

  function drawAxes() {
    ctx.strokeStyle = '#d0d4dc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, H - pad.bottom);
    ctx.lineTo(W - pad.right, H - pad.bottom);
    ctx.stroke();
    ctx.fillStyle = '#6b7280';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('가격(원)', (pad.left + W - pad.right) / 2, H - 8);
    ctx.save();
    ctx.translate(14, (pad.top + H - pad.bottom) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('이익(원)', 0, 0);
    ctx.restore();
  }

  function drawCurve() {
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const steps = 120;
    for (let i = 0; i <= steps; i++) {
      const P = xMin + (xMax - xMin) * i / steps;
      const x = sx(P), y = sy(profit(P, params));
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawVertex() {
    const P = (params.a + params.b * params.c) / (2 * params.b);
    const x = sx(P), y = sy(profit(P, params));
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#16a34a';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, H - pad.bottom); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#16a34a';
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillText('최적', x, y - 10);
  }

  function drawCurrent(P) {
    const x = sx(P), y = sy(profit(P, params));
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
  }

  function render(currentP) {
    ctx.clearRect(0, 0, W, H);
    drawAxes();
    drawCurve();
    drawVertex();
    drawCurrent(currentP);
  }

  return { render, resize };
}
