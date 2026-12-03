/**
 * 路由：把「方法 + 路径 + 请求体」映射成「状态码 + 响应体」。
 *
 * <p>做成纯函数，不碰 http 对象，测试可以直接调用，不用起端口。
 */

import * as store from './store.js';

const ok = (body) => ({ status: 200, body });
const created = (body) => ({ status: 201, body });
const noContent = () => ({ status: 204, body: null });
const badRequest = (error, message) => ({ status: 400, body: { error, message } });
const notFound = () => ({ status: 404, body: { error: 'not_found' } });

/**
 * 把 ?done= 查询参数解析成布尔值；只接受 true/false，缺省或非法值返回 undefined（不过滤）。
 *
 * @param {string|null} raw
 * @returns {boolean|undefined}
 */
function parseDone(raw) {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return undefined;
}

/**
 * @param {string} method HTTP 方法
 * @param {string} url    请求路径，可带查询串
 * @param {object|null} body 已解析的 JSON 请求体
 * @returns {{status: number, body: object|null}}
 */
export function handle(method, url, body) {
  const { pathname, searchParams } = new URL(url, 'http://localhost');

  if (pathname === '/todos') {
    if (method === 'GET') {
      const done = parseDone(searchParams.get('done'));
      return ok({ items: store.list(done === undefined ? {} : { done }) });
    }

    if (method === 'POST') {
      const title = body?.title;
      if (typeof title !== 'string' || title.trim() === '') {
        return badRequest('invalid_title', 'title 不能为空');
      }
      return created(store.add(title));
    }
  }

  const toggleMatch = pathname.match(/^\/todos\/(\d+)\/toggle$/);
  if (toggleMatch) {
    const id = Number(toggleMatch[1]);
    if (method === 'PATCH') {
      const todo = store.toggle(id);
      return todo ? ok(todo) : notFound();
    }
  }

  const match = pathname.match(/^\/todos\/(\d+)$/);
  if (match) {
    const id = Number(match[1]);

    if (method === 'DELETE') {
      return store.remove(id) ? noContent() : notFound();
    }
  }

  return notFound();
}
