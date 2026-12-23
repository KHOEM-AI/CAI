// Registers the app shell worker (needs https or localhost). Silent if unsupported.
(() => { try { if ("serviceWorker" in navigator && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) navigator.serviceWorker.register("/sw.js").catch(() => {}); } catch (e) {} })();
