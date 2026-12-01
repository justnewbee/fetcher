# @fetchx/fetcher-interceptor-login

无感登录是很常见的需求。

利用该拦截器，可以对需要登录的特定错误进行登录后重新发起请求，实现丝滑的登录流程。

## 前提

拦截器内部使用 `error.code` 判断是否需要拦截。

## 使用

```ts
import interceptLogin from '@fetchx/fetcher-interceptor-login';

import doLogin from './do-login';

interceptLogin(fetcher, {
  needLogin: 'NeedLogin', // 或方法
  ignore, // 如果有哪些 url 需要忽略
  doLogin,
  onLoginSuccess
});
```

由于业务的特殊性，你需要自定义 `needLogin`、`doLogin`。

### needLogin

`needLogin` 可以直接设置为需要登录的错误码：

```ts
needLogin: 'NeedLogin'
```

也可以通过函数进行自定义判断（非常特殊的情况才需要用这个形式）：

```ts
function needLogin(code: string, error: FetcherError): boolean;
```

### ignore

`ignore` 用以忽略某个或某些接口，支持字符串（与 `config.url` 全等比较）和正则（对 `config.url` 做匹配），可传单个值或数组：

```ts
ignore: '/api/ignore-me' // 字符串，全等匹配
ignore: /\/api\/ignore-/ // 正则，匹配 URL
ignore: ['/api/others', /\/ignore-me$/] // 混合数组
```

### doLogin

```ts
function doLogin(): Promise<void>;
```

这是一个无参的返回 `Promise<void>` 的方法，一般来说对弹窗登录的 `Promise` 封装。

## FAQ

### ❓登录窗怎么实现？

由于需要的是 `Promise`，你需要使用命令式的弹窗，而不应该是组件式。比如 `@kcuf/rc-dialog` 的命令式弹窗就很强。

### ❓登录窗登录成功，需要做什么？

登录成功，一般是设置 Cookie 或者 `localStorage` 存取用户登录相关的信息。如果是 Cookie 的话，一般不需要在做什么，因为 `fetch` 会默认带 Cookie 的，
如果记录到 `localStorage` 的，你需要写一个请求公共信息的拦截器（使用 `fetcher.interceptRequest`）。

### ❓多个接口同时报错要登录，会不会同时出现多个登录窗？

不会。内部对 `doLogin` 做了单例包裹，不会有这样的事情发生，只要登录未完成，就会在当前的登录队列中增加回调，而不会多弹窗。

### ❓登录窗可否取消登录？

可以，但取消登录后，错误就会变性，`error.name` 会变，`error.code` 不变，并且此次接口调用最终为失败。

建议在用户完成登录前，不允许用户关闭或取消。
