const form = document.getElementById('signup');
const button = form.querySelector('button');
const formError = document.getElementById('form-error');
const messages = {
  firstName: 'Enter your first name, using letters only.',
  lastName: 'Enter your last name, using letters only.',
  email: 'Enter a full email address, like name@example.com.',
};

function setError(name, isWrong) {
  const input = form.elements[name];
  document.getElementById(`${name}-error`).textContent = isWrong ? messages[name] : '';
  if (isWrong) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function finish(title, text) {
  const done = document.getElementById('done');
  document.getElementById('done-title').textContent = title;
  document.getElementById('done-text').textContent = text;
  form.hidden = true;
  done.hidden = false;
  done.focus();
}

form.addEventListener('input', (event) => {
  if (event.target.name in messages) setError(event.target.name, false);
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.textContent = '';
  const answers = Object.fromEntries(new FormData(form));
  const wrong = Object.keys(messages).filter((name) => !answers[name].trim() || !form.elements[name].validity.valid);
  Object.keys(messages).forEach((name) => setError(name, wrong.includes(name)));
  if (wrong.length) return form.elements[wrong[0]].focus();

  button.disabled = true;
  button.textContent = 'Sending…';
  try {
    const response = await fetch('api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(answers),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => ({}));
    if (response.ok && result.ok) {
      return finish('You’re on the list', `Look out for an email from Apple at ${answers.email.trim()}. It will invite you to App Store Connect, and you need to accept within 3 days.`);
    }
    if (result.error === 'full') {
      return finish('The beta is full', 'Every tester place is taken right now, so your details were not saved. Please check back later.');
    }
    if (result.field in messages) {
      setError(result.field, true);
      form.elements[result.field].focus();
    } else if (result.error === 'too many') {
      formError.textContent = 'Too many attempts from your connection. Please try again in an hour.';
    } else {
      formError.textContent = 'Your signup was not saved. Please try again in a few minutes.';
    }
  } catch {
    formError.textContent = 'Could not reach the signup service. Check your connection and try again.';
  } finally {
    button.disabled = false;
    button.textContent = 'Ask for an invite';
  }
});
