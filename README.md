## 神岛React（实验版）

提供一个适用于神岛 Arena 客户端UI的 React 渲染器（实验版）

解析器完全由 React 驱动

React中文官网：https://zh-hans.react.dev/

### 基本用法

```tsx
import React, { render, Box, Text } from '@box3lab/react';
const { useState } = React;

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
      onClick={() => setCount((c) => c + 1)}
    >
      <Text>你好，React！你点我了{count}次</Text>
    </Box>
  );
}

render(<App />, ui);
```

### 内置元素组件（Intrinsic Elements）

这些组件会通过自定义渲染器映射到对应的 Box3 UI 元素：

- `Box`: 基础容器
- `Text`: 文本显示，`children` 会自动映射到 `textContent`
- `Image`: 图片元素，支持 `onLoad` 等事件
- `Input`: 输入框，支持 `onFocus` / `onBlur` 等事件
- `ScrollBox`: 滚动容器

### TypeScript 支持

该包基于 TypeScript 编写，并提供完整的类型信息：

- 组件 props 里会自动推导底层 `UiBox` / `UiText` / `UiInput` / `UiImage` / `UiScrollBox` 类型
- 事件参数类型为 `UiEvent<T>`，可以获得更好的开发体验

在你的项目中开启 JSX 支持（以 React JSX 为例）：

```json
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "react"
  }
}
```
