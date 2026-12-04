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
      .role-entry{position:fixed;inset:0;z-index:1000;overflow:auto;background:#f8f7f3;color:#202020;font:16px/1.45 -apple-system,BlinkMacSystemFont,sans-serif}
      .role-entry main{max-width:420px;margin:clamp(30px,12vh,180px) auto;padding:32px}
      .role-entry header{padding-bottom:20px;border-bottom:2px solid #222;font-weight:700}
      .role-entry h1{font-size:42px;letter-spacing:-.055em;line-height:1.05;margin:40px 0 20px}
      .role-entry label{display:block;font-size:14px;margin:18px 0 5px}
      .role-entry input,.role-entry button{width:100%;box-sizing:border-box;padding:13px;font:inherit;border:1px solid #999;border-radius:8px;background:white}
      .role-entry button{background:#242223;color:white;cursor:pointer;margin:20px 0 5px}
      .role-entry footer{border-top:1px solid #bbb;margin-top:24px;padding-top:16px;font-size:14px}
      .role-entry a{color:inherit}
    `;
    document.head.append(style);
    const entry = document.createElement('div');
    entry.className = 'role-entry';
    entry.innerHTML = `<main><header>A-haPath</header><h1>${professor ? 'Professor studio' : 'Student library'}</h1><form><label for="demo-user">Username</label><input id="demo-user" autocomplete="username" required><label for="demo-pass">Password</label><input id="demo-pass" type="password" autocomplete="current-password" required><button>Sign in</button><div role="status" aria-live="polite"></div></form><footer>Demo username <b>${user[role]}</b> · password <b>${passwords[role]}</b><p><a href="${professor ? '/' : '/classroom.html'}">${professor ? 'Student sign-in' : 'Professor sign-in'} →</a></p></footer></main>`;
    document.body.append(entry);
    entry.querySelector('input').focus();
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
