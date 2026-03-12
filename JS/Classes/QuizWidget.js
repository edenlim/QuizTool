import { QuizState } from "./QuizState.js";
import { SingleQuestionRenderer } from "./SingleQuestionRenderer.js";
import { MultiQuestionRenderer } from "./MultiQuestionRenderer.js";

export class QuizWidget {
    #mountElement;
    #identifier;
    #shadowRoot;
    #state;
    #renderer;

    constructor(mountElement, quizData, identifier) {
        this.#mountElement = mountElement;
        this.#identifier = identifier;
        this.#shadowRoot = this.#mountElement.attachShadow({ mode: 'open' });

        this.#state = new QuizState(quizData);

        if (this.#state.multiquestion) {
            this.#renderer = new MultiQuestionRenderer(this);
        } else {
            this.#renderer = new SingleQuestionRenderer(this);
        }
    }

    // ADDED GETTER: Allows Renderer to access the shadow root safely
    get shadowRoot() {
        return this.#shadowRoot;
    }

    get identifier() {
        return this.#identifier;
    }

    get currentQuestionIndex() {
        return this.#state.currentQuestionIndex;
    }

    set currentQuestionIndex(targetIndex) {
        if (!Number.isInteger(targetIndex) || targetIndex < 0) return;

        if (this.#state.currentQuestionIndex === targetIndex) return;

        if (this.#state.canProceedTo(targetIndex)) {
            this.#state.currentQuestionIndex = targetIndex;

            this.#renderer.updateView?.(targetIndex);
        }
    }

    get quizData() {
        return this.#state.quizData;
    }

    get answersCache() {
        return this.#state.answersCache;
    }

    get questionLength() {
        return this.#state.questionLength;
    }

    get multiquestion() {
        return this.#state.multiquestion;
    }

    getAnswerComponent(indexTarget) {
        return this.#state.getAnswerComponent(indexTarget);
    }

    getTotalBooleanQuestions(){
        return this.#state.totalBooleanQuestions;
    }

    getAxesScore(){
        return this.#state.axesScores;
    }

    calculateWeightScore(){
        this.#state.calculateScore();
    }

    resetQuiz() {
        this.#state.reset();
        this.render();
    }

    showResults() {
        this.#renderer.showResults();
    }

    render() {
        this.#shadowRoot.innerHTML = '';
        this.#renderer.applyStyles();
        this.#renderer.createQuizElements();
    }
}