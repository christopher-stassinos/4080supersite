(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'mail-window';
  dialog.setAttribute('aria-labelledby','signup-title');
  dialog.innerHTML = `
    <div class="bar"><span>4080SUPER / MAILING LIST</span>
      <button class="signup-close" type="button" aria-label="Close signup">×</button>
    </div>
    <div class="mail-body">
      <div class="mail-intro">
        <svg aria-hidden="true" viewBox="0 0 98 82" stroke="#14213b" stroke-width="1.7" stroke-linejoin="round">
          <path fill="#bdcce1" d="M8 34 48 5l41 29v40H8z"/>
          <path fill="#fdf9e8" d="M19 9h61v52H19z"/>
          <path stroke="#28509a" d="M26 18h25m-25 5h20m-20 9h46m-46 5h37m-37 5h42"/>
          <path fill="#ef4532" stroke="none" d="M59 14h15v13H59z"/>
          <path fill="#e6edf5" d="M8 34l40 25 41-25v40H8z"/>
          <path fill="#f9f7ed" d="M8 74l36-25q5-3 10 0l35 25z"/>
          <path stroke="#1952a9" stroke-width="4" stroke-dasharray="8 8" d="M11 70h75"/>
          <path stroke="#d64132" stroke-width="4" stroke-dasharray="8 8" d="M19 70h65"/>
        </svg>
        <div><h2 id="signup-title">Drop alerts</h2><p>Get an email when new pieces or hardware hit the shop.</p></div>
      </div>
      <form>
        <label for="signup-email">Email address</label>
        <input id="signup-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
        <label class="consent"><input type="checkbox" required> <span>Send me drop alerts from 4080Super. I can unsubscribe anytime.</span></label>
        <div class="mail-actions"><button class="signup-submit">Join the list →</button><button class="cancel" type="button">Cancel</button></div>
        <p class="mail-status" role="status"></p>
      </form>
    </div>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const submit = dialog.querySelector('.signup-submit');
  const status = dialog.querySelector('.mail-status');
  const preview = !['4080super.com','www.4080super.com'].includes(location.hostname);
  const notice = preview ? 'Preview only. No email addresses are saved.' : 'Signups are open. Email delivery hasn’t started yet.';
  status.textContent = notice;
  dialog.querySelectorAll('.signup-close,.cancel').forEach(b=>b.onclick=()=>dialog.close());
  dialog.onclick = e=>{if(e.target===dialog)dialog.close()};
  document.querySelectorAll('.notify').forEach(b=>b.onclick=()=>{
    dialog.showModal();
    dialog.querySelector('#signup-email').focus({preventScroll:true});
  });
  dialog.onclose=()=>{form.reset();status.textContent=notice};
  const trap = document.createElement('input');
  trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true'); trap.style.display = 'none';
  form.append(trap);
  form.onsubmit = async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (preview) { form.reset(); status.textContent = "Preview complete. Nothing was sent or saved."; return; }
    submit.disabled = true;
    status.textContent = 'Saving...';
    try {
      const response = await fetch('https://4080-email-queue.email-queue.workers.dev/api/subscribe', {
        signal: AbortSignal.timeout(15000),
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email: form.elements.email.value, consent: form.querySelector('[type=checkbox]').checked, website: trap.value})
      });
      if (!response.ok) throw new Error(response.status === 429 ? 'Please wait a few seconds and try again.' : 'Could not save your signup. Please try again.');
      form.reset();
      status.textContent = 'You are on the list. New-drop emails are not sending yet.';
    } catch (error) { status.textContent = error.message; }
    finally { submit.disabled = false; }
  };
})();
