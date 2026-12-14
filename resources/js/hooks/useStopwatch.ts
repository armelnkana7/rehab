import { useCallback, useEffect, useRef, useState } from 'react';

export function useStopwatch(initialSeconds = 0) {
    const [seconds, setSeconds] = useState<number>(initialSeconds);
    const [isRunning, setIsRunning] = useState<boolean>(false);
    const intervalRef = useRef<number | null>(null);

    useEffect(() => {
        if (!isRunning) {
            if (intervalRef.current !== null) {
                window.clearInterval(intervalRef.current);
                intervalRef.current = null;
            }

            return;
        }

        intervalRef.current = window.setInterval(() => {
            setSeconds((previous) => previous + 1);
        }, 1000);

        return () => {
            if (intervalRef.current !== null) {
                window.clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [isRunning]);

    const start = useCallback(() => setIsRunning(true), []);
    const pause = useCallback(() => setIsRunning(false), []);
    const toggle = useCallback(() => setIsRunning((previous) => !previous), []);
    const reset = useCallback(() => {
        setIsRunning(false);
        setSeconds(0);
    }, []);

    const formatted = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

    return {
        seconds,
        isRunning,
        formatted,
        start,
        pause,
        toggle,
        reset,
    };
}
