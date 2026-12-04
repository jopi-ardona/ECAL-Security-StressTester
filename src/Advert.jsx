import { useEffect, useRef, useState } from 'react';
import { CHECKS } from './checks.js';

/*
 * Loaded inside an iframe of the client page (the embedding page). It posts messages to the page that holds it, to check how it reacts, (window.parent) and the
 * other frames of that page, which include the widget's own iframe. Each check is followed by a "barrier" message to the
 * same windows: the victim sees it only after it, so a person (or a test) knows the message was delivered.
 */
const GROUPS = [
    ['direct', 'To the client page'],
    ['relay', 'Through the widget app'],
    ['odd', 'Odd messages'],
];

function getTargets(check) {
    if (check.target === 'client') {
        return [window.parent];
    }
    const frames = [];
    for (let i = 0; i < window.parent.frames.length; i += 1) {
        if (window.parent.frames[i] !== window) {
            frames.push(window.parent.frames[i]);
        }
    }
    return frames;
}

let barrierCount = 0;

function sendCheck(check) {
    barrierCount += 1;
    getTargets(check).forEach((target) => {
        check.messages(check.id).forEach((message) => target.postMessage(message, '*'));
        target.postMessage({ barrier: `ad-${barrierCount}` }, '*');
    });
}

export default function Advert({ query }) {
    const repeatRef = useRef(null);
    const timerRef = useRef(null);
    const [sent, setSent] = useState('Nothing sent yet');
    const targetCheckId = query.get('check');

    useEffect(() => () => clearInterval(timerRef.current), []);

    function runCheck(check) {
        sendCheck(check);
        setSent(`Sent ${check.id}`);
        clearInterval(timerRef.current);
        if (repeatRef.current?.checked) {
            timerRef.current = setInterval(() => sendCheck(check), 250);
        }
    }

    return (
        <main>
            <h1>A frame inside the page that embeds the widget</h1>
            <label><input type="checkbox" ref={repeatRef} /> Repeat every 250 ms</label>
            {GROUPS.map(([key, label]) => (
                <section key={key} aria-label={label}>
                    <h2>{label}</h2>
                    <ul>
                        {CHECKS.filter((check) => check.group === key).map((check) => (
                            <li key={check.id}>
                                <button
                                    type="button"
                                    className={check.id === targetCheckId ? 'target' : undefined}
                                    aria-label={check.id === targetCheckId ? `${check.label} (the button for this test)` : undefined}
                                    onClick={() => runCheck(check)}
                                >
                                    {check.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
            <p role="status">{sent}</p>
        </main>
    );
}
