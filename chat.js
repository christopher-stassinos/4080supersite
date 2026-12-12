(() => {
  const room = document.querySelector('.chatroom');
  const status = room.querySelector('#chat-status');
  const form = room.querySelector('form');
  const log = room.querySelector('.chat-log');
  const button = form.querySelector('button');
  const preview = !['4080super.com','www.4080super.com'].includes(location.hostname);
  const origin = 'https://4080-email-queue.email-queue.workers.dev';
  let pending = false;
  let connected = preview;

  function append({nick,message}) {
    if (!log.querySelector('b')) log.replaceChildren();
    const row = document.createElement('p');
    const name = document.createElement('b');
    name.textContent = nick + ': ';
    row.append(name, document.createTextNode(message));
    log.append(row);
    while (log.children.length > 50) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      row.remove();
      if (!log.children.length) log.textContent = 'Room is quiet.';
    },300000);
  }

  let previous = [];
  async function poll() {
    if (!document.hidden) {
      try {
        const response = await fetch(origin + '/chat/recent', {
          cache:'no-store', headers:{Accept:'application/json'}, signal:AbortSignal.timeout(8000)
        });
        if (!response.ok) throw new Error();
        const messages = (await response.json()).messages.slice(-50);
        // The server can drop old entries while new ones arrive.
        const keys = messages.map(m => JSON.stringify(m));
        let overlap = Math.min(previous.length, keys.length);
        while (overlap && !previous.slice(-overlap).every((k,i)=>keys[i]===k)) overlap--;
        messages.slice(overlap).forEach(append);
        previous = keys;
        connected = true;
        if (status.textContent !== 'retry send') status.textContent = 'live';
      } catch {
        connected = false;
        status.textContent = 'reconnecting';
      }
      button.disabled = pending || !connected;
    }
    setTimeout(poll, connected ? 1000 : 5000);
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const data = {nick:form.elements.nick.value.trim(),message:form.elements.message.value.trim()};
    if (pending || !connected || !data.nick || !data.message) return;
    pending = button.disabled = true;
    try {
      if (preview) append(data);
      else {
        const response = await fetch(origin + '/chat/send', {
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify(data),signal:AbortSignal.timeout(10000)
        });
        if (!response.ok) throw new Error();
        status.textContent = 'live';
      }
      if (form.elements.message.value.trim()===data.message) form.elements.message.value = '';
      form.elements.message.focus();
    } catch {status.textContent = 'retry send'}
    finally {pending=false;button.disabled=!connected}
  };
  if (preview) {
    status.textContent = 'local preview';
    room.querySelector('.chat-note').textContent = 'Only you can see messages in this preview.';
    button.disabled = false;
  } else poll();
})();
