import { useEffect, useState } from 'react';

function describe(value) {
    try {
        return JSON.stringify(value).slice(0, 160);
    } catch {
        return String(value);
    }
}

/* every message the page receives, with the origin the browser attached to it */
export function useMessages() {
    const [messages, setMessages] = useState([]);
    useEffect(() => {
        const listen = (event) => setMessages((current) => [`${event.origin || '(opaque)'}  ${describe(event.data)}`, ...current].slice(0, 50));
        window.addEventListener('message', listen);
        return () => window.removeEventListener('message', listen);
    }, []);
    return messages;
}
