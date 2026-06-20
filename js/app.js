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

// ── 수학 유도 섹션 채우기 ──────────────────────────────
const P_star = optimalPrice(params);
const steps = [
  {
    t: '1. 변수 정하기',
    b: `가격을 <b>P</b>라 하자. 가격이 오르면 판매량이 줄어든다고 보고
        수요를 <b>Q = a − bP</b> (a=${params.a}, b=${params.b})로 둔다.`
  },
  {
    t: '2. 이익을 식으로',
    b: `이익은 (가격−원가)×판매량이므로
        <b>이익(P) = (P − ${params.c})(${params.a} − ${params.b}P)</b>.
        전개하면 P²의 계수가 음수인 <b>위로 볼록한 이차함수</b>이다.`
  },
  {
    t: '3. 근으로 꼭짓점 찾기',
    b: `이익이 0이 되는 가격은 <b>P = ${params.c}</b>(원가)와
        <b>P = ${params.a / params.b}</b>(판매량 0). 포물선의 꼭짓점은 두 근의 중점이므로
        <b>P* = (${params.c} + ${params.a / params.b}) / 2 = ${P_star}</b>.`
  },
  {
    t: '4. 최대 이익',
    b: `따라서 가격을 <b>${won(P_star)}</b>으로 정할 때 이익이 최대가 되며,
        그때 이익은 <b>${won(profit(P_star, params))}</b>이다.`
  },
];
document.getElementById('derivation-steps').innerHTML = steps
  .map(s => `<div class="step"><h3>${s.t}</h3><p>${s.b}</p></div>`)
  .join('');

// ── 탐구 결론 섹션 채우기 ──────────────────────────────
document.getElementById('conclusion-body').innerHTML = `
  <ul class="bullets">
    <li><b>발견:</b> 현실의 가격 결정 문제가 이차함수로 표현되고, 꼭짓점이 곧 최적해(최대 이익)였다.</li>
    <li><b>그래프 해석:</b> 이차항 계수의 부호로 최댓값 존재를 판단하고, 완전제곱식 대신
        두 근의 중점으로 꼭짓점을 간단히 구할 수 있었다.</li>
    <li><b>산업공학 연계:</b> 이처럼 목적함수를 세우고 최적값을 찾는 과정은 산업공학의
        <b>최적화·수익관리(Revenue Management)·운용과학(OR)</b>의 출발점이다.</li>
    <li><b>한계와 확장:</b> 실제로는 수요가 직선이 아니고 재고·생산능력 같은 <b>제약조건</b>이 있다.
        변수가 여러 개가 되면 <b>선형계획법</b> 등 더 큰 최적화 도구로 확장된다.</li>
  </ul>`;
