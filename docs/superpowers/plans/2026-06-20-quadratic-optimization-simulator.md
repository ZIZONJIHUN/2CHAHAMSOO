# 이차함수 가격 최적화 시뮬레이터 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 고1 학생이 "가격 → 이익 최대화" 문제를 이차함수로 모델링하고 꼭짓점(최적가)을 인터랙티브하게 찾는, 빌드 없는 반응형 정적 웹사이트를 만든다.

**Architecture:** 순수 수학은 `js/model.js`(DOM 무관, ESM, 단위 테스트), Canvas 렌더링은 `js/graph.js`, UI 연결은 `js/app.js`로 역할을 분리한다. 빌드 단계 없이 `index.html` + 정적 자산을 GitHub Pages에 그대로 배포한다.

**Tech Stack:** HTML5, CSS3(모바일 우선), Vanilla JS(ES Modules), Canvas 2D, Node.js 내장 테스트 러너(`node --test`), GitHub Pages.

> 참고 설계 문서: `docs/superpowers/specs/2026-06-20-quadratic-optimization-simulator-design.md`

---

## File Structure

| 파일 | 책임 |
|------|------|
| `package.json` | `"type": "module"` 선언 (Node가 `.js`를 ESM으로 처리 → 테스트 가능) |
| `index.html` | 4개 섹션(인트로/시뮬레이터/수학유도/탐구결론) 시맨틱 마크업 |
| `styles.css` | 반응형 스타일(모바일 우선), CSS 변수 테마 |
| `js/model.js` | 순수 수학: `demand`, `profit`, `optimalPrice`, `maxProfit` |
| `js/model.test.mjs` | `model.js` 단위 테스트 (`node --test`) |
| `js/graph.js` | Canvas 렌더링: 좌표변환·축·포물선·꼭짓점/현재점 마커·리사이즈 |
| `js/app.js` | UI 연결: 슬라이더/버튼 이벤트, 패널 갱신, model·graph 호출 |
| `README.md` | 프로젝트 설명 + GitHub Pages 배포 방법 |

수학적 사실(구현·검증의 기준): 이익 `(P−c)(a−bP)`는 `P=c`와 `P=a/b`에서 0인 위로 볼록한 포물선이며, 꼭짓점은 두 근의 중점 `P*=(a+bc)/(2b)`. 기본값 `a=200, b=0.02, c=2000` → 근 `2000`과 `10000`, 꼭짓점 `6000`, 최대이익 `320,000`.

---

### Task 1: 프로젝트 스캐폴드

**Files:**
- Create: `package.json`
- Create: `.gitignore`

- [ ] **Step 1: package.json 작성**

```json
{
  "name": "quadratic-optimization-simulator",
  "version": "1.0.0",
  "description": "이차함수 가격 최적화 시뮬레이터 (공통수학1 · 이차함수와 그래프)",
  "type": "module",
  "private": true,
  "scripts": {
    "test": "node --test js/*.test.mjs"
  }
}
```

- [ ] **Step 2: .gitignore 작성**

```gitignore
node_modules/
.DS_Store
Thumbs.db
```

- [ ] **Step 3: 커밋**

```bash
git add package.json .gitignore
git commit -m "chore: 프로젝트 스캐폴드"
```

---

### Task 2: 수학 모델 (`model.js`) — TDD

**Files:**
- Test: `js/model.test.mjs`
- Create: `js/model.js`

- [ ] **Step 1: 실패하는 테스트 작성**

`js/model.test.mjs`:
```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demand, profit, optimalPrice, maxProfit, DEFAULT_PARAMS } from './model.js';

test('수요는 가격이 오르면 줄어든다', () => {
  assert.equal(demand(0, DEFAULT_PARAMS), 200);
  assert.equal(demand(2000, DEFAULT_PARAMS), 160);
});

test('수요는 음수가 되지 않는다', () => {
  assert.equal(demand(100000, DEFAULT_PARAMS), 0);
});

test('특정 가격의 이익: P=6000 → 320000', () => {
  // Q = 200 - 0.02*6000 = 80, 이익 = (6000-2000)*80 = 320000
  assert.equal(profit(6000, DEFAULT_PARAMS), 320000);
});

test('근에서 이익은 0이다 (P=c, P=a/b)', () => {
  assert.equal(profit(2000, DEFAULT_PARAMS), 0);
  assert.equal(profit(10000, DEFAULT_PARAMS), 0);
});

test('최적 가격은 꼭짓점이다', () => {
  assert.equal(optimalPrice(DEFAULT_PARAMS), 6000);
});

test('최대 이익은 최적 가격의 이익과 같다', () => {
  assert.equal(maxProfit(DEFAULT_PARAMS), 320000);
});
```

- [ ] **Step 2: 테스트 실행 → 실패 확인**

Run: `node --test js/model.test.mjs`
Expected: FAIL — `Cannot find module './model.js'` (또는 import 에러)

- [ ] **Step 3: 최소 구현 작성**

`js/model.js`:
```js
// 순수 수학 모델 — DOM/Canvas를 모름.
// 이익(P) = (P - c)(a - b·P) : 위로 볼록한 이차함수(포물선).

export const DEFAULT_PARAMS = { a: 200, b: 0.02, c: 2000 };

// 수요: 가격 P일 때 판매량 (음수면 0)
export function demand(P, { a, b }) {
  return Math.max(0, a - b * P);
}

// 이익: (가격 - 원가) × 판매량
export function profit(P, params) {
  return (P - params.c) * demand(P, params);
}

// 이익을 최대화하는 가격 (포물선 꼭짓점)
export function optimalPrice({ a, b, c }) {
  return (a + b * c) / (2 * b);
}

// 최대 이익
export function maxProfit(params) {
  return profit(optimalPrice(params), params);
}
```

- [ ] **Step 4: 테스트 실행 → 통과 확인**

Run: `node --test js/model.test.mjs`
Expected: PASS — 6개 테스트 모두 통과 (`# pass 6`)

- [ ] **Step 5: 커밋**

```bash
git add js/model.js js/model.test.mjs
git commit -m "feat: 가격 최적화 수학 모델 (수요·이익·꼭짓점)"
```

---

### Task 3: HTML 골격 + 반응형 스타일 셸

**Files:**
- Create: `index.html`
- Create: `styles.css`

- [ ] **Step 1: index.html 작성**

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>이차함수 가격 최적화 시뮬레이터</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="hero">
    <p class="eyebrow">공통수학 1 · 이차함수와 그래프 · 산업공학 탐구</p>
    <h1>가격을 얼마로 정해야 이익이 최대일까?</h1>
    <p class="lead">카페 사장이 음료 가격을 고민합니다. 너무 비싸면 안 팔리고, 너무 싸면 남는 게 없습니다.
      <strong>이익을 이차함수로 모델링</strong>해 최적의 가격을 찾아봅시다.</p>
  </header>

  <main>
    <!-- 시뮬레이터 -->
    <section class="card" id="simulator">
      <h2>① 최적화 시뮬레이터</h2>
      <div class="sim-grid">
        <div class="graph-wrap">
          <canvas id="graph" aria-label="가격에 따른 이익 그래프"></canvas>
        </div>
        <div class="panel">
          <label class="control">
            <span>가격</span>
            <input type="range" id="price" />
          </label>
          <button id="optimalBtn" class="btn">🎯 최적 가격 찾기</button>
          <dl class="readout">
            <div><dt>현재 가격</dt><dd id="outPrice">–</dd></div>
            <div><dt>예상 판매량</dt><dd id="outQty">–</dd></div>
            <div><dt>예상 이익</dt><dd id="outProfit">–</dd></div>
          </dl>
        </div>
      </div>
    </section>

    <!-- 수학 유도 -->
    <section class="card" id="derivation">
      <h2>② 수학적 유도</h2>
      <div id="derivation-steps"></div>
    </section>

    <!-- 탐구 결론 -->
    <section class="card" id="conclusion">
      <h2>③ 탐구 결론</h2>
      <div id="conclusion-body"></div>
    </section>
  </main>

  <footer class="foot">
    <p>공통수학 1 · 이차함수와 그래프 · 고1 세특 탐구 프로젝트</p>
  </footer>

  <script type="module" src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 2: styles.css 작성 (모바일 우선)**

```css
:root {
  --bg: #f7f8fa;
  --card: #ffffff;
  --ink: #1f2937;
  --muted: #6b7280;
  --line: #e5e7eb;
  --brand: #2563eb;
  --accent: #16a34a;
  --danger: #ef4444;
  --radius: 14px;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: system-ui, -apple-system, "Segoe UI", "Apple SD Gothic Neo", sans-serif;
  color: var(--ink);
  background: var(--bg);
  line-height: 1.6;
}

.hero {
  padding: clamp(2rem, 6vw, 4rem) 1.25rem;
  text-align: center;
  background: linear-gradient(160deg, #eef2ff, #f7f8fa);
}
.eyebrow { color: var(--brand); font-weight: 600; font-size: 0.85rem; margin: 0 0 0.5rem; }
.hero h1 { font-size: clamp(1.5rem, 5vw, 2.4rem); margin: 0 0 0.75rem; }
.lead { max-width: 40rem; margin: 0 auto; color: var(--muted); }

main {
  max-width: 60rem;
  margin: 0 auto;
  padding: 1.25rem;
  display: grid;
  gap: 1.25rem;
}

.card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: clamp(1.1rem, 3vw, 1.75rem);
}
.card h2 { margin-top: 0; font-size: 1.25rem; }

/* 시뮬레이터 레이아웃: 모바일 세로 스택 */
.sim-grid { display: grid; gap: 1.25rem; }
.graph-wrap { width: 100%; aspect-ratio: 4 / 3; }
#graph { width: 100%; height: 100%; display: block; touch-action: none; }

.control { display: grid; gap: 0.4rem; font-weight: 600; }
.control input[type="range"] { width: 100%; height: 28px; }

.btn {
  margin: 1rem 0;
  padding: 0.7rem 1rem;
  width: 100%;
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  background: var(--brand);
  border: none;
  border-radius: 10px;
  cursor: pointer;
}
.btn:active { transform: translateY(1px); }

.readout { display: grid; gap: 0.6rem; margin: 0; }
.readout > div {
  display: flex; justify-content: space-between; align-items: baseline;
  padding: 0.6rem 0.8rem;
  background: var(--bg);
  border-radius: 10px;
}
.readout dt { margin: 0; color: var(--muted); font-size: 0.9rem; }
.readout dd { margin: 0; font-weight: 700; font-size: 1.15rem; }

.foot { text-align: center; color: var(--muted); padding: 2rem 1rem; font-size: 0.85rem; }

/* 데스크톱: 그래프 + 패널 좌우 배치 */
@media (min-width: 720px) {
  .sim-grid { grid-template-columns: 1.4fr 1fr; align-items: start; }
}
```

- [ ] **Step 3: 브라우저로 골격 확인**

Run: `index.html`을 브라우저로 연다 (또는 `npx serve` / VS Code Live Server)
Expected: 인트로 + 3개 카드가 보이고, 데스크톱 폭에서는 시뮬레이터가 좌우로, 좁은 폭(개발자도구 모바일)에서는 세로로 스택됨. Canvas 영역은 비어 있음(정상).

- [ ] **Step 4: 커밋**

```bash
git add index.html styles.css
git commit -m "feat: HTML 골격 + 반응형 스타일 셸"
```

---

### Task 4: Canvas 그래프 (`graph.js`)

**Files:**
- Create: `js/graph.js`

- [ ] **Step 1: graph.js 작성**

```js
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
```

- [ ] **Step 2: 커밋**

```bash
git add js/graph.js
git commit -m "feat: Canvas 포물선 그래프 렌더링"
```

(이 단계의 시각 확인은 Task 5에서 app.js로 연결한 뒤 함께 수행한다.)

---

### Task 5: UI 연결 (`app.js`)

**Files:**
- Create: `js/app.js`

- [ ] **Step 1: app.js 작성**

```js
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
```

- [ ] **Step 2: 브라우저에서 동작 확인**

Run: `index.html`을 브라우저로 연다.
Expected:
- 파란 포물선과 초록 "최적" 점선(가격 6000 위치)이 보인다.
- 슬라이더를 움직이면 빨간 현재점이 곡선을 따라 움직이고, 가격/판매량/이익 값이 갱신된다.
- "🎯 최적 가격 찾기"를 누르면 슬라이더가 6000으로 부드럽게 이동하고 이익이 320,000원(최댓값)이 된다.
- 콘솔에 에러가 없다.

- [ ] **Step 3: 커밋**

```bash
git add js/app.js
git commit -m "feat: 슬라이더·최적가 버튼·실시간 패널 연결"
```

---

### Task 6: 수학 유도 + 탐구 결론 콘텐츠

**Files:**
- Modify: `js/app.js` (콘텐츠 주입 추가)
- Modify: `styles.css` (콘텐츠 스타일 추가)

- [ ] **Step 1: app.js에 콘텐츠 주입 코드 추가 (파일 끝에 추가)**

```js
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
```

- [ ] **Step 2: styles.css에 콘텐츠 스타일 추가 (파일 끝에 추가)**

```css
.step { padding: 0.9rem 1rem; border-left: 3px solid var(--brand); background: var(--bg); border-radius: 0 10px 10px 0; margin-bottom: 0.8rem; }
.step h3 { margin: 0 0 0.3rem; font-size: 1rem; color: var(--brand); }
.step p { margin: 0; }
.bullets { margin: 0; padding-left: 1.1rem; display: grid; gap: 0.6rem; }
.bullets li { padding-left: 0.2rem; }
```

- [ ] **Step 3: 브라우저에서 확인**

Run: `index.html` 새로고침.
Expected: ② 수학적 유도에 4개 단계 카드가 보이고 가격 6000·이익 320,000원이 본문에 정확히 들어가 있다. ③ 탐구 결론에 4개 불릿이 보인다. 콘솔 에러 없음.

- [ ] **Step 4: 커밋**

```bash
git add js/app.js styles.css
git commit -m "feat: 수학 유도 단계 + 탐구 결론 콘텐츠"
```

---

### Task 7: README + GitHub Pages 배포 안내

**Files:**
- Create: `README.md`

- [ ] **Step 1: README.md 작성**

```markdown
# 이차함수 가격 최적화 시뮬레이터

공통수학 1 · 이차함수와 그래프 · 고1 세특(산업공학 연계) 탐구 프로젝트.

"음료 가격을 얼마로 정해야 이익이 최대일까?"를 이차함수로 모델링하고,
꼭짓점(최적 가격)을 인터랙티브하게 찾는 반응형 웹 시뮬레이터입니다.

## 구성
- **시뮬레이터**: 가격 슬라이더 → 실시간 포물선 그래프 + 최적 가격 찾기
- **수학적 유도**: 이익 함수 정식화 → 근 → 꼭짓점 도출
- **탐구 결론**: 산업공학(최적화·수익관리·OR) 연계와 모델의 한계·확장

## 로컬 실행
빌드가 필요 없습니다. `index.html`을 브라우저로 열면 됩니다.
(ES Module 사용으로 일부 브라우저는 로컬 서버가 필요할 수 있습니다: `npx serve`.)

## 테스트
```bash
npm test        # node --test js/  (수학 모델 단위 테스트)
```

## GitHub Pages 배포
1. GitHub에 저장소를 만들고 푸시한다.
2. 저장소 **Settings → Pages**로 이동.
3. **Source**: `Deploy from a branch`, **Branch**: `main` / `(root)` 선택 후 저장.
4. 잠시 후 `https://<사용자명>.github.io/<저장소명>/` 에서 확인.

## 기술
HTML5 · CSS3(반응형) · Vanilla JS(ES Modules) · Canvas 2D · 빌드 없음
```

- [ ] **Step 2: 전체 테스트 재확인**

Run: `npm test`
Expected: PASS — 모든 모델 테스트 통과.

- [ ] **Step 3: 커밋**

```bash
git add README.md
git commit -m "docs: README 및 GitHub Pages 배포 안내"
```

---

## Self-Review

**Spec 커버리지 점검:**
- 수학 모델(§3) → Task 2 ✓
- 화면 구성 4섹션(§4): 인트로/시뮬레이터 → Task 3·5, 수학유도/탐구결론 → Task 6 ✓
- 코드 구조 역할 분리(§5): model/graph/app → Task 2·4·5 ✓ (테스트 페이지는 `model.test.mjs`로 대체 — 설계의 "선택" 항목)
- 반응형/모바일(§6): 모바일 우선 CSS·세로/좌우 배치·`devicePixelRatio` 보정·네이티브 range → Task 3·4 ✓
- 배포·검증(§7): 빌드 없음·`npm test`·브라우저 수동 확인·README 배포법 → Task 1·7 ✓
- 범위 밖(§8): 다변수·제약은 결론에서 언급만 → Task 6 ✓

**플레이스홀더 점검:** TBD/TODO/막연한 지시 없음 — 모든 코드 단계에 실제 코드 포함 ✓

**타입/이름 일관성:** `DEFAULT_PARAMS{a,b,c}`, `demand(P,params)`, `profit(P,params)`, `optimalPrice(params)`, `maxProfit(params)`, `createGraph(canvas,params)→{render,resize}` 가 Task 2·4·5·6 전반에서 동일하게 사용됨 ✓. DOM id(`graph`,`price`,`optimalBtn`,`outPrice`,`outQty`,`outProfit`,`derivation-steps`,`conclusion-body`)가 index.html과 app.js에서 일치 ✓.
