// === File: SingleQuestionRenderer.js (Subclass View) ===
import { QuizRenderer } from "./QuizRenderer.js";
import { QuestionComponent } from "./QuestionComponent.js";
import { NavigationButtonComponent } from "./NavigationButtonComponent.js";
import { createElement, normalizeClass } from "../general_functions.js";

export class SingleQuestionRenderer extends QuizRenderer {
    #prevButtonComponent;
    #nextButtonComponent;
    #questionComponent;
    #answersContainer;

    constructor(widget) {
        super(widget);
        this.#prevButtonComponent = null;
        this.#nextButtonComponent = null;
        this.#questionComponent = null;
        this.#answersContainer = null;
    }

    createQuizElements() {
        const timerComponent = this.createTimerElement();
        const questionElement = this.createQuestionElement();
        const answerElement = this.createAnswerElement();
        const mainContentElement = createElement('div', { children: [questionElement, answerElement], class: 'quiz-question-block' });
        const navigationElement = this.createNavigationButtons();
        // const test = createElement('div', {text: "IF THIS HAS A RED BACKGROUND, THEN THE WIDGET HAS FAILED IN ITS CSS ISOLATION", class: ["test"]})
        // const wrapperElement = createElement('div', { children: [test, timerComponent, mainContentElement, navigationElement ].filter(Boolean), class: ["quiz-single-container", "quiz-container"] });
        const wrapperElement = createElement('div', { children: [timerComponent, mainContentElement, navigationElement ].filter(Boolean), class: ["quiz-single-container", "quiz-container"] });

        this.shadowRoot.appendChild(wrapperElement);
    }

    updateView(targetIndex) {
        this.#prevButtonComponent.update(targetIndex);
        this.#nextButtonComponent.update(targetIndex);

        const questionData = this.widget.quizData.questions[targetIndex].question;
        this.#questionComponent.update(questionData.value);

        this.populateAnswersContainer(targetIndex);
    }

    createQuestionElement() {
        this.#questionComponent = new QuestionComponent(this.widget.quizData.questions[this.widget.currentQuestionIndex].question, this.widget);
        return this.#questionComponent.render();
    }

    createAnswerElement() {
        this.#answersContainer = createElement('div', { class: ["quiz-answers-container"] });
        this.populateAnswersContainer(this.widget.currentQuestionIndex);
        return this.#answersContainer;
    }

    populateAnswersContainer(indexTarget) {
        this.#answersContainer.innerHTML = '';
        const currentAnswerComp = this.widget.getAnswerComponent(indexTarget);
        const answerElementsArray = currentAnswerComp.render();

        answerElementsArray.forEach(element => this.#answersContainer.appendChild(element));

        const answersData = this.widget.quizData.questions[indexTarget].answers;
        this.#answersContainer.className = '';
        this.#answersContainer.classList.add(...normalizeClass(answersData.class), "quiz-answers");
    }

    createNavigationButtons() {
        const isSkippable = this.widget.quizData.meta.content.multiquestion.skippable;

        this.#prevButtonComponent = new NavigationButtonComponent(false, this.widget.questionLength - 1, isSkippable, this.widget);
        const prevButtonElement = this.#prevButtonComponent.render(this.widget.currentQuestionIndex);

        this.#nextButtonComponent = new NavigationButtonComponent(true, this.widget.questionLength - 1, isSkippable, this.widget);
        const nextButtonElement = this.#nextButtonComponent.render(this.widget.currentQuestionIndex);

        return createElement('div', { children: [prevButtonElement, nextButtonElement], class: ["quiz-nav-buttons"] });
    }
}