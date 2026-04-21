import { useState, useEffect, useCallback } from 'react';

interface UseCountdownReturn {
    counting: boolean;
    count: number;
    startCountdown: () => void;
    resetCountdown: () => void;
}

export function useCountdown(initialSeconds: number = 60): UseCountdownReturn {
    const [count, setCount] = useState(initialSeconds);
    const [counting, setCounting] = useState(false);

    useEffect(() => {
        let timer: NodeJS.Timeout;

        if (counting && count > 0) {
            timer = setInterval(() => {
                setCount((prev) => {
                    if (prev <= 1) {
                        setCounting(false);
                        return initialSeconds;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            if (timer) {
                clearInterval(timer);
            }
        };
    }, [counting, count, initialSeconds]);

    const startCountdown = useCallback(() => {
        if (!counting) {
            setCounting(true);
        }
    }, [counting]);

    const resetCountdown = useCallback(() => {
        setCounting(false);
        setCount(initialSeconds);
    }, [initialSeconds]);

    return {
        counting,
        count,
        startCountdown,
        resetCountdown,
    };
}
