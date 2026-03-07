import { Timer } from "./Timer.js";
import { AnswersComponent } from "./AnswersComponent.js";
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
        this.currentQuestionIndex = 0;
        this.answers = [];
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
        const currentQuestionIndex = this.quizData.questions[this.currentQuestionIndex];
        const question = createElement('p', {text: currentQuestionIndex.question.value});
        return createElement('div', {children: [question], class: [...normalizeClass(currentQuestionIndex.question.class), "quiz-question"]})
    }

    createAnswerElement(){
        const answersData = this.quizData.questions[this.currentQuestionIndex].answers;
        const answersComponent = new AnswersComponent(answersData, this.currentQuestionIndex);
        this.answers.push(answersComponent)
        const answerElements = answersComponent.render();

        return createElement('div', {
            children: answerElements,
            class: [...normalizeClass(answersData.class), "quiz-answers"]
        })
    }

    createQuizElements(){
        let timerElement = null;

        const questionElement = this.createQuestionElement();
        const answerElement = this.createAnswerElement();

        const button = createElement('button', {text:'Check selected answer'});
        button.addEventListener('click', ()=>{
            console.log(this.answers[this.currentQuestionIndex].selectedValues);
        });

        if(this.quizData.meta.content.timer.enabled){
            const timer = new Timer(this.quizData.meta.content.timer);
            timerElement = timer.render();
            timer.run();
        }

        const containerElement = createElement('div', {children: [questionElement, answerElement, button, timerElement], class: null});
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