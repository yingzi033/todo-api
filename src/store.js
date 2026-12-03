/**
 * 内存存储：不引入数据库，进程重启即清空。
 *
 * <p>刻意保持极简——一个 Map + 自增 id，方便验证 agent 能否在既有结构上正确扩展。
 */

let seq = 0;
const items = new Map();

/**
 * 新增一条待办。
 *
 * @param {string} title 标题，不能为空白
 * @returns {{id: number, title: string, done: boolean}}
 */
export function add(title) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new Error('title 不能为空');
  }
  const id = ++seq;
  const todo = { id, title: title.trim(), done: false };
  items.set(id, todo);
  return todo;
}

/**
 * 列出待办，按 id 升序。
 *
 * @param {{done?: boolean}} [filter] 传 done 时按完成状态过滤，不传返回全部
 * @returns {Array<{id: number, title: string, done: boolean}>}
 */
export function list(filter = {}) {
  const all = [...items.values()].sort((a, b) => a.id - b.id);
  const { done } = filter;
  return done === undefined ? all : all.filter((item) => item.done === done);
}

/**
 * 切换完成状态。
 *
 * @param {number} id
 * @returns {object|null} 切换后的待办，不存在时返回 null
 */
export function toggle(id) {
  const todo = items.get(id);
  if (!todo) return null;
  todo.done = !todo.done;
  return todo;
}

/**
 * 删除一条待办。
 *
 * @param {number} id
 * @returns {boolean} 是否删除了记录
 */
export function remove(id) {
  return items.delete(id);
}

/** 清空存储（仅测试使用）。 */
export function reset() {
  items.clear();
  seq = 0;
}
