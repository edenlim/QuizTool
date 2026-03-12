import { createElement, normalizeClass } from "../general_functions.js";

export class ResultsComponent {
    #quizData;
    #userAnswers;
    #widget;
    #scoreEnabled;
    #weightEnabled;

    constructor(quizData, userAnswers, widget) {
        this.#quizData = quizData;
        this.#userAnswers = userAnswers;
        this.#widget = widget;
        this.#scoreEnabled = quizData.meta.data.score.enabled;
        this.#weightEnabled = quizData.meta.data.weight.enabled;
    }

    calculateScore() {
        let correctCount = 0;
        this.#userAnswers.forEach(answerComponent => {
            if (answerComponent && answerComponent.isCorrect()) {
                correctCount++;
            }
        });
        return correctCount;
    }

    renderButtons() {
        const retryData = this.#quizData.results.retry;
        const linkData = this.#quizData.results.link;

        let retryButtonElement = null;
        let linkButtonElement = null;

        // 1. Retry Button Logic
        if (retryData && retryData.enabled) {
            const buttonText = retryData.value ? retryData.value : "Retry";
            retryButtonElement = createElement('button', { text: buttonText });

            retryButtonElement.addEventListener('click', () => {
                this.#widget.resetQuiz();
            });
        }

        // 2. Link Button Logic
        if (linkData && linkData.enabled) {
            const hasCustomData = linkData.value && linkData.url;

            const buttonText = hasCustomData ? linkData.value : "Return Home";
            const targetUrl = hasCustomData ? linkData.url : "./";

            linkButtonElement = createElement('button', { text: buttonText });

            linkButtonElement.addEventListener('click', () => {
                window.location.href = targetUrl;
            });
        }

        return createElement('div', {
            children: [retryButtonElement, linkButtonElement].filter(Boolean),
            class: ["quiz-results-buttons"]
        });
    }

    render() {
        const score = this.calculateScore();
        const total = this.#quizData.questions.length;
        const classes = this.#quizData.results.heading.class;

        const headingElement = createElement('h2', { text: "Quiz Complete" });
        const scoreTextElement = createElement('p', { text: `You scored ${score} out of ${total}.` });
        const buttonsContainer = this.renderButtons();

        return createElement('div', {
            children: [headingElement, scoreTextElement, buttonsContainer],
            class: [...normalizeClass(classes), "quiz-results-container"]
        });
    }
}