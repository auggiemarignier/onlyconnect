export function startCountdown(duration, onTick, onExpire, display) {
    const deadline = performance.now() + duration * 1000;

    setTimeout(() => {
        onExpire();
    },
        duration * 1000
    );


    const timerId = setInterval(() => {
        const remaining = Math.max(
            0,
            Math.ceil((deadline - performance.now()) / 1000)
        );
        if (display) {
            console.log(formatTime(remaining));
        }
        onTick();

        if (remaining === 0) {
            clearInterval(timerId);
        }
    }, 1000);

    return () => clearInterval(timerId);
}

export function formatTime(timeInSeconds) {
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = timeInSeconds % 60;
    return `${minutes}:${seconds}`
}