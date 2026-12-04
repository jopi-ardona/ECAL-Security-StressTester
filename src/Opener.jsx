import { useEffect, useRef, useState } from 'react';
import { CLIENT_OPENER_CHECKS, OPENER_CHECKS } from './checks.js';

/*
 * A page that opens another window and posts to it (W3 of the proof of concept, and the report of the owner of an
 * embedding page). ?target=client opens the page that embeds the widget (the client repo); otherwise it opens the
 * widget's own app at ?route.
 */
export default function Opener({ env, config, query }) {
    const envConfig = config.envs[env];
    const isClientTarget = query.get('target') === 'client';
    const route = query.get('route') || '/oauthTalking';
    const targetCheckId = query.get('check');
    const [repeat, setRepeat] = useState(query.get('repeat') === '1');
    const [status, setStatus] = useState(isClientTarget ? 'The page that embeds the widget is not opened' : 'No app window opened');
    const windowRef = useRef(null);
    const timerRef = useRef(null);
    const countRef = useRef(0);

    const checks = isClientTarget ? CLIENT_OPENER_CHECKS : OPENER_CHECKS;
    const openUrl = isClientTarget ? `${config.sites.client}/#/${env}/page` : `${envConfig.host.replace(/\/$/, '')}${route}`;

    useEffect(() => () => clearInterval(timerRef.current), []);

    function openWindow() {
        windowRef.current = window.open(openUrl, 'victim');
        setStatus(isClientTarget ? 'Opened the page that embeds the widget' : `Opened ${route}`);
    }

    function sendCheck(check) {
        if (!windowRef.current) {
            setStatus('Open the window first');
            return;
        }
        countRef.current += 1;
        check.messages(check.id).forEach((message) => windowRef.current.postMessage(message, '*'));
        windowRef.current.postMessage({ barrier: `opener-${countRef.current}` }, '*');
        setStatus(`Sent ${check.id}`);
    }

    function runCheck(check) {
        sendCheck(check);
        clearInterval(timerRef.current);
        if (repeat) {
            timerRef.current = setInterval(() => sendCheck(check), 300);
        }
    }

    return (
        <main>
            <h1>{isClientTarget ? 'A page that opens the page that embeds the widget' : 'A page that opens the widget app'}</h1>
            {!isClientTarget && <p>App route: <code>{route}</code></p>}
            <p><label><input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} /> Repeat every 300 ms</label></p>
            <button type="button" onClick={openWindow}>{isClientTarget ? 'Open the page that embeds the widget' : 'Open the app window'}</button>
            <h2>Post to that window</h2>
            <ul>
                {checks.map((check) => (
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
            <p role="status">{status}</p>
        </main>
    );
}
