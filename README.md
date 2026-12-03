# todo-api

一个零依赖的待办事项 HTTP 服务，只用 Node 内置模块（`node:http`、`node:test`），不需要 `npm install`。

## 运行

```bash
node src/server.js          # 默认 http://127.0.0.1:3000
PORT=8080 node src/server.js
```

## 测试

```bash
node --test
```

## 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/todos` | 列出待办，支持 `?done=true/false` 按完成状态过滤，不传返回全部 |
| POST | `/todos` | 新增，body `{"title": "..."}`，返回 201 |
| PATCH | `/todos/:id/toggle` | 切换完成状态，成功 200 并返回更新后的记录，不存在 404 |
| DELETE | `/todos/:id` | 删除，成功 204，不存在 404 |

示例：

```bash
curl -s -X POST http://127.0.0.1:3000/todos -H 'content-type: application/json' -d '{"title":"买牛奶"}'
curl -s http://127.0.0.1:3000/todos
curl -s http://127.0.0.1:3000/todos?done=false
curl -s -X PATCH http://127.0.0.1:3000/todos/1/toggle
```

## 结构

```
src/store.js    内存存储：add / list / toggle / remove
src/router.js   路由：纯函数，输入方法+路径+body，输出状态码+响应体
src/server.js   HTTP 入口，只负责解析请求和写响应
test/           node:test 测试
```

`store.list()` 支持 `{done: true|false}` 过滤，`store.toggle(id)` 可以切换完成状态。
