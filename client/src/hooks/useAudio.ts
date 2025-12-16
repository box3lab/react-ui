import { useEffect, useRef, useState } from 'react';

/**
 * 播放音频的 Hook。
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
