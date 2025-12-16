import { useCallback, useEffect, useState } from 'react';

/**
 * 监听屏幕尺寸变化的 Hook。
 *
 * 用法示例：
 *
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

/**
 * 进行客户端 <-> 服务端通信的 Hook。
 *
 * 用法示例：
 *
 *   type ServerEvent =
 *     | { type: 'chat'; message: string }
 *     | { type: 'system'; code: number };
 *
 *   const { lastEvent, send } = useClientRemoteChannel<ServerEvent>();
 *
 *   useEffect(() => {
 *     if (!lastEvent) return;
 *     if (lastEvent.type === 'chat') {
 *       console.log(lastEvent.message);
 *     }
 *   }, [lastEvent]);
 *
 *   send({ type: 'chat', message: 'hello' });
 */
export function useClientRemoteChannel<T = unknown>() {
  const [lastEvent, setLastEvent] = useState<T | null>(null);
  const { events } = remoteChannel;
  useEffect(() => {
    const handler = (event: T) => {
      setLastEvent(event);
    };

    events.on('client', handler);

    return () => {
      if (typeof events.off === 'function') {
        events.off('client', handler);
      }
    };
  }, []);

  const send = useCallback((event: T) => {
    remoteChannel.sendServerEvent<T>(event);
  }, []);

  return {
    // 最近一次从服务端收到的事件（没有收到时为 null）
    lastEvent,
    // 向服务端发送一条事件，类型为 T
    send,
  };
}
