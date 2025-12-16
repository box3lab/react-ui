# 神奇代码岛 React-UI

适用于 **神岛 Arena 客户端 UI** 的 React 渲染器。

- 基于官方 `react` 实现
- 使用 JSX 描述 UI，通过自定义渲染器映射到神岛 UI 元素
- 提供类型安全的 UI 组件与事件封装

参考文档：React 中文官网 https://zh-hans.react.dev/

---

## 安装

```sh
npm install @dao3fun/react-ui
```

导出结构：

- `@dao3fun/react-ui`  
  内置 UI 元素组件（`Box`、`Text`、`Image`、`Input`、`ScrollBox` 等）
- `@dao3fun/react-ui/dom`  
  渲染入口（`createRoot` 等）

---

## 快速上手

```tsx
import React, { useState } from 'react';
import { Box, Text } from '@dao3fun/react-ui';
import { createRoot } from '@dao3fun/react-ui/dom';

function App() {
  const [count, setCount] = useState(0);

  return (
    <Box
      style={{
        backgroundOpacity: 0.6,
        position: {
          offset: Vec2.create({ x: 0, y: 0 }),
          size: Vec2.create({ x: 0, y: 0 }),
        },
      }}
      onClick={() => setCount((c: number) => c + 1)}
    >
      <Text>你好，React！你点我了 {count} 次</Text>
    </Box>
  );
}

// ui 由宿主环境（神岛 Arena）提供，对应根 UI 节点
const root = createRoot(ui);
root.render(<App />);
```

---

## 内置元素组件（Intrinsic Elements）

这些组件会通过自定义渲染器映射到对应的 Box3 / 神岛 UI 元素：

- `Box`：基础容器
- `Text`：文本显示（`children` 会自动映射到底层的 `textContent`）
- `Image`：图片元素（支持 `onLoad` 等事件）
- `Input`：输入框（支持 `onFocus` / `onBlur` / `onChange` 等事件）
- `ScrollBox`：可滚动容器

示例：

```tsx
import { Box, Text, Image, Input, ScrollBox } from '@dao3fun/react-ui';
```

## TypeScript 支持

该包基于 TypeScript 编写，并提供完整的类型信息：

- 组件 props 里会自动推导底层 `UiBox` / `UiText` / `UiInput` / `UiImage` / `UiScrollBox` 类型
- 事件参数类型为 `UiEvent<T>`，可以获得更好的开发体验

在你的项目中开启 JSX 支持（以 React JSX 为例）：

```jsonc
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "react",
  },
}
```

## 注意事项

- 本项目目前为 **实验版**，API 可能在后续版本中发生变动
- 仅适用于神岛 Arena 提供的 UI 运行环境，**不能** 在普通浏览器或 Node 环境中直接渲染 DOM
