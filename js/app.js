import { DEFAULT_PARAMS, demand, profit, optimalPrice } from './model.js';
import { createGraph } from './graph.js';

const params = { ...DEFAULT_PARAMS };
const canvas = document.getElementById('graph');
const graph = createGraph(canvas, params);

const priceInput = document.getElementById('price');
const optimalBtn = document.getElementById('optimalBtn');
const out = {
  price: document.getElementById('outPrice'),
  qty: document.getElementById('outQty'),
  profit: document.getElementById('outProfit'),
};

// 슬라이더 범위: 원가 ~ 수요가 0이 되는 가격
priceInput.min = params.c;
priceInput.max = params.a / params.b;
priceInput.step = 100;
priceInput.value = params.c;

const won = (n) => Math.round(n).toLocaleString('ko-KR') + '원';

function update() {
  const P = Number(priceInput.value);
  out.price.textContent = won(P);
  out.qty.textContent = Math.round(demand(P, params)).toLocaleString('ko-KR') + '개';
  out.profit.textContent = won(profit(P, params));
  graph.render(P);
}

function animateTo(target) {
  const start = Number(priceInput.value);
  const t0 = performance.now();
  const dur = 600;
  function frame(now) {
    const k = Math.min(1, (now - t0) / dur);
    const eased = 1 - Math.pow(1 - k, 3);
    priceInput.value = start + (target - start) * eased;
    update();
    if (k < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

priceInput.addEventListener('input', update);
optimalBtn.addEventListener('click', () => animateTo(optimalPrice(params)));
window.addEventListener('resize', () => { graph.resize(); update(); });

graph.resize();
update();
