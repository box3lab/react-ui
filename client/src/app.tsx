import React, { useState } from 'react';
import RC, { Box, Text } from './elements';
import { createRoot } from './renderer';

RC.Box({
  primary: { backgroundColor: Vec3.create({ r: 200, g: 32, b: 32 }) }, // 仅 Box 生效
});
RC.Text({
  primary: { textColor: Vec3.create({ r: 69, g: 149, b: 68 }) }, // 仅 Box 生效
});
function App() {
  const [count, setCount] = useState(-5);
  const [history, setHistory] = useState<string[]>([]);
  return (
    <Box
      name='sssddd'
      x='10%'
      className='primary'
      style={{
        // backgroundColor: Vec3.create({ r: 62, g: 185, b: 185 }),
        position: { offset: Vec2.create({ x: 10, y: 20 }) },
      }}
      onClick={() => {
        setCount((c) => {
          const next = c + 1;
          setHistory((h) => [`第${next + 5}次点击时间： ${Date.now()}`, ...h]);
          return next;
        });
      }}
    >
      {count > 0
        ? `很好，你一共点击了${count + 5}次`
        : `点击我，直到1次！还剩${-count}次！`}
      {history.map((item, index) => (
        <Text className='primary' y={(index + 1) * 20} key={`${item}-${index}`}>
          {item}
        </Text>
      ))}
    </Box>
  );
}
const root = createRoot(ui);
root.render(<App />);
