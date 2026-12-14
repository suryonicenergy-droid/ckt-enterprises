// CKT Enterprises website interactions
const menuButton = document.getElementById('menuBtn');
const nav = document.getElementById('navLinks');

menuButton?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? '×' : '☰';
});

nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  if (menuButton) menuButton.textContent = '☰';
}));

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const form = document.getElementById('enquiryForm');
form?.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const message = [
    'Hello CKT Enterprises, I would like to enquire about solar solutions.',
    '',
    'Name: ' + String(data.get('name') || '').trim(),
    'Mobile: ' + String(data.get('phone') || '').trim(),
    'City/District: ' + String(data.get('city') || '').trim(),
    'Service: ' + String(data.get('service') || '').trim(),
    'Requirement: ' + (String(data.get('message') || '').trim() || 'Not specified'),
    '',
    'Please contact me.'
  ].join('\n');

  const whatsappUrl = 'https://wa.me/919555866196?text=' + encodeURIComponent(message);
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
});
