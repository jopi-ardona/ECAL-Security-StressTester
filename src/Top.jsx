import { useEffect, useRef } from 'react';
import { useMessages } from './useMessages.js';

/*
 * A page that frames the client page (the iframe-in-iframe case), on this repo's own origin: always a different site than
 * the widget host (an ecal.com or ecalworld.com page, or the widget's own host). This plays the "untrusted framing page"
 * side of Fix #8 (tests 25/26): with the connector loaded (?xconnect=1) or announcing itself as the connector (?announce=1),
 * it must not get the calendar link. The "a page of the widget's own site" side (tests 27/28) needs a page actually hosted
 * on the widget's domain, which a generic third-party host cannot stand in for.
 */
export default function Top({ env, config, query }) {
    const envConfig = config.envs[env];
    const innerRef = useRef(null);
    const messages = useMessages();
    const xconnect = query.get('xconnect') === '1';
    const announce = query.get('announce') === '1';
    const inner = `${config.sites.client}/#/${env}/page`;

    useEffect(() => {
        if (!xconnect) return;
        const script = document.createElement('script');
        script.src = `${envConfig.host.replace(/\/$/, '')}/js/syncdisplay-xconnect.js`;
        document.body.appendChild(script);
    }, [xconnect, envConfig]);

    useEffect(() => {
        if (!announce) return undefined;
        const READY = { action: 'SyncDisplayXConnectReady' };
        const onMessage = (event) => {
            if (event.data?.action === 'SyncDisplayXConnectHello') {
                event.source.postMessage(READY, '*');
            }
        };
        window.addEventListener('message', onMessage);
        const frame = innerRef.current;
        const onLoad = () => frame.contentWindow.postMessage(READY, '*');
        frame?.addEventListener('load', onLoad);
        return () => {
            window.removeEventListener('message', onMessage);
            frame?.removeEventListener('load', onLoad);
        };
    }, [announce]);

    return (
        <main>
            <h1>A page that frames the page that embeds the widget</h1>
            <p className="note">
                This page is on a different site than the widget host ({envConfig.host}), so the widget must not hand it the calendar link
                {announce ? ', even though this page claims to be the connector.' : '.'}
            </p>
            <iframe ref={innerRef} title="client page" width="100%" height="640" src={inner} />
            <section aria-labelledby="received">
                <h2 id="received">Messages this page received</h2>
                <ul className="messages">{messages.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </section>
        </main>
    );
}
