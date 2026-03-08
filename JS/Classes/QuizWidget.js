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
        this.answersCache = [];
        this.answersContainer = null;
    }

    get currentQuestionIndex() {
        return this._currentQuestionIndex;
    }

    set currentQuestionIndex(value) {
        if (this._currentQuestionIndex === value) return;

        if (value > this._currentQuestionIndex) {
            const isSkippable = this.quizData.meta.content.multiquestion.skippable;
            const currentAnswerComp = this.getAnswerComponent(this._currentQuestionIndex);

            if (!isSkippable) {
                if (!currentAnswerComp.isCorrect()) {
                    console.warn("You must answer correctly to proceed!");
                    return; 
                } else {
                    currentAnswerComp.disable(); 
                }
            }
        }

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

    getAnswerComponent(index) {
        if (!this.answersCache[index]) {
            const answersData = this.quizData.questions[index].answers;
            this.answersCache[index] = new AnswersComponent(answersData, index);
        }
        return this.answersCache[index];
    }

    createQuestionElement() {
        this.questionComponent = new QuestionComponent(this.quizData.questions[this._currentQuestionIndex].question, this);
        return this.questionComponent.render();
    }

    createAnswerElement() {
        this.answersContainer = createElement('div', { class: ["quiz-answers-container"] });
        
        this.populateAnswersContainer(this._currentQuestionIndex);
        
        return this.answersContainer;
    }

    populateAnswersContainer(index) {
        this.answersContainer.innerHTML = ''; // Clear out the previous question's DOM nodes
        
        const currentAnswerComp = this.getAnswerComponent(index);
        const answerElements = currentAnswerComp.render(); // Gets the cached DOM nodes
        
        // Append the nodes for the current question
        answerElements.forEach(el => this.answersContainer.appendChild(el));

        // Update the wrapper class just in case questions have different custom classes
        const answersData = this.quizData.questions[index].answers;
        this.answersContainer.className = ''; 
        this.answersContainer.classList.add(...normalizeClass(answersData.class), "quiz-answers");
    }

    updateQuestionAndAnswersDOM() {
        const questionData = this.quizData.questions[this._currentQuestionIndex].question;
        this.questionComponent.update(questionData.value);
        
        // Tell the container to swap the answer elements
        this.populateAnswersContainer(this._currentQuestionIndex);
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