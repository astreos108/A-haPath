// Demo roles live in this tab. They are for navigation, never for protecting private data.
(() => {
  const professor = location.pathname.startsWith('/classroom');
  const role = professor ? 'professor' : 'student';
  const user = { student: 'student', professor: 'professor' };
  const passwords = { student: 'explore', professor: 'studio' };
  const key = 'ahaPath:role:v1';
  if (sessionStorage.getItem(key) === role) return;
  document.documentElement.classList.add('awaiting-role');
  const mount = () => {
    const style = document.createElement('style');
    style.textContent = `
      .awaiting-role body > :not(.role-entry){display:none!important}
      .role-entry{position:fixed;inset:0;z-index:1000;overflow:auto;background:#f5f5f4;color:#3d3d3d;font:17px/1.7 -apple-system,BlinkMacSystemFont,Inter,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
      .role-entry main{box-sizing:border-box;width:min(420px,calc(100% - 48px));max-width:none;margin:0 auto;padding:clamp(72px,24vh,240px) 0 40px}
      .role-entry header{font-size:20px;line-height:1.35;font-weight:600;letter-spacing:-.012em}
      .role-entry h1{font-size:27px;line-height:1.22;font-weight:700;letter-spacing:-.022em;margin:12px 0 26px}
      .role-entry p{margin:0 0 26px}
      .role-entry button{width:100%;border:0;border-radius:24px;padding:13px 20px;background:#1c1c1c;color:#fff;font:500 15px/1.4 inherit;font-family:inherit;cursor:pointer}
      .role-entry button:hover{background:#000}
      .role-entry label{display:block;font-size:14px;margin:14px 0 5px}
      .role-entry input{width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:12px 15px;margin:0 0 4px;background:#fff;box-shadow:0 0 0 1px #0000000f;font:inherit;font-size:15px}
      .role-entry form button{margin:14px 0}
      .role-entry details{margin-top:22px;font-size:14px}
      .role-entry summary{cursor:pointer;color:#6a6a6a}
      .role-entry footer{margin-top:44px;font-size:14px;color:#6a6a6a}
      .role-entry footer p{margin:2px 0}
      .role-entry a{color:#1c1c1c;text-underline-offset:3px}
      .role-entry :focus-visible{outline:2px solid #1c1c1c;outline-offset:2px}
    `;
    document.head.append(style);
    const entry = document.createElement('div');
    entry.className = 'role-entry';
    entry.innerHTML = `<main><header>A-haPath</header><h1>${professor ? 'Professor studio' : 'Student library'}</h1><p class="intro">${professor?'Review sample learning paths and draft a concept.':'Choose a concept on the map, or follow a question into the next idea.'}</p><button class="demo" type="button">${professor?'Open professor demo':location.hash==='#xray'?'Explore the beating heart':'Explore the student demo'}</button><details><summary>Use demo credentials</summary><form><label for="demo-user">Username</label><input id="demo-user" autocomplete="username" required><label for="demo-pass">Password</label><input id="demo-pass" type="password" autocomplete="current-password" required><button>Sign in</button><div role="status" aria-live="polite"></div></form><p>Demo username <b>${user[role]}</b> · password <b>${passwords[role]}</b></p></details><footer>Local demo roles are for navigation only.<p><a href="${professor ? '/' : '/classroom.html'}">${professor ? 'Student sign-in' : 'Professor sign-in'} →</a></p></footer></main>`;
    document.body.append(entry);
    entry.querySelector('.demo').onclick=()=>{
      entry.querySelector('#demo-user').value=user[role];
      entry.querySelector('#demo-pass').value=passwords[role];
      entry.querySelector('form').requestSubmit();
    };
    entry.querySelector('form').onsubmit = event => {
      event.preventDefault();
      if (entry.querySelector('#demo-user').value.trim() !== user[role] || entry.querySelector('#demo-pass').value !== passwords[role]) {
        entry.querySelector('[role=status]').textContent = 'Check the demo username and password below.';
        return;
      }
      sessionStorage.setItem(key, role);
      entry.remove(); style.remove(); document.documentElement.classList.remove('awaiting-role');
      window.dispatchEvent(new Event('aha-signin'));
    };
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true}); else mount();
})();
