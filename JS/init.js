import { QuizScanner } from "./Classes/QuizScanner.js";
window.QuizApp = {
    init: () => {
        const scanner = new QuizScanner();
        scanner.scanForWidgets();
    }
};

document.addEventListener('DOMContentLoaded', window.QuizApp.init);