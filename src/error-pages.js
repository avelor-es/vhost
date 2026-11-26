const CODES = {
  400: 'Bad request.',
  401: 'Authentication required.',
  403: 'Access denied.',
  404: 'Page not found.',
  405: 'Method not allowed.',
  408: 'Request timeout.',
  429: 'Too many requests.',
  500: 'Internal server error.',
  502: 'Bad gateway.',
  503: 'Service unavailable.',
  504: 'Gateway timeout.',
}

const CATCHALL_MESSAGE = 'This domain is not configured.'

function htmlPage(code, message) {
  const label = code === 'catchall' ? '—' : String(code)
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${label}</title>
  <style>
    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { height: 100%; }
    body {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      font-family: Georgia, 'Times New Roman', serif;
      background: #fff;
      color: #111;
      border-top: 3px solid #111;
    }
    .code {
      font-size: clamp(5rem, 18vw, 9rem);
      font-weight: 400;
      line-height: 1;
      letter-spacing: -0.03em;
    }
    .message {
      margin-top: 1.25rem;
      font-size: 0.875rem;
      color: #aaa;
      letter-spacing: 0.01em;
    }
    footer {
      position: fixed;
      bottom: 1.75rem;
      left: 0; right: 0;
      text-align: center;
      font-size: 0.7rem;
      color: #999;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
  </style>
</head>
<body>
  <span class="code">${label}</span>
  <p class="message">${message}</p>
  <footer>@avelor/vhost</footer>
</body>
</html>
`
}

// 5xx: the backend failed, so the page says so and offers a retry. No branding footer.
function serverErrorPage(code, message) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex">
  <title>${code}</title>
  <style>
    :root {
      --bg: #eceff3; --fg: #18202c; --muted: #5a6476; --line: #c9cfd8; --accent: #c2570c;
      --sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
      color-scheme: light;
    }
    @media (prefers-color-scheme: dark) {
      :root { --bg: #0f131a; --fg: #e4e8ee; --muted: #8a93a4; --line: #262d39; --accent: #f29a3c; color-scheme: dark; }
    }
    /* Background on <html> too, so macOS/iOS overscroll doesn't show a white band */
    html { background: var(--bg); height: 100%; }
    body {
      margin: 0; min-height: 100%; box-sizing: border-box;
      background: var(--bg); color: var(--fg); font: 16px/1.55 var(--sans);
      display: grid; place-items: center;
      padding: 48px max(16px, env(safe-area-inset-right, 0px)) 48px max(16px, env(safe-area-inset-left, 0px));
    }
    main { width: 100%; max-width: 34rem; display: grid; gap: 28px; }
    .host { font: 13px/1 var(--mono); letter-spacing: .04em; color: var(--muted); }
    .host .code { color: var(--accent); font-weight: 600; }
    svg { width: 100%; height: auto; display: block; overflow: visible; }
    .grid { stroke: var(--line); stroke-width: 1; }
    .pulse { fill: none; stroke: var(--accent); stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round;
             stroke-dasharray: 900; animation: trace 3.2s ease-in-out infinite; }
    .dot { fill: var(--accent); animation: blink 1.6s steps(1) infinite; }
    @keyframes trace { 0% { stroke-dashoffset: 900; } 60%, 100% { stroke-dashoffset: 0; } }
    @keyframes blink { 50% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .pulse, .dot { animation: none; } }
    h1 { margin: 0; font-size: clamp(1.6rem, 5vw, 2.1rem); line-height: 1.15; font-weight: 650; letter-spacing: -.015em; text-wrap: balance; }
    p { margin: 0; color: var(--muted); }
    button { font: 600 15px/1 var(--sans); color: var(--bg); background: var(--fg); border: 0; border-radius: 6px;
             padding: 12px 18px; cursor: pointer; justify-self: start; }
    button:hover { background: var(--accent); }
    button:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  </style>
</head>
<body>
  <main>
    <div class="host"><span class="code">${code}</span> · <span id="host">this site</span></div>
    <svg viewBox="0 0 540 80" aria-hidden="true">
      <line class="grid" x1="0" y1="40" x2="540" y2="40"/>
      <polyline class="pulse" points="0,40 82,40 92,14 104,66 114,30 122,40 212,40 222,20 232,58 240,40 540,40"/>
      <circle class="dot" cx="540" cy="40" r="4"/>
    </svg>
    <h1>${message}</h1>
    <p>The problem is on the server, not your connection. It usually clears up in a few minutes.</p>
    <button type="button" onclick="location.reload()">Try again</button>
  </main>
  <script>document.getElementById('host').textContent = location.hostname || 'this site'</script>
</body>
</html>
`
}

function jsonPage(code, message) {
  const c = code === 'catchall' ? 'catchall' : code
  return JSON.stringify({ code: c, message, source: '@avelor/vhost' }, null, 2) + '\n'
}

function textPage(code, message) {
  const label = code === 'catchall' ? 'catchall' : String(code)
  return `${label} ${message}\n\n— Avelor · vhost\n`
}

function xmlPage(code, message) {
  const c   = code === 'catchall' ? 'catchall' : String(code)
  const msg = message
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
  return `<?xml version="1.0" encoding="UTF-8"?>
<error>
  <code>${c}</code>
  <message>${msg}</message>
</error>
<!-- Avelor · vhost -->
`
}

export function generateErrorPages() {
  const pages = []

  for (const [code, message] of Object.entries(CODES)) {
    const n = Number(code)
    const html = n >= 500 ? serverErrorPage : htmlPage
    pages.push({ file: `${code}.html`, content: html(n, message) })
    pages.push({ file: `${code}.json`, content: jsonPage(n, message) })
    pages.push({ file: `${code}.xml`,  content: xmlPage(n, message) })
    pages.push({ file: `${code}.txt`,  content: textPage(n, message) })
  }

  pages.push({ file: 'catchall.html', content: htmlPage('catchall', CATCHALL_MESSAGE) })
  pages.push({ file: 'catchall.json', content: jsonPage('catchall', CATCHALL_MESSAGE) })
  pages.push({ file: 'catchall.xml',  content: xmlPage('catchall', CATCHALL_MESSAGE) })
  pages.push({ file: 'catchall.txt',  content: textPage('catchall', CATCHALL_MESSAGE) })

  return pages
}

export const ERROR_CODES = Object.keys(CODES).map(Number)
