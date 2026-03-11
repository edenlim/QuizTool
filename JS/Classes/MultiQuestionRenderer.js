import { QuizRenderer } from "./QuizRenderer.js";
import { QuestionComponent } from "./QuestionComponent.js";
import { createElement, normalizeClass } from "../general_functions.js";

export class MultiQuestionRenderer extends QuizRenderer {
    createQuizElements() {
        const timerComponent = this.createTimerComponent();
        const allBlocks = this.createAllQuizBlocks();
        const submitBtn = this.createSubmitButton();
        const childrenElements = [...allBlocks, submitBtn, timerComponent].filter(Boolean);

        const containerElement = createElement('div', { children: childrenElements, class: ["quiz-multi-container"] });
        this.shadowRoot.appendChild(containerElement);
    }

    createSubmitButton() {
        const submitBtn = createElement('button', { 
            text: "Submit Quiz", 
            class: ["quiz-submit-button"] 
        });

        submitBtn.addEventListener('click', () => {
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

        return submitBtn;
    }

    createAllQuizBlocks() {
        const blocksArray = [];
        for (let questionIndex = 0; questionIndex < this.widget.questionLength; questionIndex++) {
            const questionData = this.widget.quizData.questions[questionIndex].question;
            const questionComp = new QuestionComponent(questionData, this.widget);
            const questionElement = questionComp.render();

            const answerComp = this.widget.getAnswerComponent(questionIndex);
            const answerElements = answerComp.render();
            const answersData = this.widget.quizData.questions[questionIndex].answers;
            
            const answerContainer = createElement('div', {
                children: answerElements,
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