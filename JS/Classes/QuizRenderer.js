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
        const stylingData = this.widget.quizData.custom_styling;
        if (!stylingData.enabled || !stylingData.endpoint) return;
        importStyle(`./Quizzes/${this.widget.identifier}/${stylingData.endpoint}`, this.shadowRoot);
    }

    createTimerElement() {
        if (!this.widget.quizData.meta.content.timer.enabled) return null;
        const timerInstance = new Timer(this.widget.quizData.meta.content.timer);
        const timerElement = timerInstance.render();
        timerInstance.run();
        return timerElement;
    }

    showResults() {
        this.shadowRoot.innerHTML = '';
        this.applyStyles();
        const resultsInstance = new ResultsComponent(this.widget.quizData, this.widget.answersCache, this.widget);
        this.shadowRoot.appendChild(resultsInstance.render());
    }

    createQuizElements() {
        throw new Error("createQuizElements must be implemented by subclass");
    }

    updateView(targetIndex) {
        // Base method to be overridden by subclasses if needed
    }
}
