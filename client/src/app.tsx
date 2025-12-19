import React, { useState } from 'react';
import RC, { Box, Text } from './elements';
import { createRoot } from './renderer';

// 定义 light / dark 两套 card 主题
RC.theme('light', (define) => {
  define('card', (t) => {
    t.Box({
      base: { backgroundOpacity: 0.9 },
      active: { backgroundColor: Vec3.create({ r: 0, g: 255, b: 0 }) },
      disabled: { backgroundOpacity: 0.3 },
    });

    t.Text({
      title: { textColor: Vec3.create({ r: 69, g: 149, b: 68 }) },
      meta: { textColor: Vec3.create({ r: 160, g: 160, b: 160 }) },
      button: { textColor: Vec3.create({ r: 255, g: 255, b: 255 }) },
    });
  });
});

RC.theme('dark', (define) => {
  define('card', (t) => {
    t.Box({
      base: {
        backgroundOpacity: 1,
        backgroundColor: Vec3.create({ r: 30, g: 30, b: 30 }),
      },
      active: { backgroundColor: Vec3.create({ r: 80, g: 160, b: 255 }) },
      disabled: { backgroundOpacity: 0.4 },
    });

    t.Text({
      title: { textColor: Vec3.create({ r: 230, g: 230, b: 230 }) },
      meta: { textColor: Vec3.create({ r: 150, g: 150, b: 150 }) },
      button: { textColor: Vec3.create({ r: 255, g: 255, b: 255 }) },
    });
  });
});

function App() {
  const [count, setCount] = useState(-5);
  const [history, setHistory] = useState<string[]>([]);
  const [active, setActive] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const themePrefix = isDark ? 'dark:card' : 'light:card';

  return (
    <Box
      name='demoCard'
      x='10%'
      className={RC.cx(
        `${themePrefix}.base`,
        active && `${themePrefix}.active`,
        { [`${themePrefix}.disabled`]: disabled }
      )}
      style={{
        position: { offset: Vec2.create({ x: 10, y: 20 }) },
      }}
      onClick={() => {
        if (!disabled) {
          setActive((v) => !v);
          setCount((c) => {
            const next = c + 1;
            setHistory((h) => [
              `第${next + 5}次点击时间： ${Date.now()}`,
              ...h,
            ]);
            return next;
          });
        }
      }}
    >
      <Text className={`${themePrefix}.title`}>
        当前主题：{isDark ? 'Dark' : 'Light'}
        {' / 状态：'}
        {active ? '激活' : '未激活'}
        {disabled ? '（禁用）' : ''}
      </Text>

      {history.map((item, index) => (
        <Text
          className={`${themePrefix}.meta`}
          y={(index + 1) * 20}
          key={`${item}-${index}`}
        >
          {item}
        </Text>
      ))}

      <Text
        y={120}
        className={`${themePrefix}.button`}
        onClick={() => setDisabled((v) => !v)}
      >
        {disabled ? '启用卡片' : '禁用卡片'}
      </Text>

      <Text
        y={150}
        className={`${themePrefix}.button`}
        onClick={() => setIsDark((v) => !v)}
      >
        切换主题（当前：{isDark ? 'Dark' : 'Light'}）
      </Text>
    </Box>
  );
}

const root = createRoot(ui);
root.render(<App />);
