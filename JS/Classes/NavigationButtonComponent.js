import { createElement } from "../general_functions.js";

export class NavigationButtonComponent {
    #direction;
    #finalQuestionIndex;
    #skippable;
    #widget;
    #button;
    #submittable;

    constructor(direction, finalQuestionIndex, skippable, widget) {
        this.#direction = direction;
        this.#finalQuestionIndex = finalQuestionIndex;
        this.#skippable = skippable;
        this.#widget = widget;
        this.#button = null;
        this.#submittable = false;
    }

    submit() {
        this.#widget.showResults();
    }

    update(currentIndex) {
        if (!this.#button) return;

        if (this.#direction) {
            this.#button.textContent = currentIndex === this.#finalQuestionIndex ? "Submit" : "Next";
            this.#submittable = currentIndex === this.#finalQuestionIndex;
        } else {
            if(this.#button.textContent === "") this.#button.textContent = "Previous";
            this.#button.disabled = currentIndex === 0;
        }
    }

    navigate() {
        let newIndexTarget;
        if (this.#direction) {
            if(this.#submittable){
                this.submit();
                return;
            }
            newIndexTarget = Math.min(this.#widget.currentQuestionIndex + 1, this.#finalQuestionIndex);
        } else {
            newIndexTarget = Math.max(this.#widget.currentQuestionIndex - 1, 0);
        }
        this.#widget.currentQuestionIndex = newIndexTarget;
    }

    render(currentIndex) {
        this.#button = createElement('button', {class: "quiz-submit-button"});
        this.update(currentIndex);

        this.#button.addEventListener('click', () => {
            this.navigate();
        });

        return this.#button;
    }
}