// Page shell for the student reader. One floating toolbar serves both the map and an open concept.
const icon = (paths: string) =>
  `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const icons = {
  sidebar: icon('<rect x="2.5" y="3.5" width="13" height="11" rx="2.5"/><path d="M7 3.5v11M4.4 6h.9M4.4 8.2h.9"/>'),
  map: icon('<circle cx="4.5" cy="9" r="2"/><circle cx="13.5" cy="4.5" r="2"/><circle cx="13.5" cy="13.5" r="2"/><path d="m6.3 8.1 5.4-2.7M6.3 9.9l5.4 2.7"/>'),
  read: icon('<path d="m4 3.5 10.5 4.2-4.6 1.7-1.8 4.8z"/>'),
  ask: icon('<path d="M9 2.8a6.2 6.2 0 1 1-2.9 11.7l-3.2.7.8-3A6.2 6.2 0 0 1 9 2.8Z"/><path d="M6.6 7.8h4.8M6.6 10.2h3"/>'),
  document: icon('<rect x="3.5" y="2.5" width="11" height="13" rx="2.5"/><path d="M6.3 6h5.4M6.3 9h5.4M6.3 12h3"/>'),
  collapse: icon('<path d="M10.5 3v4.5H15M7.5 15v-4.5H3"/>'),
  more: icon('<path d="M4.2 9h.01M9 9h.01M13.8 9h.01" stroke-width="2"/>'),
  search: icon('<circle cx="8" cy="8" r="4.8"/><path d="m11.6 11.6 3.4 3.4"/>'),
  close: icon('<path d="m5 5 8 8M13 5l-8 8"/>'),
  send: icon('<path d="M9 14.5v-11M4.5 8 9 3.5 13.5 8"/>'),
};

export function render(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>A-haPath · Follow your curiosity</title>
<link rel="stylesheet" href="/styles.css">
<link rel="stylesheet" href="/heart.css">
<link rel="stylesheet" href="/vendor/katex/katex.min.css">
<script src="/role.js"></script>
<script type="module" src="/client.js"></script>
</head>
<body>
<a class="skip" href="#reader">Skip to concept</a>

<header class="toolbar" aria-label="Workspace">
  <div class="toolbar-side">
    <div class="pill">
      <button id="library-toggle" aria-label="Library" title="Library" aria-expanded="false" aria-controls="library">${icons.sidebar}</button>
      <button id="map-toggle" aria-label="Concept map" title="Concept map" aria-pressed="false">${icons.map}</button>
    </div>
    <div class="pill mode-switch" role="group" aria-label="Reading mode">
      <button id="read-mode" aria-label="Read" title="Read" aria-pressed="true">${icons.read}</button>
      <button id="ask-concept" aria-label="Ask about this concept" title="Ask about this concept" aria-pressed="false">${icons.ask}</button>
    </div>
  </div>
  <div class="toolbar-center">
    <div class="pill doc-title">${icons.document}<span id="doc-title">A-haPath</span></div>
    <div class="pill book-switch" id="books" role="group" aria-label="Subject"></div>
  </div>
  <div class="toolbar-side toolbar-end">
    <div class="pill">
      <button id="reader-close" aria-label="Close concept" title="Close concept">${icons.collapse}</button>
      <button id="more-toggle" aria-label="More" title="More" aria-expanded="false" aria-controls="more-menu">${icons.more}</button>
    </div>
    <div class="pill">
      <button id="search-toggle" aria-label="Search concepts" title="Search concepts" aria-expanded="false" aria-controls="search-panel">${icons.search}</button>
    </div>
  </div>
</header>

<div id="more-menu" class="sheet menu" hidden>
  <button id="go-back">Back on my path</button>
  <button id="reset-map">Reset map</button>
  <button id="motion-toggle" aria-pressed="false">Pause motion</button>
  <hr>
  <a href="/lab.html">Loop lab</a>
  <a href="/classroom.html">Professor studio</a>
</div>

<section id="search-panel" class="sheet search-panel" hidden aria-label="Search concepts">
  <label class="sr-only" for="search-input">Search concepts</label>
  <input id="search-input" type="search" placeholder="Search concepts" autocomplete="off">
  <div id="search-results"></div>
</section>

<div id="graph-stage">
  <canvas id="graph-canvas" aria-label="Interactive prerequisite concept map. Use the concept list for keyboard navigation."></canvas>
  <div id="node-labels"></div>
</div>

<nav class="sheet library" id="library" aria-label="Library and concepts">
  <div class="panel-heading"><strong>A-haPath</strong><button id="library-close" class="icon-button" aria-label="Close library">${icons.close}</button></div>
  <a class="heart-entry" href="/?book=cv-mechanics&amp;concept=beat#xray" hidden>Explore the 3D heart</a>
  <details open><summary>Your path</summary><div id="path-list"></div></details>
  <details open><summary>All concepts</summary><div id="concept-list"></div></details>
  <details><summary>Saved notes <span id="note-count">0</span></summary><div id="saved-notes"></div></details>
  <details id="sources"><summary>Sources</summary><div id="resources"></div></details>
  <details><summary>Toolbox</summary><div id="objectives"></div></details>
  <details><summary>Connection questions</summary><div id="map-edge-list"></div></details>
  <div class="library-bottom"><span id="journey-count">Your path begins here</span><small>Exploration is not mastery.</small></div>
</nav>

<main class="reader" id="reader" tabindex="-1">
  <div id="subject-label"></div>
  <div id="concept-content"><h1>Preparing your learning space…</h1></div>
  <footer class="reader-bottom">Draft · educator review pending</footer>
</main>
<div class="reader-fade" aria-hidden="true"></div>

<section id="chat-overlay" class="sheet chat-overlay" hidden aria-label="Ask about this concept">
  <div class="panel-heading"><div><strong>Ask</strong><small id="chat-context-label">About this concept</small></div><button id="close-chat" class="icon-button" aria-label="Close chat">${icons.close}</button></div>
  <blockquote id="chat-quote" hidden></blockquote>
  <div id="chat-messages" role="log" aria-live="polite"><p class="chat-welcome">What would you like to understand?</p></div>
  <div id="chat-suggestions"></div>
  <p id="chat-status" role="status"></p>
</section>

<div class="selection-tools" id="selection-tools" hidden role="toolbar" aria-label="Selected passage actions">
  <button id="selection-note">Add note</button>
  <button id="selection-resources">Sources</button>
  <button id="selection-ask">Ask</button>
</div>

<section id="note-floater" class="sheet note-floater" hidden aria-label="Note on selected passage">
  <div class="panel-heading"><strong>Note</strong><button id="close-note" class="icon-button" aria-label="Close note">${icons.close}</button></div>
  <blockquote id="note-quote"></blockquote>
  <label class="sr-only" for="note-input">Note</label>
  <textarea id="note-input" rows="4" placeholder="Make the connection in your own words…"></textarea>
  <div class="note-actions">
    <button id="save-note" class="primary">Save note</button>
    <button id="note-ai">Ask AI</button>
    <button id="note-professor">Ask professor</button>
  </div>
  <div id="professor-compose" hidden>
    <label for="professor-question">Question for your professor</label>
    <textarea id="professor-question" maxlength="2000" rows="3"></textarea>
    <small>Your question and selected passage appear in Professor studio on this browser.</small>
    <button id="send-professor-question">Send question</button>
  </div>
  <span id="note-status" role="status"></span>
</section>

<form id="ask-bar" class="ask-bar">
  <label class="sr-only" for="map-question">Ask a question about this subject</label>
  <input id="map-question" maxlength="2000" placeholder="Ask a question…" required autocomplete="off">
  <button id="send-chat" aria-label="Send question" type="submit">${icons.send}</button>
  <div id="map-suggestions" class="sheet" hidden></div>
</form>
<div id="graph-tooltip" class="sheet graph-tooltip" hidden></div>
<div class="app-status" id="app-status" role="status"></div>
</body>
</html>`;
}
