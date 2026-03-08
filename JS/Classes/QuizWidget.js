import { Timer } from "./Timer.js";
import { AnswersComponent } from "./AnswersComponent.js";
import { QuestionComponent } from "./QuestionComponent.js";
import { NavigationButtonComponent } from "./NavigationButtonComponent.js";
import { ResultsComponent } from "./ResultsComponent.js";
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
        this.multiquestion = quizData.meta.content.multiquestion.enabled;
    }
    // ----- GETTERS AND SETTERS -----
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

    // ----- UTILITIES FUNCTIONS -----

    applyStyles() {
        importStyle("./CSS/quiz_default.css", this.shadowRoot);

        const styling = this.quizData.custom_styling;
        if (!styling.enabled || !styling.endpoint) return;

        importStyle(`./Quizzes/${this.identifier}/${styling.endpoint}`, this.shadowRoot);
    }

    trackMeta() {
        const { meta } = this.quizData;
        console.log(meta)
        if (meta.data.score.enabled) this.score = 0;
        if (meta.data.weight.enabled) this.axes = meta.data.weight.axes;
    }



    createQuizElements() {
        let timerElement = null;

        if (this.quizData.meta.content.timer.enabled) {
            const timer = new Timer(this.quizData.meta.content.timer);
            timerElement = timer.render();
            timer.run();
        }
    

        if (this.multiquestion) {
            const allBlocks = this.createAllQuizBlocks();
            const submitBtn = this.createSubmitButton();

            const children = [...allBlocks, submitBtn, timerElement].filter(Boolean);

            const containerElement = createElement('div', { children: children, class: ["quiz-multi-container"] });
            this.shadowRoot.appendChild(containerElement);
            
        } else {
            const questionElement = this.createQuestionElement();
            const answerElement = this.createAnswerElement();
            const mainElement = createElement('div', {children:[questionElement, answerElement]})
            const navDiv = this.createNavigationButtons();

            const containerElement = createElement('div', { children: [mainElement, navDiv, timerElement], class: null });
            this.shadowRoot.appendChild(containerElement);
        }   
    }

    createSubmitButton() {
        const submitBtn = createElement('button', { 
            text: "Submit Quiz", 
            class: ["quiz-submit-button"] 
        });

        submitBtn.addEventListener('click', () => {
            const isSkippable = this.quizData.meta.content.multiquestion.skippable;

            if (!isSkippable) {
                const allAnswered = this.answersCache.every(comp => comp && comp.isAnswered());
                
                if (!allAnswered) {
                    console.warn("Please answer all required questions before submitting.");
                    return; 
                }
            }

            this.showResults();
        });

        return submitBtn;
    }

    updateQuestionAndAnswersDOM() {
        const questionData = this.quizData.questions[this._currentQuestionIndex].question;
        this.questionComponent.update(questionData.value);
        this.populateAnswersContainer(this._currentQuestionIndex);
    }

    resetQuiz() {
        this._currentQuestionIndex = 0;
        this.answersCache = [];
        this.render();
    }

    showResults() {
        this.shadowRoot.innerHTML = '';
        this.applyStyles();
        const results = new ResultsComponent(this.quizData, this.answersCache, this);
        this.shadowRoot.appendChild(results.render());
    }

    // ----- QUESTION -----
    createQuestionElement() {
        this.questionComponent = new QuestionComponent(this.quizData.questions[this._currentQuestionIndex].question, this);
        return this.questionComponent.render();
    }

    createAllQuizBlocks() {
        const blocks = [];

        for (let i = 0; i < this.questionLength; i++) {
            const questionData = this.quizData.questions[i].question;
            const qComp = new QuestionComponent(questionData, this);
            const qElement = qComp.render();

            const aComp = this.getAnswerComponent(i);
            const aElements = aComp.render();
            const answersData = this.quizData.questions[i].answers;
            
            const aContainer = createElement('div', {
                children: aElements,
                class: [...normalizeClass(answersData.class), "quiz-answers"]
            });

            const blockContainer = createElement('div', {
                children: [qElement, aContainer],
                class: ["quiz-question-block"]
            });

            blocks.push(blockContainer);
        }

        return blocks;
    }

    // ----- ANSWERS -----

    createAnswerElement() {
        this.answersContainer = createElement('div', { class: ["quiz-answers-container"] });
        this.populateAnswersContainer(this._currentQuestionIndex);
        return this.answersContainer;
    }

    createAllAnswerElements(){
    }

    populateAnswersContainer(index) {
        this.answersContainer.innerHTML = '';
        const currentAnswerComp = this.getAnswerComponent(index);
        const answerElements = currentAnswerComp.render();
        answerElements.forEach(el => this.answersContainer.appendChild(el));
        const answersData = this.quizData.questions[index].answers;
        this.answersContainer.className = ''; 
        this.answersContainer.classList.add(...normalizeClass(answersData.class), "quiz-answers");
    }

    getAnswerComponent(index) {
        if (!this.answersCache[index]) {
            const answersData = this.quizData.questions[index].answers;
            this.answersCache[index] = new AnswersComponent(answersData, index);
        }
        return this.answersCache[index];
    }

    // ----- NAVIGATION -----
    createNavigationButtons() {
        const { _currentQuestionIndex, questionLength } = this;
        const skippable = this.quizData.meta.content.multiquestion.skippable;

        this.prevButtonComponent = new NavigationButtonComponent(false, questionLength - 1, skippable, this);
        const prevButton = this.prevButtonComponent.render(_currentQuestionIndex);

        this.nextButtonComponent = new NavigationButtonComponent(true, questionLength - 1, skippable, this);
        const nextButton = this.nextButtonComponent.render(_currentQuestionIndex);

        return createElement('div', { children: [prevButton, nextButton], class: ["quiz-nav-buttons"] });
    }

    // ----- INIT -----
    render() {
        this.shadowRoot.innerHTML = '';
        this.applyStyles();
        this.trackMeta();
        this.createQuizElements();
    }
}