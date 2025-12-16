import { useCallback, useEffect, useState } from 'react';

/**
 * 进行客户端 <-> 服务端通信的 Hook。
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
  } as const;
}
