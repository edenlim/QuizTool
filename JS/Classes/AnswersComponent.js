import {
    createElement,
    normalizeClass
} from "../general_functions.js";

export class AnswersComponent{
    constructor(data, questionIndex){
        this.value = data.value;
        this.multiselect = data.multiselect;
        this.render_type = data.render_type;
        this.class = data.class;
        this.correct_answers = data.correct_answers;
        this.questionIndex = questionIndex
        this.inputs = [];
    }

    get selectedValues(){
        return this.inputs
            .filter(input => input.checked)
            .map(input => input.value);
    }

    render(){
        this.inputs = [];

        return this.value.map((answer, index) => {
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
    }    
}