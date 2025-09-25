import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoList from "./TodoList";

const STORAGE_KEY = "todos";

beforeEach(() => {
  // 매 테스트 전 localStorage 초기화 및 모의 객체(스파이) 복원
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("TodoList", () => {
  it("초기 화면: 빈 목록과 남은 항목 수 0을 표시한다", () => {
    render(<TodoList />);

    // queryBy*: 요소가 없을 경우 예외를 던지지 않고 null을 반환 → 부재 검사에 적합
    // 리스트 아이템이 존재하지 않아야 한다.
    expect(screen.queryByRole("listitem")).toBeNull();

    // getBy*: 요소가 없으면 예외를 던짐 → 반드시 존재해야 하는 UI 검증에 적합
    // 반드시 남은 항목: 0이라는 텍스트가 존재해야 한다.
    expect(screen.getByText(/남은 항목: 0/)).toBeInTheDocument();
  });

  it("클릭으로 투두 추가 (getByLabelText / getByRole 사용)", async () => {
    const user = userEvent.setup();
    render(<TodoList />);

    // 접근성 라벨로 입력 상자 찾기 → 이름 기반 쿼리는 접근성 좋은 테스트에 권장됨
    const input = screen.getByLabelText("todo-input");
    await user.type(input, "첫 번째 할 일");

    // 역할+이름으로 버튼 찾기
    await user.click(screen.getByRole("button", { name: "추가" }));

    // within: 특정 컨테이너(ul) 안에서만 하위 요소를 탐색
    const list = screen.getByRole("list", { name: "todo-list" });
    const { getAllByRole } = within(list);
    expect(getAllByRole("listitem")).toHaveLength(1);

    // 텍스트 어서션으로 콘텐츠 검증
    expect(screen.getByText("첫 번째 할 일")).toBeInTheDocument();
    expect(screen.getByText(/남은 항목: 1/)).toBeInTheDocument();

    // 입력값은 추가 후 초기화되어야 함
    expect(input).toHaveValue("");
  });

  // it("체크박스로 완료 토글하면 체크 상태와 스타일이 반영된다", async () => {
  //   const user = userEvent.setup();

  //   // UUID를 스파이/모킹하여 예측 가능한 값 반환 → ID 관련 시나리오 안정화
  //   const uuidSpy = vi
  //     .spyOn(globalThis.crypto, "randomUUID")
  //     .mockReturnValueOnce("123e4567-e89b-12d3-a456-426614174000");

  //   render(<TodoList />);

  //   await user.type(screen.getByLabelText("todo-input"), "완료 토글 테스트");
  //   await user.click(screen.getByRole("button", { name: "추가" }));

  //   // 접근성 이름(레이블)으로 체크박스 찾기
  //   const checkbox = screen.getByRole("checkbox", {
  //     name: "완료 토글 테스트 완료 토글",
  //   });
  //   expect(checkbox).not.toBeChecked();

  //   await user.click(checkbox);
  //   expect(checkbox).toBeChecked();

  //   // 완료된 항목에 클래스가 적용되어 스타일이 변경됨 (line-through 등)
  //   const textEl = screen.getByText("완료 토글 테스트");
  //   expect(textEl).toHaveClass("completed");
  //   expect(screen.getByText(/남은 항목: 0/)).toBeInTheDocument();

  //   // 모킹된 UUID가 실제로 호출되었는지 확인
  //   expect(uuidSpy).toHaveBeenCalledTimes(1);
  // });

  // it("삭제 버튼 클릭 시 해당 투두가 목록에서 제거된다", async () => {
  //   const user = userEvent.setup();
  //   render(<TodoList />);

  //   await user.type(screen.getByLabelText("todo-input"), "삭제 테스트");
  //   await user.click(screen.getByRole("button", { name: "추가" }));

  //   // 접근성 이름에 투두 제목을 포함한 삭제 버튼으로 명확하게 타겟팅
  //   await user.click(screen.getByRole("button", { name: "삭제 테스트 삭제" }));

  //   // 요소가 없어졌는지 queryBy*로 검증 (부재 검사)
  //   expect(screen.queryByText("삭제 테스트")).not.toBeInTheDocument();
  //   expect(screen.getByText(/남은 항목: 0/)).toBeInTheDocument();
  // });

  // it("엔터 키로 투두 추가 (placeholder와 findBy* 비동기 쿼리 사용)", async () => {
  //   const user = userEvent.setup();
  //   render(<TodoList />);

  //   // placeholder 텍스트로 입력 찾기 (시멘틱 네임이 없는 경우 보조 수단)
  //   const input = screen.getByPlaceholderText("할 일을 입력하세요");
  //   await user.type(input, "엔터로 추가{enter}");

  //   // findBy*: DOM 업데이트를 기다리며 요소 탐색 (비동기 렌더/상태 변화 대응)
  //   const item = await screen.findByText("엔터로 추가");
  //   expect(item).toBeInTheDocument();
  //   expect(screen.getByText(/남은 항목: 1/)).toBeInTheDocument();
  // });

  // it("상태 변경 시 localStorage에 저장되고, 초기 렌더에서 스토리지를 로드한다", async () => {
  //   const user = userEvent.setup();

  //   // 사전 저장 데이터 구성: 완료/미완료 1개씩 → 초기 렌더링 시 로드되어야 함
  //   const preloaded = [
  //     { id: "a", title: "저장된 완료", completed: true },
  //     { id: "b", title: "저장된 미완료", completed: false },
  //   ];
  //   window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preloaded));

  //   // setItem 스파이로 실제 저장 호출/내용 검증
  //   const setItemSpy = vi.spyOn(Storage.prototype, "setItem");

  //   render(<TodoList />);

  //   // 초기 렌더 시 사전 데이터가 보이는지 확인
  //   expect(screen.getByText("저장된 완료")).toBeInTheDocument();
  //   expect(screen.getByText("저장된 미완료")).toBeInTheDocument();

  //   // 미완료 항목을 완료로 토글 → 저장 사이드이펙트 발생
  //   await user.click(
  //     screen.getByRole("checkbox", { name: "저장된 미완료 완료 토글" })
  //   );

  //   // setItem이 호출되었는지, 키와 저장된 값이 기대와 일치하는지 확인
  //   expect(setItemSpy).toHaveBeenCalled();
  //   const lastCallArgs = setItemSpy.mock.calls.at(-1);
  //   expect(lastCallArgs?.[0]).toBe(STORAGE_KEY);

  //   // 저장된 JSON 구조를 역직렬화하여 실제 상태를 정밀 검증
  //   const savedJson = String(lastCallArgs?.[1] ?? "[]");
  //   const saved = JSON.parse(savedJson) as Array<{
  //     id: string;
  //     title: string;
  //     completed: boolean;
  //   }>;
  //   const toggled = saved.find((t) => t.id === "b");
  //   expect(toggled?.completed).toBe(true);
  // });

  // it("로컬스토리지에 손상된 데이터가 있어도 안전하게 빈 목록으로 시작한다", () => {
  //   // getItem을 모킹하여 잘못된 JSON을 반환 → 파싱 실패를 견고하게 처리해야 함
  //   vi.spyOn(Storage.prototype, "getItem").mockReturnValue("this-is-not-json");
  //   render(<TodoList />);

  //   // 크래시 없이 빈 상태 유지 확인
  //   expect(screen.queryByRole("listitem")).toBeNull();
  //   expect(screen.getByText(/남은 항목: 0/)).toBeInTheDocument();
  // });
});
