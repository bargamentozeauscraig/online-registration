// Demo only: data is saved in this browser (localStorage), not on a server.
const $ = s => document.querySelector(s);
const users = JSON.parse(localStorage.getItem('users') || '{}');
let current = localStorage.getItem('current');
const save = () => localStorage.setItem('users', JSON.stringify(users));
const say = text => $('#msg').textContent = text;
const key = email => email.trim().toLowerCase();

// Simple hash so passwords are not stored as plain text. Not real security.
function hash(s) {
  let h = 5381;
  for (const c of s) h = (h * 33 + c.codePointAt(0)) >>> 0;
  return h.toString(16);
}

function go(page) {
  if (location.hash === '#' + page) show();
  else location.hash = page;
}

function show() {
  const user = users[current];
  const allowed = user ? ['dashboard', 'register', 'info', 'status', 'settings'] : ['login', 'signup', 'forgot'];
  let page = location.hash.slice(1);
  if (!allowed.includes(page)) page = allowed[0];
  $('#auth').hidden = !!user;
  $('#app').hidden = !user;
  document.querySelectorAll('.view').forEach(v => v.hidden = v.id !== page);
  if (!user) return;
  const data = { name: user.name, email: current, status: 'Not submitted', ...user.reg };
  document.querySelectorAll('[data-f]').forEach(el => el.textContent = data[el.dataset.f] || '—');
  for (const field of $('#register').elements)
    if (field.name) field.value = user.reg?.[field.name] || '';
  $('#profile').elements.namedItem('name').value = user.name;
  $('#cancel').hidden = !user.reg;
}

function onSubmit(id, handler) {
  $(id).addEventListener('submit', e => {
    e.preventDefault();
    say('');
    handler(Object.fromEntries(new FormData(e.target)), e.target);
  });
}

onSubmit('#signup', (d, form) => {
  const email = key(d.email);
  if (users[email]) return say('That email already has an account.');
  if (d.password !== d.confirm) return say('Passwords do not match.');
  users[email] = { name: d.name.trim(), password: hash(d.password), answer: hash(key(d.answer)) };
  save(); form.reset(); go('login'); setTimeout(() => say('Account created. Please log in.'), 50);
});

onSubmit('#login', (d, form) => {
  const email = key(d.email);
  if (users[email]?.password !== hash(d.password)) return say('Wrong email or password.');
  current = email; localStorage.setItem('current', email);
  form.reset(); go('dashboard');
});

onSubmit('#forgot', (d, form) => {
  const user = users[key(d.email)];
  if (!user || user.answer !== hash(key(d.answer))) return say('Email or answer is incorrect.');
  user.password = hash(d.password);
  save(); form.reset(); go('login'); setTimeout(() => say('Password reset. Please log in.'), 50);
});

onSubmit('#register', d => {
  users[current].reg = { ...d, status: 'Pending review', date: new Date().toLocaleDateString() };
  save(); go('status'); setTimeout(() => say('Registration submitted.'), 50);
});

onSubmit('#profile', d => {
  users[current].name = d.name.trim();
  save(); show(); say('Name updated.');
});

onSubmit('#password', (d, form) => {
  if (users[current].password !== hash(d.current)) return say('Current password is wrong.');
  users[current].password = hash(d.password);
  save(); form.reset(); say('Password changed.');
});

$('#cancel').onclick = () => {
  delete users[current].reg;
  save(); show(); say('Registration cancelled.');
};

$('#logout').onclick = () => {
  current = null; localStorage.removeItem('current');
  go('login'); setTimeout(() => say('You are logged out.'), 50);
};

addEventListener('hashchange', () => { say(''); show(); });
show();
