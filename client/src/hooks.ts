import { useCallback, useEffect, useRef, useState } from 'react';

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

/**
 * 播放音频的 Hook。
 *
 * 用法示例：
 *
 *   const { audio, status } = useAudio(
 *     'https://static.dao3.fun/block/QmSkEpcxqFYvZNwZg2EwzTz7y9XNxQnChZ18CDCM8Q8uvE'
 *   );
 *
 *   useEffect(() => {
 *     if (!audio) return;
 *     // 只有在 ready 时自动播放一次（或根据需要判断其它状态）
 *     if (status === 'ready') {
 *       audio.play();
 *     }
 *     console.log('当前状态', status);
 *   }, [audio, status]);
 */
export function useAudio(src: string | null) {
  const audioRef = useRef<Audio | null>(null);
  const [status, setStatus] = useState<
    'idle' | 'loading' | 'ready' | 'ended' | 'error'
  >('idle');

  useEffect(() => {
    if (!src) {
      audioRef.current = null;
      setStatus('idle');
      return;
    }

    const audio = new Audio(src);
    audioRef.current = audio;
    setStatus('loading');

    const handleLoaded = () => {
      setStatus('ready');
    };

    const handleEnded = () => {
      setStatus('ended');
    };

    const handleError = () => {
      setStatus('error');
    };

    audio.on('loadeddata', handleLoaded);
    audio.on('ended', handleEnded);
    audio.on('error', handleError);

    return () => {
      audio.off('loadeddata', handleLoaded);
      audio.off('ended', handleEnded);
      audio.off('error', handleError);
    };
  }, [src]);

  return {
    /** 底层 Audio 实例，可自行调用 play / pause 等方法 */
    audio: audioRef.current,
    /** 状态机 */
    status,
  } as const;
}

/**
 * 监听并控制指针锁定状态的 Hook。
 *
 * 用法示例：
 *
 *   const { isLocked, lockPointer, unlockPointer, errorCount } = usePointerLock();
 */
export function usePointerLock() {
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [errorCount, setErrorCount] = useState<number>(0);

  useEffect(() => {
    const handler = (event: PointerLockChangeEvent) => {
      setIsLocked(event.isLocked);
    };

    const errorHandler = () => {
      setErrorCount((count) => count + 1);
    };

    input.pointerLockEvents.on('pointerlockchange', handler);
    input.pointerLockEvents.on('pointerlockerror', errorHandler);

    return () => {
      if (typeof input.pointerLockEvents.off === 'function') {
        input.pointerLockEvents.off('pointerlockchange', handler);
        input.pointerLockEvents.off('pointerlockerror', errorHandler);
      }
    };
  }, []);

  const lockPointer = useCallback(() => {
    input.lockPointer();
  }, []);

  const unlockPointer = useCallback(() => {
    input.unlockPointer();
  }, []);

  return {
    /** 当前指针是否处于锁定状态 */
    isLocked,
    /** pointerlock 过程中发生错误的次数 */
    errorCount,
    /** 主动请求锁定指针（可能因浏览器限制失败）*/
    lockPointer,
    /** 主动解除指针锁定 */
    unlockPointer,
  };
}
