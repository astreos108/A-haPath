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
      .role-entry{position:fixed;inset:0;z-index:1000;overflow:auto;background:#f4f8f8;color:#102b3a;font:16px/1.45 -apple-system,BlinkMacSystemFont,sans-serif}
      .role-entry main{box-sizing:border-box;width:min(460px,94%);margin:clamp(18px,9vh,140px) auto;padding:clamp(18px,5vw,36px);background:white;border:1px solid #d6e2e5;border-radius:20px;box-shadow:0 16px 45px #102b3a0d}
      .role-entry header{color:#075e54;font-weight:700;display:flex;align-items:center;gap:9px}
      .role-entry h1{font-size:42px;letter-spacing:-.055em;line-height:1.05;margin:23px 0 12px;text-wrap:balance}
      .role-entry label{display:block;font-size:14px;margin:18px 0 5px}
      .role-entry input,.role-entry button{width:100%;box-sizing:border-box;padding:13px;font:inherit;border:1px solid #999;border-radius:8px;background:white}
      .role-entry button{background:#103848;color:white;cursor:pointer;margin:20px 0 5px}
      .role-entry footer{border-top:1px solid #bbb;margin-top:24px;padding-top:16px;font-size:14px}
      .role-entry a{color:#075e54}
      .role-entry button:hover{background:#095f59}
      .role-entry summary{cursor:pointer;color:#305263;font-size:14px;margin-top:16px}
      .role-entry footer{border-color:#d8e2e3;color:#44616d}
      .role-entry :focus-visible{outline:3px solid #16796e;outline-offset:3px}
      .role-entry .demo{border:none;background:#0a645b;margin-top:10px;font-weight:600}
      .role-entry .intro{color:#45616e}
    `;
    document.head.append(style);
    const entry = document.createElement('div');
    entry.className = 'role-entry';
    entry.innerHTML = `<main><header><svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30"><path d="M4 22Q6 6 24 8M4 22Q18 26 23 19" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="4" cy="22" r="4" fill="#de6d3c"/><circle cx="24" cy="8" r="4" fill="#0a8075"/><circle cx="23" cy="19" r="4" fill="#7954c5"/></svg>A-haPath</header><h1>${professor ? 'Professor studio' : 'Student library'}</h1><p class="intro">${professor?'Review sample learning paths and draft a concept.':'Choose a concept on the floating map or follow a question into the next idea.'}</p><button class="demo" type="button">${professor?'Open professor demo':location.hash==='#xray'?'Explore the beating heart':'Explore the student demo'}</button><details><summary>Use demo credentials</summary><form><label for="demo-user">Username</label><input id="demo-user" autocomplete="username" required><label for="demo-pass">Password</label><input id="demo-pass" type="password" autocomplete="current-password" required><button>Sign in</button><div role="status" aria-live="polite"></div></form><p>Demo username <b>${user[role]}</b> · password <b>${passwords[role]}</b></p></details><footer>Local demo roles are for navigation only.<p><a href="${professor ? '/' : '/classroom.html'}">${professor ? 'Student sign-in' : 'Professor sign-in'} →</a></p></footer></main>`;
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
