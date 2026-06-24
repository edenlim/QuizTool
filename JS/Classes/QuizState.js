import { AnswersComponent } from "./AnswersComponent.js";

export class QuizState {
    #quizData;
    #questionLength;
    #multiquestion;
    #score;
    #axes;
    #axesScores;
    #currentQuestionIndex;
    #answersCache;
    #totalBooleanQuestions;

    constructor(quizData) {
        this.#quizData = quizData;
        this.#questionLength = quizData.questions.length;
        this.#multiquestion = quizData.meta.content.multiquestion.enabled;
        this.#score = null;
        this.#axes = null;
        this.#axesScores = null;
        this.#currentQuestionIndex = 0;
        this.#answersCache = [];
        this.#totalBooleanQuestions = 0;
        this.trackMeta();

    }

    get currentQuestionIndex() {
        return this.#currentQuestionIndex;
    }

    set currentQuestionIndex(valueTarget) {
        this.#currentQuestionIndex = valueTarget;
    }

    get quizData() {
        return this.#quizData;
    }

    get questionLength() {
        return this.#questionLength;
    }

    get multiquestion() {
        return this.#multiquestion;
    }

    get answersCache() {
        return this.#answersCache;
    }

    get totalBooleanQuestions(){
        return this.#totalBooleanQuestions;
    }

    get axesScores(){

        return this.#axesScores;
    }

    calculateScore(){
        this.#answersCache.forEach(answers => {
            if (!answers) return;
            const selectedValues = answers.selectedValues
            const choices = answers.values;

            selectedValues.forEach(chosenAnswerIndex =>{
                const idx = parseInt(chosenAnswerIndex, 10);
                const choice = choices[idx];
                if (choice && Array.isArray(choice.axes)) {
                    choice.axes.forEach(axisInfo =>{
                        const axisIndex = axisInfo.axis;
                        const axisWeight = axisInfo.weight;
                        this.#axesScores[axisIndex] += axisWeight;
                    })
                }
            })
        })
    }

    trackMeta() {
        const metaData = this.#quizData.meta.data;

        if (metaData.score?.enabled) this.#score = 0;
        if (metaData.weight?.enabled) {
            this.#axes = metaData.weight.axes;
            this.#axesScores = new Array(this.#axes.length).fill(0);
        }

        const weightedCount = this.#quizData.questions.filter(
            q => q.answers.correct_answers === true
        ).length;

        this.#totalBooleanQuestions = this.#quizData.questions.length - weightedCount;
    }

    canProceedTo(targetIndex) {
        if (targetIndex <= this.#currentQuestionIndex) return true;

        const isSkippable = this.#quizData.meta.content.multiquestion.skippable;
        const currentAnswerComp = this.getAnswerComponent(this.#currentQuestionIndex);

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
        if (!this.#answersCache[indexTarget]) {
            const answersData = this.#quizData.questions[indexTarget].answers;
            this.#answersCache[indexTarget] = new AnswersComponent(answersData, indexTarget);
        }
        return this.#answersCache[indexTarget];
    }

    calculateFinalScores() {
        this.#score = 0;
        if (this.#axes) {
            this.#axesScores = new Array(this.#axes.length).fill(0);
        }

        this.#answersCache.forEach(answerComponent => {
            if (!answerComponent) return;

            if (answerComponent.correct_answers === true) {
                const selectedObjectsArray = answerComponent.selectedAnswerObjects;
                selectedObjectsArray.forEach(answerObject => {
                    if (answerObject.axes) {
                        answerObject.axes.forEach(axisData => {
                            this.#axesScores[axisData.axis] += axisData.weight;
                        });
                    }
                });
            } else {
                if (answerComponent.isCorrect()) {
                    this.#score += 1;
                }
            }
        });
    }

    reset() {
        this.#currentQuestionIndex = 0;
        this.#answersCache = [];
        this.trackMeta();
    }
}