(() => {
  const main = 'https://modelcost-ai.com';
  const request = { redirect: 'error', referrerPolicy: 'strict-origin', cache: 'no-store' };

  function account(body) {
    return fetch(main + '/api/year-identity', {
      ...request, method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
  }

  function init(container, { me, boardKey, messages: m, lang, refresh }) {
    if (location.origin !== 'https://year.modelcost-ai.com') return;
    const dialog = container.closest('dialog');
    const note = document.createElement('p');
    note.className = 'fine';
    note.setAttribute('role', 'status');
    const actions = document.createElement('div');
    actions.className = 'actions';
    container.replaceChildren(note, actions);

    function key() {
      try { return localStorage.getItem(boardKey); } catch { return null; }
    }
    const credential = me && key();
    function board(method) {
      if (!credential || credential !== key()) throw new Error();
      return fetch('/api/identity?year=2026', {
        ...request, method, credentials: 'omit', mode: 'same-origin',
        headers: {
          Authorization: 'Bearer ' + credential,
          ...(method === 'DELETE' ? { 'X-Year-Login': me.github } : {}),
        },
      });
    }

    function button(label, run) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'textbtn';
      btn.textContent = label;
      const active = () => btn.isConnected && (!dialog || dialog.open);
      btn.onclick = async () => {
        if (btn.disabled || !active()) return;
        btn.disabled = true;
        try {
          await run(active);
        } catch {
          if (active()) start(m.retry);
        }
      };
      actions.append(btn);
    }

    function show(text, render) {
      note.textContent = text;
      actions.replaceChildren();
      render();
      button(m.cancel, () => start());
      actions.firstElementChild.focus();
    }

    function start(error = '') {
      note.textContent = error || (me?.github ? '@' + me.github : m.identity);
      actions.replaceChildren();
      if (me?.github && credential && credential === key() && !error) {
        button(m.hide, () => show('@' + me.github, () => {
          button(m.hide + ' @' + me.github, (active) => save(board('DELETE'), active));
        }));
      } else {
        button(me && !me.github && credential ? m.github : m.hide, check);
      }
    }

    async function check(active) {
      const response = await account({ action: 'status' });
      if (!active()) return;
      if (response.status === 401) {
        return show(m.different, () => {
          const login = document.createElement('a');
          login.className = 'textbtn';
          login.href = main + '/?lang=' + encodeURIComponent(lang) + '#workspace';
          login.target = '_blank';
          login.rel = 'noopener noreferrer';
          login.textContent = m.login + ' ↗';
          actions.append(login);
          button(m.check, check);
        });
      }
      if (!response.ok) throw new Error();
      const { login, linked } = await response.json();
      if (!active()) return;
      if (!login || typeof login !== 'string' || typeof linked !== 'boolean') throw new Error();
      const canLink = credential && !me.github && !linked;
      const detail = canLink ? m.identity : linked ? m.different : m.unlinked || m.different;
      show('@' + login + ' · ' + detail, () => {
        if (linked) button(m.hide + ' @' + login, (live) => save(account({ action: 'hide', login }), live));
        if (canLink) button(m.link, async (live) => {
          const result = await board('POST');
          if (!result.ok) throw new Error();
          const { challenge, entry } = await result.json();
          if (!live()) return;
          if (!challenge || typeof challenge !== 'string' || credential !== key()) throw new Error();
          const fields = ['total', 'model', 'modelTotal', 'modelName', 'activeDays', 'codexMinutes'];
          if (!entry || !entry.total || fields.some(k => (me[k] ?? null) !== (entry[k] ?? null))) {
            await refresh();
            return;
          }
          await save(account({ action: 'confirm', login, challenge }), live);
        });
      });
    }

    async function save(response, active) {
      actions.lastElementChild.disabled = true;
      if (!(await response).ok) throw new Error();
      if (active()) await refresh();
    }
    start();
  }

  window.YearGithub = { init };
})();
