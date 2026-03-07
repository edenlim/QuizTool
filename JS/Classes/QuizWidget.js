export class QuizWidget {
    constructor(mountElement, quizData, identifier) {
        this.mountElement = mountElement;
        this.quizData = quizData;
        this.identifier = identifier;
        this.shadowRoot = this.mountElement.attachShadow({ mode: 'open' });
    }

    applyStyles(){
        const styling = this.quizData.custom_styling;
        if(!styling.enabled || !styling.endpoint ) return;

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = `./Quizzes/${this.identifier}/${styling.endpoint}`;
        this.shadowRoot.appendChild(link);
    }

    createElements(){
        const containerElement = document.createElement('div');
        const questionElement = document.createElement('p');
        
        questionElement.textContent = "Ni hao";
        containerElement.appendChild(questionElement);
        this.shadowRoot.appendChild(containerElement);
    }

    render() {
        this.shadowRoot.innerHTML = '';

        this.applyStyles();
        this.createElements(); 
        
        console.log(this.quizData);
        
        
    }
}