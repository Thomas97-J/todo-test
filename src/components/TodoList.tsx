import { useEffect, useState } from "react";
import styled from "styled-components";

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

const STORAGE_KEY = "todos";

function saveTodos(todos: Todo[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  // 파생 상태
  // - remaining: 미완료 항목 수를 메모이제이션하여 불필요한 연산을 줄입니다.
  const remaining = todos.filter((todo) => !todo.completed).length;
  // 이벤트 핸들러
  // - addTodo: 입력값을 트림하여 비어있지 않을 때 새로운 항목을 생성
  // - toggleTodo: 특정 ID의 완료 상태를 토글
  // - deleteTodo: 특정 ID의 항목을 제거
  const addTodo = () => {
    const title = text.trim();
    if (!title) return;
    setTodos((prev) => [
      { id: crypto.randomUUID(), title, completed: false },
      ...prev,
    ]);
    setText("");
  };

  const toggleTodo = (id: string) => {};

  const deleteTodo = (id: string) => {};

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTodo();
  };

  return (
    <Page>
      <Card>
        <Header>Todo List</Header>
        <Wrapper aria-label="todo-form">
          <Input
            aria-label="todo-input"
            placeholder="할 일을 입력하세요"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <AddButton onClick={onSubmit}>추가</AddButton>
        </Wrapper>

        <Remaining aria-live="polite">남은 항목: {remaining}</Remaining>

        <List aria-label="todo-list">
          {todos.map((todo) => (
            <Item key={todo.id}>
              <Left>
                <input
                  type="checkbox"
                  aria-label={`${todo.title} 완료 토글`}
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                />
                <Title
                  $completed={todo.completed}
                  className={todo.completed ? "completed" : undefined}
                >
                  {todo.title}
                </Title>
              </Left>
              <DeleteButton
                aria-label={`${todo.title} 삭제`}
                onClick={() => deleteTodo(todo.id)}
              >
                삭제
              </DeleteButton>
            </Item>
          ))}
        </List>
      </Card>
    </Page>
  );
}

export default TodoList;
const Page = styled.div`
  min-height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f6f8fb;
  padding: 24px;
`;

const Card = styled.div`
  width: 100%;
  max-width: 560px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.08);
  padding: 24px;
  border: 1px solid #eef1f5;
`;

const Header = styled.h2`
  margin: 0 0 12px;
  font-size: 22px;
`;

const Remaining = styled.p`
  margin: 8px 0 16px;
  color: #6b7280;
  font-size: 14px;
`;

const Wrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Input = styled.input`
  flex: 1 1 auto;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  &:focus {
    outline: none;
    border-color: #60a5fa;
    box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.35);
  }
`;

const AddButton = styled.button`
  flex: 0 0 auto;
  padding: 10px 14px;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  &:hover {
    background: #1d4ed8;
  }
  &:active {
    background: #1e40af;
  }
`;

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid #eef1f5;
  border-radius: 8px;
  background: #fafbfc;
`;

const Left = styled.label`
  display: inline-flex;
  gap: 10px;
  align-items: center;
  flex: 1 1 auto;
`;

const Title = styled.span<{ $completed?: boolean }>`
  transition: color 0.2s ease, text-decoration-color 0.2s ease;
  color: ${({ $completed }) => ($completed ? "#94a3b8" : "#111827")};
  text-decoration: ${({ $completed }) =>
    $completed ? "line-through" : "none"};
  text-decoration-thickness: 2px;
`;

const DeleteButton = styled.button`
  padding: 6px 10px;
  border: none;
  border-radius: 6px;
  background: #ef4444;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  &:hover {
    background: #dc2626;
  }
  &:active {
    background: #b91c1c;
  }
`;
