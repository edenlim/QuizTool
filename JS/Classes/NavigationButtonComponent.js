import { createElement, normalizeClass } from "../general_functions.js";

export class NavigationButtonComponent {
    constructor(direction, finalQuestionIndex, skippable, widget) {
        this.direction = direction;
        this.finalQuestionIndex = finalQuestionIndex;
        this.widget = widget;
        this.skippable = skippable;
        this.button = null;
    }

    update(currentIndex) {
        if (!this.button) return;

        if (this.direction) {
            this.button.textContent = currentIndex === this.finalQuestionIndex ? "Submit" : "Next";
        } else {
            if(this.button.textContent === "") this.button.textContent = "Previous";
            this.button.disabled = currentIndex === 0;
        }
    }

    navigate() {
        let newIndex;
        if (this.direction) {
            newIndex = Math.min(this.widget.currentQuestionIndex + 1, this.finalQuestionIndex);
        } else {
            newIndex = Math.max(this.widget.currentQuestionIndex - 1, 0);
        }
        
        this.widget.currentQuestionIndex = newIndex;
    }

    render(currentIndex) {
        this.button = createElement('button', {});
        this.update(currentIndex);
        
        this.button.addEventListener('click', () => {
            this.navigate();
        });
        
        return this.button;
    }
}