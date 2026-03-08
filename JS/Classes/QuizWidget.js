import { Timer } from "./Timer.js";
import { AnswersComponent } from "./AnswersComponent.js";
import { QuestionComponent } from "./QuestionComponent.js";
import { NavigationButtonComponent } from "./NavigationButtonComponent.js";
import { createElement, normalizeClass, importStyle } from "../general_functions.js";

export class QuizWidget {
    constructor(mountElement, quizData, identifier) {
        this.mountElement = mountElement;
        this.quizData = quizData;
        this.identifier = identifier;
        this.shadowRoot = this.mountElement.attachShadow({ mode: 'open' });
        this.score = null;
        this.axes = null;
        this._currentQuestionIndex = 0;
        this.questionLength = quizData.questions.length;
        this.answers = [];
        this.questionComponent = null;
        this.prevButtonComponent = null;
        this.nextButtonComponent = null;
    }

    get currentQuestionIndex() {
        return this._currentQuestionIndex;
    }

    set currentQuestionIndex(value) {
        if (this._currentQuestionIndex === value) return;
        this._currentQuestionIndex = value;
        
        this.prevButtonComponent.update(value);
        this.nextButtonComponent.update(value);
        
        this.updateQuestionAndAnswersDOM();
    }

    applyStyles() {
        importStyle("./CSS/quiz_default.css", this.shadowRoot);

        const styling = this.quizData.custom_styling;
        if (!styling.enabled || !styling.endpoint) return;

        importStyle(`./Quizzes/${this.identifier}/${styling.endpoint}`, this.shadowRoot);
    }

    createQuestionElement() {
        this.questionComponent = new QuestionComponent(this.quizData.questions[this._currentQuestionIndex].question, this);
        return this.questionComponent.render();
    }

    createAnswerElement() {
        const answersData = this.quizData.questions[this._currentQuestionIndex].answers;
        const answersComponent = new AnswersComponent(answersData, this._currentQuestionIndex);
        this.answers.push(answersComponent);
        const answerElements = answersComponent.render();

        return createElement('div', {
            children: answerElements,
            class: [...normalizeClass(answersData.class), "quiz-answers"]
        });
    }

    createNavigationButtons() {
        const { _currentQuestionIndex, questionLength } = this;
        const skippable = this.quizData.meta.content.multiquestion.skippable;

        this.prevButtonComponent = new NavigationButtonComponent(false, questionLength - 1, skippable, this);
        const prevButton = this.prevButtonComponent.render(_currentQuestionIndex);

        this.nextButtonComponent = new NavigationButtonComponent(true, questionLength - 1, skippable, this);
        const nextButton = this.nextButtonComponent.render(_currentQuestionIndex);

        return createElement('div', { children: [prevButton, nextButton], class: ["quiz-nav-buttons"] });
    }

    createQuizElements() {
        let timerElement = null;

        const questionElement = this.createQuestionElement();
        const answerElement = this.createAnswerElement();
        const navDiv = this.createNavigationButtons();

        if (this.quizData.meta.content.timer.enabled) {
            const timer = new Timer(this.quizData.meta.content.timer);
            timerElement = timer.render();
            timer.run();
        }

        const containerElement = createElement('div', { children: [questionElement, answerElement, navDiv, timerElement], class: null });
        this.shadowRoot.appendChild(containerElement);
    }

    updateQuestionAndAnswersDOM() {
    }

    trackMeta() {
        const { meta } = this.quizData;
        if (meta.data.score.enabled) this.score = 0;
        if (meta.data.weight.enabled) this.axes = meta.weight.axes;
    }

    render() {
        this.shadowRoot.innerHTML = '';
        this.applyStyles();
        this.trackMeta();
        this.createQuizElements();
    }
}