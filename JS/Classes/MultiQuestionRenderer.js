import { QuizRenderer } from "./QuizRenderer.js";
import { QuestionComponent } from "./QuestionComponent.js";
import { createElement, normalizeClass } from "../general_functions.js";

export class MultiQuestionRenderer extends QuizRenderer {
    #submitBtn;
    #questionBlocks;

    constructor(widget) {
        super(widget);
        this.#submitBtn = null;
        this.#questionBlocks = [];
    }

    createQuizElements() {
        const timerElement = this.createTimerElement();
        this.#questionBlocks = this.createAllQuizBlocks();
        this.#submitBtn = this.createSubmitButton();

        // const test = createElement('div', {text: "IF THIS HAS A RED BACKGROUND, THEN THE WIDGET HAS FAILED IN ITS CSS ISOLATION", class: ["test"]})
        // const childrenElements = [test, ...this.#questionBlocks, this.#submitBtn, timerElement].filter(Boolean);

        const childrenElements = [...this.#questionBlocks, this.#submitBtn, timerElement].filter(Boolean);

        const containerElement = createElement('div', { children: childrenElements, class: ["quiz-multi-container", "quiz-container"] });
        this.shadowRoot.appendChild(containerElement);
    }

    createSubmitButton() {
        const submitBtnElement = createElement('button', {
            text: "Submit Quiz",
            class: ["quiz-submit-button"]
        });

        submitBtnElement.addEventListener('click', () => {
            const isSkippable = this.widget.quizData.meta.content.multiquestion.skippable;
            if (!isSkippable) {
                const allAnswered = this.widget.answersCache.every(comp => comp && comp.isAnswered());
                if (!allAnswered) {
                    console.warn("Please answer all required questions before submitting.");
                    return;
                }
            }
            this.widget.showResults();
        });

        return submitBtnElement;
    }

    createAllQuizBlocks() {
        const blocksArray = [];
        for (let questionIndex = 0; questionIndex < this.widget.questionLength; questionIndex++) {
            const questionData = this.widget.quizData.questions[questionIndex].question;
            const questionComp = new QuestionComponent(questionData, this.widget);
            const questionElement = questionComp.render();

            const answerComp = this.widget.getAnswerComponent(questionIndex);
            const answerElementsArray = answerComp.render();
            const answersData = this.widget.quizData.questions[questionIndex].answers;

            const answerContainer = createElement('div', {
                children: answerElementsArray,
                class: [...normalizeClass(answersData.class), "quiz-answers"]
            });

            const blockContainer = createElement('div', {
                children: [questionElement, answerContainer],
                class: ["quiz-question-block"]
            });

            blocksArray.push(blockContainer);
        }
        return blocksArray;
    }
}