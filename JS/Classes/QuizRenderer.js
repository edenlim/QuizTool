import { TimerComponent } from "./TimerComponent.js";
import { ResultsComponent } from "./ResultsComponent.js";
import { importStyle } from "../general_functions.js";

export class QuizRenderer {
    #widget;
    #shadowRoot
    constructor(widget) {
        this.#widget = widget;
        this.#shadowRoot = widget.shadowRoot;
    }

    get widget(){
        return this.#widget;
    }

    get shadowRoot(){
        return this.#shadowRoot;
    }

    applyStyles() {
        importStyle("./CSS/quiz_default.css", this.shadowRoot);
        const stylingData = this.widget.quizData.custom_styling;
        if (!stylingData.enabled || !stylingData.endpoint) return;
        importStyle(`./Quizzes/${this.widget.identifier}/${stylingData.endpoint}`, this.shadowRoot);
    }

    createTimerComponent() {
        if (!this.widget.quizData.meta.content.timer.enabled) return null;
        const timerInstance = new TimerComponent(this.widget.quizData.meta.content.timer);
        const timerComponent = timerInstance.render();
        timerInstance.run();
        return timerComponent;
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
