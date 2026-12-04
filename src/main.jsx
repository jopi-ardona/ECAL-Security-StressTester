import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { loadConfig } from './config.js';
import { useRoute } from './route.js';
import Advert from './Advert.jsx';
import Landed from './Landed.jsx';
import Opener from './Opener.jsx';
import Top from './Top.jsx';
import './styles.css';

function App() {
    const [config, setConfig] = useState(null);
    const route = useRoute();

    useEffect(() => {
        loadConfig().then(setConfig);
    }, []);

    if (!config) {
        return <p>Loading…</p>;
    }
    // #/landed: the page a redirect ends up on
    if (route.env === 'landed') {
        return <Landed />;
    }
    if (!route.env || !config.envs[route.env]) {
        return (
            <main>
                <h1>Widget security tester: second site</h1>
                <p>The pages of this repo are opened from the client's test index, one per environment: <code>#/&lt;environment&gt;/ad</code>, <code>/opener</code>, <code>/top</code>.</p>
                <p>Client repo: <a href={config.sites.client}>{config.sites.client}</a></p>
            </main>
        );
    }
    const key = `${route.env}/${route.page}`;
    const props = { key, env: route.env, config, query: route.query };
    if (route.page === 'ad') return <Advert {...props} />;
    if (route.page === 'opener') return <Opener {...props} />;
    if (route.page === 'top') return <Top {...props} />;
    return <p>Unknown page "{route.page}".</p>;
}

createRoot(document.getElementById('root')).render(<App />);
