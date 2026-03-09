import { QuizRenderer } from "./QuizRenderer.js";
import { QuestionComponent } from "./QuestionComponent.js";
import { NavigationButtonComponent } from "./NavigationButtonComponent.js";
import { createElement, normalizeClass } from "../general_functions.js";

export class SingleQuestionRenderer extends QuizRenderer {
    createQuizElements() {
        const timerElement = this.createTimerElement();
        const questionElement = this.createQuestionElement();
        const answerElement = this.createAnswerElement();
        const mainElement = createElement('div', { children: [questionElement, answerElement] });
        const navDiv = this.createNavigationButtons();

        const containerElement = createElement('div', { children: [mainElement, navDiv, timerElement], class: null });
        this.shadowRoot.appendChild(containerElement);
    }

    updateQuestionAndAnswersDOM() {
        const questionData = this.widget.quizData.questions[this.widget.currentQuestionIndex].question;
        this.widget.questionComponent.update(questionData.value);
        this.populateAnswersContainer(this.widget.currentQuestionIndex);
    }

    createQuestionElement() {
        this.widget.questionComponent = new QuestionComponent(this.widget.quizData.questions[this.widget.currentQuestionIndex].question, this.widget);
        return this.widget.questionComponent.render();
    }

    createAnswerElement() {
        this.widget.answersContainer = createElement('div', { class: ["quiz-answers-container"] });
        this.populateAnswersContainer(this.widget.currentQuestionIndex);
        return this.widget.answersContainer;
    }

    populateAnswersContainer(indexTarget) {
        this.widget.answersContainer.innerHTML = '';
        const currentAnswerComp = this.widget.getAnswerComponent(indexTarget);
        const answerElements = currentAnswerComp.render();
        answerElements.forEach(element => this.widget.answersContainer.appendChild(element));
        const answersData = this.widget.quizData.questions[indexTarget].answers;
        this.widget.answersContainer.className = ''; 
        this.widget.answersContainer.classList.add(...normalizeClass(answersData.class), "quiz-answers");
    }

    createNavigationButtons() {
        const skippable = this.widget.quizData.meta.content.multiquestion.skippable;
        this.widget.prevButtonComponent = new NavigationButtonComponent(false, this.widget.questionLength - 1, skippable, this.widget);
        const prevButton = this.widget.prevButtonComponent.render(this.widget.currentQuestionIndex);

        this.widget.nextButtonComponent = new NavigationButtonComponent(true, this.widget.questionLength - 1, skippable, this.widget);
        const nextButton = this.widget.nextButtonComponent.render(this.widget.currentQuestionIndex);

        return createElement('div', { children: [prevButton, nextButton], class: ["quiz-nav-buttons"] });
    }
}
