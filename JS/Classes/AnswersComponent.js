import { createElement, normalizeClass } from "../general_functions.js";

export class AnswersComponent {
    constructor(data, questionIndex) {
        this.value = data.value || [];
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
            .filter(input => input.checked)
            .map(input => input.value);
    }

    isAnswered() {
        return this.selectedValues.length > 0;
    }

    isCorrect() {
        const selected = this.selectedValues;
        if (selected.length !== this.correct_answers.length) return false;
        
        return selected.every(val => this.correct_answers.includes(val));
    }

    disable() {
        this.inputs.forEach(input => input.disabled = true);
    }

    render() {
        if (this.cachedElements) return this.cachedElements;

        this.inputs = [];

        this.cachedElements = this.value.map((answer, index) => {
            const input = createElement('input', {});
            input.type = this.render_type;
            input.name = `question-${this.questionIndex}`;
            input.value = answer;
            input.id = `q${this.questionIndex}-a${index}`;

            this.inputs.push(input);

            const label = createElement('label', {
                children: [
                    input,
                    document.createTextNode(answer)
                ],
            });

            label.classList.add(...normalizeClass(this.class), "quiz-answer");

            return label;
        });

        return this.cachedElements;
    }    
}