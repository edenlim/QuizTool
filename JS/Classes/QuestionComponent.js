import {
    createElement,
    normalizeClass
} from "../general_functions.js";

export class QuestionComponent {
    #value;
    #hint;
    #cssClass;
    #widget;
    #pElement;
    #container;

    constructor(data, widget) {
        this.#value = data.value;
        this.#hint = data.hint;
        this.#cssClass = data.class;
        this.#widget = widget;
        this.#pElement = null;
        this.#container = null;
    }

    update(text) {
        if (this.#pElement) {
            this.#pElement.textContent = text;
        }
    }

    render() {
        this.#pElement = createElement('p', { text: this.#value });
        this.#container = createElement('div', {
            children: [this.#pElement],
            class: [...normalizeClass(this.#cssClass), "quiz-question"]
        });
        return this.#container;
    }
}