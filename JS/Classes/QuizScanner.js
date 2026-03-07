import { QuizWidget } from "./QuizWidget.js";

export class QuizScanner {
    constructor() {
        this.activeWidgets = [];
    }

    async scanForWidgets() {
        const widgetContainers = document.querySelectorAll('.quiz-widget');
        
        for (const containerElement of widgetContainers) {
            const identifier = containerElement.dataset.quizId;
            const networkResponse = await fetch(`./Quizzes/${identifier}/data.json`);
            const parsedData = await networkResponse.json();
            
            const newWidget = new QuizWidget(containerElement, parsedData, identifier);
            newWidget.render();
            this.activeWidgets.push(newWidget);
        }
    }
}