// Pantalla de la funcionalidad "tareas": TypeScript + DOM, sin framework.
// src/app/web/main.ts la arranca con startTaskView().
import { taskApi } from './task.api.ts';
import type { Task } from './task.model.ts';
import { Stack } from '../shared/structures/stack.ts';
type UndoAction =
  | { kind: 'toggle'; task: Task; nextDone: boolean }
  | { kind: 'delete'; task: Task };
function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`No existe el elemento #${id}`);
  return element as T;
}

export function startTaskView(): void {
  const form = byId<HTMLFormElement>('task-form');
  const titleInput = byId<HTMLInputElement>('task-title');
  const formError = byId<HTMLParagraphElement>('form-error');
  const list = byId<HTMLUListElement>('task-list');
  const count = byId<HTMLSpanElement>('task-count');
  const emptyState = byId<HTMLParagraphElement>('empty-state');

  let tasks: Task[] = [];

  const undoStack = new Stack<UndoAction>();
  const redoStack = new Stack<UndoAction>();
  let isApplyingHistory = false;

  function render(): void {
    list.replaceChildren(
      ...tasks.map((task) => {
        const item = document.createElement('li');
        item.className = task.done ? 'task done' : 'task';

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.done;
        checkbox.id = `task-${task.id}`;
        checkbox.addEventListener('change', () => void toggle(task));

        const label = document.createElement('label');
        label.htmlFor = checkbox.id;
        label.textContent = task.title; // textContent, nunca innerHTML: evita XSS (H11.3)

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = 'Eliminar';
        remove.setAttribute('aria-label', `Eliminar ${task.title}`);
        remove.addEventListener('click', () => void removeTask(task));

        item.append(checkbox, label, remove);
        return item;
      }),
    );
    count.textContent = `(${tasks.length})`;
    emptyState.hidden = tasks.length > 0;
  }

  async function load(): Promise<void> {
    tasks = await taskApi.list();
    render();
  }

  async function toggle(task: Task): Promise<void> {
    const updated = await taskApi.update(task.id, { title: task.title, done: !task.done });
    tasks = tasks.map((t) => (t.id === updated.id ? updated : t));
    render();
    if (!isApplyingHistory) {
      undoStack.push({ kind: 'toggle', task, nextDone: updated.done });
      redoStack.clear();
    }
  }

  async function removeTask(task: Task): Promise<void> {
    await taskApi.remove(task.id);
    tasks = tasks.filter((t) => t.id !== task.id);
    render();
    if (!isApplyingHistory) {
      undoStack.push({ kind: 'delete', task });
      redoStack.clear();
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    formError.textContent = '';
    try {
      const created = await taskApi.create({ title: titleInput.value, done: false });
      tasks = [created, ...tasks];
      titleInput.value = '';
      render();
    } catch (error) {
      formError.textContent = error instanceof Error ? error.message : 'No se pudo guardar';
    }
  });
  async function applyAction(action: UndoAction, mode: 'undo' | 'redo'): Promise<void> {
    isApplyingHistory = true;
    try {
      if (action.kind === 'toggle') {
        const targetDone = mode === 'undo' ? action.task.done : action.nextDone;
        const updated = await taskApi.update(action.task.id, {
          title: action.task.title,
          done: targetDone,
        });
        tasks = tasks.map((t) => (t.id === updated.id ? updated : t));
        render();
        return;
      }

      if (mode === 'undo') {
        const recreated = await taskApi.create({
          title: action.task.title,
          done: action.task.done,
        });
        action.task = recreated;
        tasks = [recreated, ...tasks];
        render();
      } else {
        await taskApi.remove(action.task.id);
        tasks = tasks.filter((t) => t.id !== action.task.id);
        render();
      }
    } finally {
      isApplyingHistory = false;
    }
  }

  document.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement | null;
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
    if (!event.ctrlKey || isApplyingHistory) return;

    const key = event.key.toLowerCase();
    if (key === 'z' && !event.shiftKey) {
      const action = undoStack.pop();
      if (!action) return;
      event.preventDefault();
      void applyAction(action, 'undo').then(() => redoStack.push(action));
    } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
      const action = redoStack.pop();
      if (!action) return;
      event.preventDefault();
      void applyAction(action, 'redo').then(() => undoStack.push(action));
    }
  });

  load().catch(() => {
    formError.textContent = 'No se pudo conectar con la API. ¿Está corriendo `npm run dev`?';
  });
}
