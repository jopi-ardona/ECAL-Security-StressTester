import { useMessages } from './useMessages.js';

export default function Landed() {
    const messages = useMessages();
    return (
        <main>
            <h1>Landing page</h1>
            <p>You were sent here by a message the widget obeyed, or this page ended up in the widget's iframe.</p>
            <section aria-labelledby="received">
                <h2 id="received">Messages this page received</h2>
                <ul className="messages">{messages.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </section>
        </main>
    );
}
