import { QuizWidget } from "./QuizWidget.js";

export class QuizScanner {
    #identifier;

    constructor() {
        this.activeWidgets = [];
        this.#identifier = null;
    }

    validateJSON(data) {
        if (!data) throw new Error("No data provided");

        data.custom_styling = data.custom_styling || {};
        data.custom_styling.enabled = data.custom_styling.enabled ?? false;
        data.custom_styling.endpoint = data.custom_styling.endpoint || null;

        if (data.custom_styling.enabled && typeof data.custom_styling.endpoint !== 'string') {
            throw new Error("Custom styling enabled but endpoint is not a valid string");
        }

        if (!data.meta) throw new Error("Meta object is missing");
        data.meta.name = data.meta.name || this.#identifier;

        data.meta.content = data.meta.content || {};

        data.meta.content.timer = data.meta.content.timer || {};
        data.meta.content.timer.enabled = data.meta.content.timer.enabled ?? false;
        data.meta.content.timer.class = data.meta.content.timer.class || null;

        data.meta.content.pagination = data.meta.content.pagination || {};
        data.meta.content.pagination.enabled = data.meta.content.pagination.enabled ?? false;
        data.meta.content.pagination.type = data.meta.content.pagination.type || "nummerated";
        data.meta.content.pagination.class = data.meta.content.pagination.class || null;

        if (data.meta.content.pagination.enabled && typeof data.meta.content.pagination.type !== 'string') {
            throw new Error("Pagination enabled but type is not a string");
        }

        data.meta.content.multiquestion = data.meta.content.multiquestion || {};
        data.meta.content.multiquestion.enabled = data.meta.content.multiquestion.enabled ?? false;
        data.meta.content.multiquestion.skippable = data.meta.content.multiquestion.skippable ?? true;
        data.meta.content.multiquestion.backtrackable = data.meta.content.multiquestion.backtrackable ?? true;

        if (!data.meta.data) throw new Error("Meta data object is missing");

        data.meta.data.score = data.meta.data.score || { enabled: false };
        data.meta.data.weight = data.meta.data.weight || { enabled: false };

        if (!data.meta.data.score.enabled && !data.meta.data.weight.enabled) {
            throw new Error("At least one of score or weight must be enabled");
        }

        if (data.meta.data.weight.enabled) {
            if (!Array.isArray(data.meta.data.weight.axes) || data.meta.data.weight.axes.length === 0) {
                throw new Error("Weight is enabled but axes array is empty or invalid");
            }
            for (const currentAxis of data.meta.data.weight.axes) {
                if (typeof currentAxis.value !== 'string' || typeof currentAxis.content !== 'string' ||
                    typeof currentAxis.url !== 'string' || typeof currentAxis.button_value !== 'string') {
                    throw new Error("Invalid axis object in meta data");
                }
            }
        }

        if (!Array.isArray(data.questions) || data.questions.length === 0) {
            throw new Error("Questions array is missing or empty");
        }

        for (const currentQuestion of data.questions) {
            if (!currentQuestion.question || typeof currentQuestion.question.value !== 'string') {
                throw new Error("Invalid or missing question value");
            }

            currentQuestion.question.hint = currentQuestion.question.hint || null;
            currentQuestion.question.class = currentQuestion.question.class || null;

            currentQuestion.meta = currentQuestion.meta || { type: "boolean" };
            if (currentQuestion.meta.type !== "boolean" && currentQuestion.meta.type !== "weighted") {
                throw new Error("Question meta type must be boolean or weighted");
            }

            if (!currentQuestion.answers || !Array.isArray(currentQuestion.answers.values) || currentQuestion.answers.values.length < 2) {
                throw new Error("Question must have at least 2 valid answers");
            }

            currentQuestion.answers.multiselect = currentQuestion.answers.multiselect ?? false;
            currentQuestion.answers.render_type = currentQuestion.answers.render_type || "radio";
            currentQuestion.answers.class = currentQuestion.answers.class || null;

            if (typeof currentQuestion.answers.correct_answers === 'undefined') {
                throw new Error("correct_answers must be specified");
            }

            for (const currentAnswer of currentQuestion.answers.values) {
                if (typeof currentAnswer.value !== 'string') {
                    throw new Error("Answer value must be a string");
                }

                if (currentQuestion.meta.type === "weighted") {
                    if (!Array.isArray(currentAnswer.axes) || currentAnswer.axes.length === 0) {
                        throw new Error("Weighted question answer must have valid axes array");
                    }
                    for (const answerAxis of currentAnswer.axes) {
                        if (typeof answerAxis.axis !== 'number' || typeof answerAxis.weight !== 'number') {
                            throw new Error("Answer axis must have numeric axis and weight");
                        }
                    }
                } else {
                    currentAnswer.axes = currentAnswer.axes || null;
                }
            }
        }

        data.results = data.results || {};

        data.results.heading = data.results.heading || {};
        data.results.heading.value = data.results.heading.value || null;
        data.results.heading.class = data.results.heading.class || null;

        data.results.retry = data.results.retry || {};
        data.results.retry.value = data.results.retry.value || "Retry";
        data.results.retry.enabled = data.results.retry.enabled ?? true;
        data.results.retry.class = data.results.retry.class || null;

        data.results.link = data.results.link || {};
        data.results.link.enabled = data.results.link.enabled ?? false;
        data.results.link.value = data.results.link.value || null;
        data.results.link.url = data.results.link.url || null;
        data.results.link.class = data.results.link.class || null;

        if (data.results.link.enabled && (typeof data.results.link.value !== 'string' || typeof data.results.link.url !== 'string')) {
            throw new Error("Result link enabled but value or url is not a valid string");
        }

        data.results.weighted_redirect = data.results.weighted_redirect || {};
        data.results.weighted_redirect.enabled = data.results.weighted_redirect.enabled ?? false;

        return data;
    }

    async scanForMount() {
        const widgetContainers = document.querySelectorAll('.quiz-widget');

        for (const containerElement of widgetContainers) {
            const identifier = containerElement.dataset.quizId;

            if (!identifier) {
                throw new Error("Missing required data attribute: data-quiz-id");
            }

            this.#identifier = identifier;

            try {
                const networkResponse = await fetch(`./Quizzes/${this.#identifier}/data.json`);
                if (!networkResponse.ok) throw new Error("Failed to fetch JSON");

                const parsedData = await networkResponse.json();
                const sanitizedData = this.validateJSON(parsedData);

                const newWidget = new QuizWidget(containerElement, sanitizedData, this.#identifier);
                newWidget.render();
                this.activeWidgets.push(newWidget);
                console.log(`Initialization succeeded for quiz ${this.#identifier}.`)
            } catch (error) {
                console.error(`Initialization failed for quiz ${this.#identifier}:`, error.message);
            }
        }
    }
}