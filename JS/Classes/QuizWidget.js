// === File: QuizWidget.js ===
import { QuizState } from "./QuizState.js";
import { SingleQuestionRenderer } from "./SingleQuestionRenderer.js";
import { MultiQuestionRenderer } from "./MultiQuestionRenderer.js";

export class QuizWidget {
    constructor(mountElement, quizData, identifier) {
        this.mountElement = mountElement;
        this.identifier = identifier;
        this.shadowRoot = this.mountElement.attachShadow({ mode: 'open' });
        
        this.state = new QuizState(quizData);
        
        this.prevButtonComponent = null;
        this.nextButtonComponent = null;
        this.questionComponent = null;
        this.answersContainer = null;

        if (this.state.multiquestion) {
            this.renderer = new MultiQuestionRenderer(this);
        } else {
            this.renderer = new SingleQuestionRenderer(this);
        }
    }

    get currentQuestionIndex() {
        return this.state.currentQuestionIndex;
    }

    set currentQuestionIndex(targetIndex) {
        if (this.state.currentQuestionIndex === targetIndex) return;

        if (this.state.canProceedTo(targetIndex)) {
            this.state.currentQuestionIndex = targetIndex;
            
            if (!this.state.multiquestion) {
                this.prevButtonComponent.update(targetIndex);
                this.nextButtonComponent.update(targetIndex);
                this.renderer.updateQuestionAndAnswersDOM();
            }
        }
    }

    get quizData() {
        return this.state.quizData;
    }

    get answersCache() {
        return this.state.answersCache;
    }

    get questionLength() {
        return this.state.questionLength;
    }

    get multiquestion() {
        return this.state.multiquestion;
    }

    getAnswerComponent(indexTarget) {
        return this.state.getAnswerComponent(indexTarget);
    }

    resetQuiz() {
        this.state.reset();
        this.render();
    }

    showResults() {
        this.renderer.showResults();
    }

    render() {
        this.shadowRoot.innerHTML = '';
        this.renderer.applyStyles();
        this.renderer.createQuizElements();
    }
}