import React, { useRef, useState, useEffect } from 'react';
import { Box, Input, Text } from './elements';
import { createRoot } from './renderer';
import { useScreenSize, useClientRemoteChannel, useAudio } from './hooks';

type ServerEvent =
  | { type: 'notification'; message: string }
  | { type: 'chat'; from: string; text: string };

function App() {
  const [count, setCount] = useState(0);
  const { screenWidth, screenHeight } = useScreenSize();
  // 通过 ref 获取条件渲染的 UiBox 实例
  const boxRef = useRef<UiBox | null>(null);
  // 记录最近一次可见时的 UiBox，用于在卸载时访问
  const lastVisibleBoxRef = useRef<UiBox | null>(null);
  const [name, setName] = useState('');
  // 当 count >= 5 时，这个 Box 视为“挂载”；从 >=5 变回 <5 时视为“卸载”
  const visible = count >= 5 && count <= 8;

  const { audio, status } = useAudio(
    'https://static.dao3.fun/block/QmSkEpcxqFYvZNwZg2EwzTz7y9XNxQnChZ18CDCM8Q8uvE'
  );

  useEffect(() => {
    if (!audio) return;

    // 只有在 ready 时自动播放一次（或根据需要判断其它状态）
    if (status === 'ready') {
      audio.play();
    }

    console.log('当前状态', status);
  }, [audio, status]);

  // 通讯示例：使用远程通道接收/发送服务端消息
  const { lastEvent, send } = useClientRemoteChannel<ServerEvent>();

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
      x={120}
      y={20}
      style={{
        backgroundOpacity: 0.6,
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
      {/* 通讯示例区域 */}
      <Box
        x={20}
        y={80}
        style={{ backgroundOpacity: 0.4 }}
        onClick={() =>
          send({
            type: 'notification',
            message: '来自客户端的测试消息',
          })
        }
      >
        <Text>
          点击这里发送一条通知到服务端。
          {lastEvent && lastEvent.type === 'notification'
            ? ` 最近一条服务端通知: ${lastEvent.message}`
            : ''}
        </Text>
      </Box>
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
