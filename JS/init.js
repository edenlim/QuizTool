import { QuizScanner } from "./Classes/QuizScanner.js";
window.QuizApp = {
    init: () => {
        const scannerInstance = new QuizScanner();
        scannerInstance.scanForWidgets();
    }
};

document.addEventListener('DOMContentLoaded', window.QuizApp.init);