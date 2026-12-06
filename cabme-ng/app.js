const dialog = document.querySelector('#booking-dialog');
const form = document.querySelector('#booking-form');
const formMessage = document.querySelector('#form-message');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');

function openBooking() {
  if (!dialog.open) dialog.showModal();
  closeMenu();
}

function closeMenu() {
  navigation.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}

function showMessage(message, type) {
  formMessage.textContent = message;
  formMessage.className = `form-message visible ${type}`;
}

document.querySelectorAll('[data-open-booking]').forEach((button) => {
  button.addEventListener('click', openBooking);
});
document.querySelector('[data-close-booking]').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
menuToggle.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});
navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.querySelector('#current-year').textContent = new Date().getFullYear();

const pickupAt = form.elements.pickupAt;
const localNow = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
pickupAt.min = localNow.toISOString().slice(0, 16);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formMessage.className = 'form-message';

  const data = new FormData(form);
  if (data.get('website')) return;

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.querySelector('span').textContent = 'Sending request…';

  const request = {
    pickup: data.get('pickup').trim(),
    dropoff: data.get('dropoff').trim(),
    phone: data.get('phone').trim(),
    rideType: data.get('rideType'),
    pickupAt: new Date(data.get('pickupAt')).toISOString(),
  };

  try {
    const response = await fetch('/api/ride-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'We could not send your request right now. Please call 0813 109 0386.');
    form.reset();
    pickupAt.min = localNow.toISOString().slice(0, 16);
    showMessage('Thanks — your request has been received. Our team will call you to confirm your ride.', 'success');
  } catch (error) {
    showMessage(error.message || 'Something went wrong. Please call 0813 109 0386.', 'error');
  } finally {
    submitButton.disabled = false;
    submitButton.querySelector('span').textContent = 'Send ride request';
  }
});
