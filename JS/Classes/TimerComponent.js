import { createElement, normalizeClass } from "../general_functions.js";

export class TimerComponent {
    #time;
    #interval;
    #timerElement;
    #timerData;

    constructor(timerData) {
        this.#time = 0;
        this.#interval = null;
        this.#timerElement = null;
        this.#timerData = timerData;
    }

    formatTime() {
        const minutes = Math.floor(this.#time / 60);
        const seconds = this.#time % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    updateDisplay() {
        if (this.#timerElement) {
            this.#timerElement.textContent = this.formatTime();
        }
    }

    run() {
        if (this.#interval) return;

        this.#interval = setInterval(() => {
            this.#time += 1;
            this.updateDisplay();
        }, 1000);
    }

    stop() {
        clearInterval(this.#interval);
        this.#interval = null;
    }

    createTimerElement() {
        this.#timerElement = createElement('p', { text: this.formatTime() });
        return createElement('div', {
            children: [this.#timerElement],
            class: [...normalizeClass(this.#timerData.class), "quiz-timer"]
        });
    }

    render() {
        return this.createTimerElement();
    }
}