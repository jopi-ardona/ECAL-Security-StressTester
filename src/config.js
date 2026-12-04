/*
 * What the pages need to know, read at run time (so it can be changed after a deploy, with no rebuild):
 *   sites.json       the addresses of the two repos: where the client is, and where this one is
 *   sites.local.json optional, never committed: the localhost addresses of the two dev servers, for local use
 *   envs.json        the widget host of each environment. No API key here: this app never needs one.
 */
async function readJson(name) {
    try {
        const response = await fetch(new URL(name, document.baseURI), { cache: 'no-store' });
        return response.ok ? await response.json() : null;
    } catch {
        return null;
    }
}

const trimSlash = (address) => address.replace(/\/+$/, '');

export async function loadConfig() {
    const sites = { ...(await readJson('sites.json')), ...((await readJson('sites.local.json')) || {}) };
    const envs = await readJson('envs.json');
    return { sites: { client: trimSlash(sites.client), second: trimSlash(sites.second) }, envs };
}
