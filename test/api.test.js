import test from 'node:test';
import assert from 'node:assert/strict';
import * as store from '../src/store.js';
import { handle } from '../src/router.js';

test.beforeEach(() => store.reset());

test('GET /todos 初始返回空列表', () => {
  const res = handle('GET', '/todos');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.items, []);
});

test('POST /todos 创建成功返回 201 与新记录', () => {
  const res = handle('POST', '/todos', { title: '买牛奶' });
  assert.equal(res.status, 201);
  assert.equal(res.body.title, '买牛奶');
  assert.equal(res.body.done, false);
});

test('POST /todos 标题为空返回 400 invalid_title', () => {
  const res = handle('POST', '/todos', { title: '  ' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'invalid_title');
});

test('DELETE /todos/:id 删除成功返回 204，重复删除返回 404', () => {
  const todo = store.add('a');
  assert.equal(handle('DELETE', `/todos/${todo.id}`).status, 204);
  assert.equal(handle('DELETE', `/todos/${todo.id}`).status, 404);
});

test('未知路径返回 404', () => {
  assert.equal(handle('GET', '/nope').status, 404);
});

// 这条断言的是当前实现的行为：GET /todos 还不会解析 ?done= 查询参数。
test('GET /todos?done=true 当前忽略过滤参数，返回全部', () => {
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);

  const res = handle('GET', '/todos?done=true');
  assert.equal(res.status, 200);
  assert.equal(res.body.items.length, 2);
});
