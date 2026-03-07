import { Timer } from "./Timer.js";
import {
    createElement,
    normalizeClass,
    importStyle
} from "../general_functions.js";


export class QuizWidget {
    constructor(mountElement, quizData, identifier) {
        this.mountElement = mountElement;
        this.quizData = quizData;
        this.identifier = identifier;
        this.shadowRoot = this.mountElement.attachShadow({ mode: 'open' });
        this.score = null;
        this.axes = null;
        this.currentQuestion = 0;
    }

    applyStyles(){
        // Default Style
        importStyle("./CSS/quiz_default.css", this.shadowRoot);

        const styling = this.quizData.custom_styling;
        if(!styling.enabled || !styling.endpoint ) return;

        // Custom Style
        importStyle(`./Quizzes/${this.identifier}/${styling.endpoint}`, this.shadowRoot);
    }

    createQuestionElement(){
        const currentQuestion = this.quizData.questions[this.currentQuestion];
        const question = createElement('p', {text: currentQuestion.text.value});
        return createElement('div', {children: [question], class: [...normalizeClass(currentQuestion.text.class), "quiz-question"]})
    }

    createQuizElements(){
        let timerElement = null;

        const questionElement = this.createQuestionElement();


        if(this.quizData.meta.content.timer.enabled){
            const timer = new Timer(this.quizData.meta.content.timer);
            timerElement = timer.render();
            timer.run();
        }

        const containerElement = createElement('div', {children: [questionElement, timerElement], class: null});
        this.shadowRoot.appendChild(containerElement);
    }

    trackMeta(){
        const {meta} = this.quizData;
        if(meta.data.score.enabled) this.score = 0;
        if(meta.data.weight.enabled) this.axes = meta.weight.axes;

    }

    render() {
        this.shadowRoot.innerHTML = '';

        this.applyStyles();
        this.trackMeta();
        this.createQuizElements(); 
        
        console.log(this.quizData);
        
        
    }
}