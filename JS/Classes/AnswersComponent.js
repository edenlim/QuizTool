import { createElement, normalizeClass } from "../general_functions.js";

export class AnswersComponent {
    constructor(data, questionIndex) {
        this.values = data.values || [];
        this.multiselect = data.multiselect;
        this.render_type = data.render_type;
        this.class = data.class;
        
        const correct = data.correct_answers;
        if (Array.isArray(correct)) {
            this.correct_answers = correct.map(String);
        } else {
            this.correct_answers = !!correct; 
        }
        
        this.questionIndex = questionIndex;        
        this.inputs = [];
        this.cachedElements = null; 
    }

    get selectedValues() {
        return this.inputs
            .filter(inputElement => inputElement.checked)
            .map(inputElement => inputElement.value);
    }

    get selectedAnswerObjects() {
        return this.selectedValues.map(indexString => this.values[parseInt(indexString, 10)]);
    }

    isAnswered() {
        return this.selectedValues.length > 0;
    }

    isCorrect() {
        if (this.correct_answers === true) {
            return this.isAnswered();
        }

        const selected = this.selectedValues;
        if (selected.length !== this.correct_answers.length) return false;
        
        return selected.every(selectedValue => this.correct_answers.includes(selectedValue));
    }

    disable() {
        this.inputs.forEach(inputElement => inputElement.disabled = true);
    }

    render() {
        if (this.cachedElements) return this.cachedElements;

        this.inputs = [];
        console.log(this.values)
        this.cachedElements = this.values.map((answerObject, answerIndex) => {
            const inputElement = createElement('input', {});
            inputElement.type = this.render_type;
            inputElement.name = `question-${this.questionIndex}`;
            inputElement.value = answerIndex.toString();
            inputElement.id = `q${this.questionIndex}-a${answerIndex}`;

            this.inputs.push(inputElement);

            const labelElement = createElement('label', {
                children: [
                    inputElement,
                    document.createTextNode(answerObject.value)
                ],
            });

            labelElement.classList.add(...normalizeClass(this.class), "quiz-answer");

            return labelElement;
        });

        return this.cachedElements;
    }    
}
