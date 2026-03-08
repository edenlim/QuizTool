import { createElement, normalizeClass } from "../general_functions.js";

export class ResultsComponent {
    // Added 'widget' to the constructor
    constructor(quizData, userAnswers, widget) {
        this.quizData = quizData;
        this.userAnswers = userAnswers;
        this.widget = widget; 
        this.scoreEnabled = quizData.meta.data.score.enabled;
        this.weightEnabled = quizData.meta.data.weight.enabled;
    }

    calculateScore() {
        let correctCount = 0;
        this.userAnswers.forEach(answerComponent => {
            if (answerComponent && answerComponent.isCorrect()) {
                correctCount++;
            }
        });
        return correctCount;
    }

    renderButtons() {
        const retryData = this.quizData.results.retry;
        const linkData = this.quizData.results.link;
        
        let retryButton = null;
        let linkButton = null;

        // 1. Retry Button Logic
        if (retryData && retryData.enabled) {
            const buttonText = retryData.value ? retryData.value : "Retry";
            retryButton = createElement('button', { text: buttonText });
            
            retryButton.addEventListener('click', () => {
                // Triggers a reset function on the parent widget
                this.widget.resetQuiz(); 
            });
        }

        // 2. Link Button Logic
        if (linkData && linkData.enabled) {
            // Strict check: BOTH value and url must exist and not be empty strings
            const hasCustomData = linkData.value && linkData.url;
            
            const buttonText = hasCustomData ? linkData.value : "Return Home";
            const targetUrl = hasCustomData ? linkData.url : "./";

            linkButton = createElement('button', { text: buttonText });
            
            linkButton.addEventListener('click', () => {
                window.location.href = targetUrl;
            });
        }

        return createElement('div', { 
            children: [retryButton, linkButton].filter(Boolean), // filter(Boolean) removes nulls
            class: ["quiz-results-buttons"] 
        });
    }

    render() {
        const score = this.calculateScore();
        const total = this.quizData.questions.length;
        const classes = this.quizData.results.heading.class;
        
        const heading = createElement('h2', { text: "Quiz Complete" });
        const scoreText = createElement('p', { text: `You scored ${score} out of ${total}.` });
        const buttonsContainer = this.renderButtons();
        
        return createElement('div', {
            children: [heading, scoreText, buttonsContainer],
            class: [...normalizeClass(classes), "quiz-results-container"]
        });
    }
}