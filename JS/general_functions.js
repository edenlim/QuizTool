

export function createElement(tag, options = {}) {
    const element = document.createElement(tag);

    if (options.text) {
        element.textContent = options.text;
    }

    if (options.class) {
        if (Array.isArray(options.class)) {
            element.classList.add(...options.class);
        } else {
            element.classList.add(options.class);
        }
    }

    if (options.children) {
        options.children.forEach(child => element.appendChild(child));
    }

    return element;
}

export function normalizeClass(cls) {
    if (!cls) return [];
    return Array.isArray(cls) ? cls : [cls];
}

export function importStyle(url, element){
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    element.appendChild(link);
}