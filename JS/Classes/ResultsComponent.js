import { createElement, normalizeClass } from "../general_functions.js";

export class ResultsComponent {
    #quizData;
    #userAnswers;
    #widget;
    #scoreEnabled;
    #weightEnabled;
    #winningData;

    constructor(quizData, userAnswers, widget) {
        this.#quizData = quizData;
        this.#userAnswers = userAnswers;
        this.#widget = widget;
        this.#scoreEnabled = quizData.meta.data.score.enabled;
        this.#weightEnabled = quizData.meta.data.weight.enabled;
        this.#winningData = null;
    }

    calculateScore() {
        let correctCount = 0;
        this.#userAnswers.forEach(answerComponent => {
            if (answerComponent && answerComponent.correct_answers !== true && answerComponent.isCorrect()) {
                correctCount++;
            }
        });
        return correctCount;
    }

    renderButtons() {
        const retryData = this.#quizData.results.retry;
        const linkData = this.#quizData.results.link;
        const weightedRedirectData = this.#quizData.results.weighted_redirect;

        let retryButtonElement = null;
        let linkButtonElement = null;
        let maxButtonElement = null;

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

        if(weightedRedirectData && weightedRedirectData.enabled){
            const winningData = this.#winningData
            const hasCustomData = winningData.button_value && winningData.url;

            const buttonText = hasCustomData ? winningData.button_value : "Return Home";
            const targetUrl = hasCustomData ? winningData.url : "./";

            maxButtonElement = createElement('button', { text: buttonText });

            maxButtonElement.addEventListener('click', () => {
                window.location.href = targetUrl;
            });
        }

        return createElement('div', {
            children: [retryButtonElement, linkButtonElement,maxButtonElement].filter(Boolean),
            class: ["quiz-results-buttons"]
        });
    }

    renderScoreSection() {
        const score = this.calculateScore();
        const total = this.#widget.getTotalBooleanQuestions();

        const heading = createElement('h3', { text: "Performance Score" });
        const details = createElement('p', { text: `You got ${score} out of ${total} correct.` });

        return createElement('div', { children: [heading, details], class: ["results-score-box"] });
    }

    renderWeightShowAll() {
        const axesScores = this.#widget.getAxesScore();
        const axesLabels = this.#quizData.meta.data.weight.axes;
        const heading = createElement('h3', { text: "Your Profile Results" });
        const list = createElement('ul', { class: ["results-weight-list"] });

        axesLabels.forEach((axis, index) => {
            const listItem = createElement('li', {
                text: `${axis.value}: ${axesScores[index]} points`
            });
            list.appendChild(listItem);
        });

        return createElement('div', { children: [heading, list], class: ["results-weight-box"] });
    }

    renderWeightShowMax() {
        const heading = createElement('h3', { text: `${this.#winningData.content}` });
        return createElement('div', { children: [heading], class: ["results-weight-box"] });
    }

    cacheWinningData(){
        const axesScores = this.#widget.getAxesScore();
        const axesLabels = this.#quizData.meta.data.weight.axes;
        const maxIndex = axesScores.reduce((bestIndex, currentValue, currentIndex, array) =>
            currentValue > array[bestIndex] ? currentIndex : bestIndex, 0);
        this.#winningData = axesLabels[maxIndex]
    }



    renderWeightSection() {
        this.#widget.calculateWeightScore();
        this.cacheWinningData();

        const single = this.renderWeightShowMax();
        const multi = this.renderWeightShowAll()
        return createElement('div', { children: [single, multi], class: ["results-weight-box"] });
    }

    render() {

        const scoreSection = this.#scoreEnabled ? this.renderScoreSection() : null;
        const weightedSection = this.#weightEnabled ? this.renderWeightSection() : null
        const buttonSection = this.renderButtons();

        return createElement('div', {
            children: [scoreSection, weightedSection, buttonSection].filter(Boolean),
            class: [ "quiz-results-container"]
        });
    }
}