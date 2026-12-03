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

test('GET /todos?done=true 只返回已完成的', () => {
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);

  const res = handle('GET', '/todos?done=true');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.items.map((t) => t.title), ['a']);
});

test('GET /todos?done=false 只返回未完成的', () => {
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);

  const res = handle('GET', '/todos?done=false');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.items.map((t) => t.title), ['b']);
});

test('GET /todos 不传 done 返回全部', () => {
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);

  const res = handle('GET', '/todos');
  assert.equal(res.status, 200);
  assert.equal(res.body.items.length, 2);
});

test('PATCH /todos/:id/toggle 切换完成状态并返回更新后的记录', () => {
  const todo = store.add('a');

  const first = handle('PATCH', `/todos/${todo.id}/toggle`);
  assert.equal(first.status, 200);
  assert.equal(first.body.id, todo.id);
  assert.equal(first.body.done, true);

  const second = handle('PATCH', `/todos/${todo.id}/toggle`);
  assert.equal(second.status, 200);
  assert.equal(second.body.done, false);
});

test('PATCH /todos/:id/toggle id 不存在返回 404', () => {
  const res = handle('PATCH', '/todos/9999/toggle');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'not_found');
});
