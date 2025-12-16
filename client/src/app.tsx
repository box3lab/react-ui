import React, { useRef, useState, useEffect } from 'react';
import { Box, Input, Text } from './elements';
import { createRoot } from './renderer';

function App() {
  const [count, setCount] = useState(0);

  // 通过 ref 获取条件渲染的 UiBox 实例
  const boxRef = useRef<UiBox | null>(null);
  // 记录最近一次可见时的 UiBox，用于在卸载时访问
  const lastVisibleBoxRef = useRef<UiBox | null>(null);
  const [name, setName] = useState('');
  // 当 count >= 5 时，这个 Box 视为“挂载”；从 >=5 变回 <5 时视为“卸载”
  const visible = count >= 5 && count <= 8;

  useEffect(() => {
    if (visible && boxRef.current) {
      // 缓存当前实例，避免 React 在卸载时先把 ref 置为 null
      lastVisibleBoxRef.current = boxRef.current;
      // 相当于：这个 Box 第一次渲染出来时触发一次
      console.log('Conditional Box mounted, UiBox instance:', boxRef.current);
    }

    return () => {
      if (visible && lastVisibleBoxRef.current) {
        // 相当于：这个 Box 从界面上被移除前触发一次
        console.log(
          'Conditional Box will unmount, UiBox instance:',
          lastVisibleBoxRef.current
        );
        // 如有需要，这里也可以清空缓存
        lastVisibleBoxRef.current = null;
      }
    };
  }, [visible]);

  return (
    <Box
      style={{
        backgroundOpacity: 0.6,
        position: {
          offset: Vec2.create({ x: 0, y: 0 }),
          size: Vec2.create({ x: 320, y: 240 }),
        },
      }}
      onClick={() => setCount((c) => c + 1)}
    >
      <Text>点击背景区域使计数加一：{count}</Text>
      <Input
        placeholder='ass'
        onChange={(next, event) => {
          console.log('blur with value:', next, 'raw event:', event);
          setName(next);
        }}
      />
      {visible && (
        <Box
          ref={boxRef}
          style={{
            backgroundOpacity: 0.8,
            position: {
              offset: Vec2.create({ x: 10, y: 40 }),
              size: Vec2.create({ x: 300, y: 40 }),
            },
          }}
        >
          <Text>计数大于等于 5 时显示的提示框</Text>
        </Box>
      )}
    </Box>
  );
}

// ui 由宿主环境（神岛 Arena）提供，对应根 UI 节点
const root = createRoot(ui);
root.render(<App />);
