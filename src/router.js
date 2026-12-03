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
 * @param {string} method HTTP 方法
 * @param {string} url    请求路径，可带查询串
 * @param {object|null} body 已解析的 JSON 请求体
 * @returns {{status: number, body: object|null}}
 */
export function handle(method, url, body) {
  const { pathname, searchParams } = new URL(url, 'http://localhost');

  if (pathname === '/todos') {
    if (method === 'GET') {
      return ok({ items: store.list() });
    }

    if (method === 'POST') {
      const title = body?.title;
      if (typeof title !== 'string' || title.trim() === '') {
        return badRequest('invalid_title', 'title 不能为空');
      }
      return created(store.add(title));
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
