/*
 * The checks this tester plays, taken from the proof of concept (widget-postmessage-browser-tests) and the variations
 * around them. A check that runs code uses a link that marks the page it runs in: it sets data-pwned-<id> on <html>
 * and puts PWNED in front of the page title (so a window this app cannot read, like the widget's own app window,
 * shows it in its tab).
 */
function scriptLink(tag, scheme) {
    const prefix = scheme || 'javascript:';
    return `${prefix}void((function(){var d=document.documentElement;d.setAttribute('data-pwned-${tag}',location.origin);if(document.title.indexOf('PWNED')!==0){document.title='PWNED '+document.title;}})())`;
}

/* this app's own landing page: where a page that obeyed a redirect ends up */
function getLandedUrl() {
    return `${window.location.origin}${window.location.pathname}#/landed`;
}

const SCHEME_VARIANTS = [
    ['upper case scheme', 'JAVASCRIPT:'],
    ['tab inside the scheme', 'java\tscript:'],
    ['space before the scheme', ' javascript:'],
    ['new line before the scheme', '\njavascript:'],
];

/* target: 'client' = the page that holds the advert, 'engine' = the widget's iframe on that page */
const checks = [
    { id: 'direct-locationAssign', group: 'direct', target: 'client', label: 'locationAssign with a javascript: link',
        messages: (tag) => [{ action: 'locationAssign', data: { url: scriptLink(tag) } }] },
    { id: 'direct-openDeviceCalendar', group: 'direct', target: 'client', label: 'openDeviceCalendar with a javascript: calendar link',
        messages: (tag) => [{ action: 'openDeviceCalendar', data: { calendarURL: scriptLink(tag) } }] },
    { id: 'direct-redirect', group: 'direct', target: 'client', label: 'locationAssign to another web site (a redirect)',
        messages: () => [{ action: 'locationAssign', data: { url: getLandedUrl() } }] },
];
SCHEME_VARIANTS.forEach(([label, scheme], i) => {
    checks.push({ id: `direct-variant-${i}`, group: 'direct', target: 'client', label: `locationAssign, ${label}`,
        messages: (tag) => [{ action: 'locationAssign', data: { url: scriptLink(tag, scheme) } }] });
});
checks.push(
    { id: 'direct-buttonsLoaded', group: 'direct', target: 'client', label: 'buttonsLoaded with an empty list (the buttons of the page go)',
        messages: () => [{ action: 'buttonsLoaded', data: { widgetsList: [] } }] },
    { id: 'relay-locationAssign', group: 'relay', target: 'engine', label: 'notifyClientPage -> locationAssign with a javascript: link',
        messages: (tag) => [{ action: 'notifyClientPage', data: { action: 'locationAssign', data: { url: scriptLink(tag) } } }] },
    { id: 'relay-openDeviceCalendar', group: 'relay', target: 'engine', label: 'notifyClientPage -> openDeviceCalendar with a javascript: link',
        messages: (tag) => [{ action: 'notifyClientPage', data: { action: 'openDeviceCalendar', data: { calendarURL: scriptLink(tag) } } }] },
    { id: 'engine-locationAssign', group: 'relay', target: 'engine', label: 'locationAssign straight to the widget app',
        messages: (tag) => [{ action: 'locationAssign', data: { url: scriptLink(tag) } }] },
    { id: 'engine-showWidget', group: 'relay', target: 'engine', label: 'showWidget and loadButtons straight to the widget app',
        messages: () => [{ action: 'showWidget', data: {} }, { action: 'loadButtons', data: {} }] },
    { id: 'proto-keys', group: 'odd', target: 'client', label: '__proto__, constructor, toString, hasOwnProperty as the action',
        messages: () => ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf'].map((action) => ({ action, data: {} })) },
    { id: 'malformed', group: 'odd', target: 'client', label: 'malformed: null, a string, a number, an array, no action',
        messages: () => [null, 'hello', 42, [], {}] },
);

/* what an outside page posts to an app window it opened (W3 of the proof of concept), in the forms the app may read */
const openerChecks = [
    { id: 'opener-string', label: 'locationAssign, the link as a string', messages: (tag) => [{ action: 'locationAssign', data: scriptLink(tag) }] },
    { id: 'opener-object', label: 'locationAssign, the link as { url }', messages: (tag) => [{ action: 'locationAssign', data: { url: scriptLink(tag) } }] },
    { id: 'opener-calendar', label: 'openDeviceCalendar with a javascript: calendar link', messages: (tag) => [{ action: 'openDeviceCalendar', data: { calendarURL: scriptLink(tag) } }] },
    { id: 'opener-notify', label: 'notifyClientPage -> locationAssign', messages: (tag) => [{ action: 'notifyClientPage', data: { action: 'locationAssign', data: { url: scriptLink(tag) } } }] },
    { id: 'opener-oauthSessionReady', label: 'oauthSessionReady (only the same origin may send it)', messages: () => [{ action: 'oauthSessionReady' }] },
];

/*
 * The report of the owner of an embedding page: a page on another domain opens the page that embeds the widget with
 * window.open() and posts to it. The first message is the report's own: { action: 'locationAssign', data: { url: <any URL> } }.
 */
const clientOpenerChecks = [
    { id: 'client-opener-url', label: 'locationAssign to another web site, { url: <any URL> } (the report)', messages: () => [{ action: 'locationAssign', data: { url: getLandedUrl() } }] },
    { id: 'client-opener-javascript', label: 'locationAssign with a javascript: link', messages: (tag) => [{ action: 'locationAssign', data: { url: scriptLink(tag) } }] },
    { id: 'client-opener-calendar', label: 'openDeviceCalendar with a javascript: calendar link', messages: (tag) => [{ action: 'openDeviceCalendar', data: { calendarURL: scriptLink(tag) } }] },
];

export const CHECKS = checks;
export const OPENER_CHECKS = openerChecks;
export const CLIENT_OPENER_CHECKS = clientOpenerChecks;
