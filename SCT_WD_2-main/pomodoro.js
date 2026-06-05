// ChronoX AI - Pomodoro Logic
class Pomodoro {
    constructor() {
        this.timeLeft = 25 * 60 * 1000;
        this.totalTime = 25 * 60 * 1000;
        this.isRunning = false;
        this.timer = null;
        this.currentMode = 'focus'; // focus, short, long
    }

    setMode(minutes) {
        this.timeLeft = minutes * 60 * 1000;
        this.totalTime = this.timeLeft;
        this.updateDisplay();
    }

    start(callback, onFinish) {
        if(this.isRunning) return;
        this.isRunning = true;
        
        const startTime = Date.now();
        const initialTime = this.timeLeft;

        this.timer = setInterval(() => {
            const now = Date.now();
            this.timeLeft = initialTime - (now - startTime);

            if (this.timeLeft <= 0) {
                this.stop();
                this.timeLeft = 0;
                onFinish();
            }
            
            callback(this.timeLeft, (this.timeLeft / this.totalTime));
        }, 100);
    }

    stop() {
        this.isRunning = false;
        clearInterval(this.timer);
    }

    reset() {
        this.stop();
        this.timeLeft = this.totalTime;
        this.updateDisplay();
    }

    updateDisplay() {
        // Logic will be handled in main script via callbacks
    }
}

window.pomoEngine = new Pomodoro();
