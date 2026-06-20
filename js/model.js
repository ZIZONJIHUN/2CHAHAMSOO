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
