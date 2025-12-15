## 神岛 React（实验版）

提供一个适用于 **神岛 Arena 客户端 UI** 的 React 渲染器（实验版）。

- 基于官方 `react` 实现
- 使用 JSX 描述 UI，通过自定义渲染器映射到神岛 UI

React 中文官网：https://zh-hans.react.dev/

### 安装

```sh
npm install @box3lab/react-ui
```

`@box3lab/react-ui` 导出结构：

- `@box3lab/react-ui`：内置 UI 元素组件（`Box`、`Text`、`Image`...）
- `@box3lab/react-ui/dom`：渲染入口（`createRoot` 等）

### 基本用法

```tsx
import React, { useState } from 'react';
import { Box, Text } from '@box3lab/react-ui';
import { createRoot } from '@box3lab/react-ui/dom';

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

### 内置元素组件（Intrinsic Elements）

这些组件会通过自定义渲染器映射到对应的 Box3 UI 元素：

- `Box`：基础容器
- `Text`：文本显示，`children` 会自动映射到 `textContent`
- `Image`：图片元素，支持 `onLoad` 等事件
- `Input`：输入框，支持 `onFocus` / `onBlur` 等事件
- `ScrollBox`：滚动容器

示例：

```tsx
import { Box, Text, Image, Input, ScrollBox } from '@box3lab/react-ui';
```

### TypeScript 支持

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

### 注意事项

- 本项目目前为 **实验版**，API 可能在后续版本中发生变动
- 仅适用于神岛 Arena 提供的 UI 运行环境，无法在普通浏览器中直接使用
