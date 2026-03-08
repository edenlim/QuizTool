import {
    createElement,
    normalizeClass
} from "../general_functions.js";

export class QuestionComponent{
    constructor(data, widget){
        this.value = data.value;
        this.hint = data.hint;
        this.class = data.class;
        this.widget = widget;
        this.pElement = null;
        this.element = null;
    }

    update(text){
        this.pElement.textContent = text;
    }

    render(){
        this.pElement = createElement('p', {text: this.value});
        this.container =  createElement('div', {children: [this.pElement], class: [...normalizeClass(this.class), "quiz-question"]})
        return this.container;
    }
}