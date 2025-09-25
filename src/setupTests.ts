/*
테스트 환경 설정 가이드
- 목적: 모든 테스트 파일에서 공통으로 필요한 설정을 1회성으로 적용
  - jest-dom 매처 확장: 가독성 높은 어서션 제공 (toBeInTheDocument, toHaveTextContent 등)
  - React Testing Library cleanup: 각 테스트 후 DOM 자동 정리
  - crypto.randomUUID 폴리필: JSDOM 환경에서 UUID 생성 안정화

유의 사항
- 이 파일은 Vitest의 setupFiles 옵션을 통해 한 번만 실행됩니다.
- 테스트 속도와 안정성을 위해 최소한의 폴리필만 제공합니다.
*/
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// 각 테스트 케이스가 끝날 때 DOM을 정리해 테스트 간 상호 간섭을 방지합니다.
afterEach(() => {
  cleanup();
});

// crypto.randomUUID 폴리필
// - 일부 환경(JSDOM)에서 randomUUID가 없을 수 있으므로, 테스트 환경에 한해 경량 대체 구현을 제공합니다.
// - 이 구현은 보안용이 아니라 테스트의 안정적 ID 생성만을 목적으로 합니다.
function fallbackUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// 전역 crypto가 없거나 randomUUID가 없다면 테스트에서만 임시로 주입합니다.
if (!(globalThis as any).crypto) {
  (globalThis as any).crypto = { randomUUID: fallbackUUID };
} else if (!(globalThis as any).crypto.randomUUID) {
  (globalThis as any).crypto.randomUUID = fallbackUUID;
}
