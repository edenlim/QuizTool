import {
    createElement,
    normalizeClass
} from "../general_functions.js";

export class Timer {
    constructor(timerData) {
        this.time = 0;
        this.interval = null;
        this.timeElement = null;
        this.timerData = timerData;
    }

    formatTime() {
        const minutes = Math.floor(this.time / 60);
        const seconds = this.time % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    updateDisplay() {
        if (this.timeElement) {
            this.timeElement.textContent = this.formatTime();
        }
    }

    run() {
        if (this.interval) return;

        this.interval = setInterval(() => {
            this.time += 1;
            this.updateDisplay();
        }, 1000);
    }

    stop() {
        clearInterval(this.interval);
        this.interval = null;
    }

    createTimerElement() {
        this.timeElement = createElement('p', {text: this.formatTime()});
        const containerElement = createElement('div', {children: [this.timeElement], class: [...normalizeClass(this.timerData.class), "quiz-timer"]});
        return containerElement;
    }

    render() {
        return this.createTimerElement();
    }
}