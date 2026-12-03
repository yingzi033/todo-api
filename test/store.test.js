import test from 'node:test';
import assert from 'node:assert/strict';
import * as store from '../src/store.js';

test.beforeEach(() => store.reset());

test('add 返回自增 id，默认未完成', () => {
  const todo = store.add('买牛奶');
  assert.equal(todo.id, 1);
  assert.equal(todo.title, '买牛奶');
  assert.equal(todo.done, false);
});

test('add 会去掉标题两端空白', () => {
  assert.equal(store.add('  写周报  ').title, '写周报');
});

test('add 拒绝空白标题', () => {
  assert.throws(() => store.add('   '), /title 不能为空/);
});

test('list 不传 filter 时返回全部，按 id 升序', () => {
  store.add('a');
  store.add('b');
  assert.deepEqual(store.list().map((t) => t.title), ['a', 'b']);
});

test('list 传 done=true 只返回已完成的', () => {
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);
  assert.deepEqual(store.list({ done: true }).map((t) => t.title), ['a']);
});

test('list 传 done=false 只返回未完成的', () => {
  const a = store.add('a');
  store.add('b');
  store.toggle(a.id);
  assert.deepEqual(store.list({ done: false }).map((t) => t.title), ['b']);
});

test('toggle 切换完成状态，id 不存在返回 null', () => {
  const todo = store.add('a');
  assert.equal(store.toggle(todo.id).done, true);
  assert.equal(store.toggle(todo.id).done, false);
  assert.equal(store.toggle(9999), null);
});

test('remove 删除后不再出现在列表里', () => {
  const todo = store.add('a');
  assert.equal(store.remove(todo.id), true);
  assert.equal(store.list().length, 0);
  assert.equal(store.remove(todo.id), false);
});
