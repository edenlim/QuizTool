import { Timer } from "./Timer.js";
import { ResultsComponent } from "./ResultsComponent.js";
import { importStyle } from "../general_functions.js";

export class QuizRenderer {
    constructor(widget) {
        this.widget = widget;
        this.shadowRoot = widget.shadowRoot;
    }

    applyStyles() {
        importStyle("./CSS/quiz_default.css", this.shadowRoot);
        const styling = this.widget.quizData.custom_styling;
        if (!styling.enabled || !styling.endpoint) return;
        importStyle(`./Quizzes/${this.widget.identifier}/${styling.endpoint}`, this.shadowRoot);
    }

    createTimerElement() {
        if (!this.widget.quizData.meta.content.timer.enabled) return null;
        const timer = new Timer(this.widget.quizData.meta.content.timer);
        const timerElement = timer.render();
        timer.run();
        return timerElement;
    }

    showResults() {
        this.shadowRoot.innerHTML = '';
        this.applyStyles();
        const results = new ResultsComponent(this.widget.quizData, this.widget.answersCache, this.widget);
        this.shadowRoot.appendChild(results.render());
    }

    createQuizElements() {
        throw new Error("createQuizElements must be implemented by subclass");
    }
}
