// === File: QuizState.js (Model) ===
import { AnswersComponent } from "./AnswersComponent.js";

export class QuizState {
    constructor(quizData) {
        this.quizData = quizData;
        this.questionLength = quizData.questions.length;
        this.multiquestion = quizData.meta.content.multiquestion.enabled;
        this.score = null;
        this.axes = null;
        this.axesScores = null;
        this._currentQuestionIndex = 0;
        this.answersCache = [];
        this.trackMeta();
    }

    trackMeta() {
        const metaData = this.quizData.meta.data;
        if (metaData.score && metaData.score.enabled) {
            this.score = 0;
        }
        if (metaData.weight && metaData.weight.enabled) {
            this.axes = metaData.weight.axes;
            this.axesScores = new Array(this.axes.length).fill(0);
        }
    }

    get currentQuestionIndex() {
        return this._currentQuestionIndex;
    }

    set currentQuestionIndex(valueTarget) {
        this._currentQuestionIndex = valueTarget;
    }

    canProceedTo(targetIndex) {
        if (targetIndex <= this._currentQuestionIndex) return true;

        const isSkippable = this.quizData.meta.content.multiquestion.skippable;
        const currentAnswerComp = this.getAnswerComponent(this._currentQuestionIndex);

        if (!isSkippable) {
            if (!currentAnswerComp.isCorrect()) {
                console.warn("You must answer correctly to proceed!");
                return false;
            }
            currentAnswerComp.disable();
        }
        return true;
    }

    getAnswerComponent(indexTarget) {
        if (!this.answersCache[indexTarget]) {
            const answersData = this.quizData.questions[indexTarget].answers;
            this.answersCache[indexTarget] = new AnswersComponent(answersData, indexTarget);
        }
        return this.answersCache[indexTarget];
    }

    calculateFinalScores() {
        this.score = 0;
        if (this.axes) {
            this.axesScores = new Array(this.axes.length).fill(0);
        }

        this.answersCache.forEach(answerComponent => {
            if (!answerComponent) return;

            if (answerComponent.correct_answers === true) {
                const selectedObjectsArray = answerComponent.selectedAnswerObjects;
                selectedObjectsArray.forEach(answerObject => {
                    if (answerObject.axes) {
                        answerObject.axes.forEach(axisData => {
                            this.axesScores[axisData.axis] += axisData.weight;
                        });
                    }
                });
            } else {
                if (answerComponent.isCorrect()) {
                    this.score += 1;
                }
            }
        });
    }

    reset() {
        this._currentQuestionIndex = 0;
        this.answersCache = [];
        this.trackMeta();
    }
}