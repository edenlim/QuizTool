import { createElement, normalizeClass } from "../general_functions.js";

export class AnswersComponent {
    #values;
    #multiselect;
    #renderType;
    #cssClass;
    #correctAnswers;
    #questionIndex;
    #inputs;
    #cachedElements;

    constructor(data, questionIndex) {
        this.#values = data.values || [];
        this.#multiselect = data.multiselect;
        this.#renderType = data.render_type;
        this.#cssClass = data.class;

        const correct = data.correct_answers;
        if (Array.isArray(correct)) {
            this.#correctAnswers = correct.map(String);
        } else {
            this.#correctAnswers = !!correct;
        }

        this.#questionIndex = questionIndex;
        this.#inputs = [];
        this.#cachedElements = null;
    }

    // Explicitly required by QuizState.js to calculate final scores
    get correct_answers() {
        return this.#correctAnswers;
    }

    get selectedValues() {
        return this.#inputs
            .filter(inputElement => inputElement.checked)
            .map(inputElement => inputElement.value);
    }

    get values(){
        return this.#values;
    }

    // Required by QuizState.js to calculate weighted axes scores
    get selectedAnswerObjects() {
        return this.selectedValues.map(indexString => this.#values[parseInt(indexString, 10)]);
    }

    isAnswered() {
        return this.selectedValues.length > 0;
    }

    isCorrect() {
        if (this.#correctAnswers === true) {
            return this.isAnswered();
        }

        const selected = this.selectedValues;
        if (selected.length !== this.#correctAnswers.length) return false;

        return selected.every(selectedValue => this.#correctAnswers.includes(selectedValue));
    }

    disable() {
        this.#inputs.forEach(inputElement => inputElement.disabled = true);
    }

    render() {
        if (this.#cachedElements) return this.#cachedElements;

        this.#inputs = [];
        this.#cachedElements = this.#values.map((answerObject, answerIndex) => {
            const inputElement = createElement('input', {});
            inputElement.type = this.#renderType;
            inputElement.name = `question-${this.#questionIndex}`;
            inputElement.value = answerIndex.toString();
            inputElement.id = `q${this.#questionIndex}-a${answerIndex}`;

            this.#inputs.push(inputElement);

            const labelElement = createElement('label', {
                children: [
                    inputElement,
                    document.createTextNode(answerObject.value)
                ],
            });

            labelElement.classList.add(...normalizeClass(this.#cssClass), "quiz-answer");

            return labelElement;
        });

        return this.#cachedElements;
    }
}