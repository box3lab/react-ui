import { useEffect, useState } from 'react';

/**
 * 监听屏幕尺寸变化的 Hook。
 *
 * 用法示例：
 *   const { screenWidth, screenHeight } = useScreenSize();
 */
export function useScreenSize() {
  const [size, setSize] = useState<{
    /** 游戏屏幕的宽度 */
    screenWidth: number;
    /** 游戏屏幕的高度 */
    screenHeight: number;
  }>(() => ({
    screenWidth,
    screenHeight,
  }));

  useEffect(() => {
    const handler = (event: ScreenResizeEvent) => {
      setSize({
        screenWidth: event.screenWidth,
        screenHeight: event.screenHeight,
      });
    };

    screen.events.on('resize', handler);

    return () => {
      screen.events.off('resize', handler);
    };
  }, []);

  return size;
}
