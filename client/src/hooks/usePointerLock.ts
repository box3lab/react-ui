import { useCallback, useEffect, useState } from 'react';

/**
 * 监听并控制指针锁定状态的 Hook。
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
  } as const;
}
