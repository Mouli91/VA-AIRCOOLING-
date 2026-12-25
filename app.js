/* ==========================================================================
   VA AIR COOLING — Booking Form, Summary & WhatsApp Handoff
   ========================================================================== */

(function () {
  'use strict';

  // Replace with your business WhatsApp number (include country code, digits only, e.g. 919876543210)
  const WHATSAPP_NUMBER = '[YOUR WHATSAPP NUMBER]';
  const THEME_KEY = 'va-air-cooling-theme';

  /* ---------- Theme Toggle (Light / Dark Mode) ---------- */
  const themeToggle = document.getElementById('themeToggle');

  function getActiveTheme() {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }

  applyTheme(getActiveTheme());

  themeToggle.addEventListener('click', () => {
    const next = getActiveTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {
      // Ignore storage errors
    }
  });

  /* ---------- Date Helpers (Local Today) ---------- */
  function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDisplayDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  /* ---------- Form Elements ---------- */
  const formView = document.getElementById('formView');
  const summaryView = document.getElementById('summaryView');
  const form = document.getElementById('bookingForm');

  const fullNameInput = document.getElementById('fullName');
  const mobileInput = document.getElementById('mobileNumber');
  const serviceSelect = document.getElementById('serviceSelect');
  const dateInput = document.getElementById('bookingDate');
  const timeSlotSelect = document.getElementById('timeSlot');
  const addressInput = document.getElementById('address');
  const problemInput = document.getElementById('problemDesc');

  const summaryDetails = document.getElementById('summaryDetails');
  const whatsappBtn = document.getElementById('whatsappBtn');
  const editDetailsBtn = document.getElementById('editDetailsBtn');
  const newBookingBtn = document.getElementById('newBookingBtn');

  // Set minimum date to today
  const todayIso = getTodayIso();
  dateInput.min = todayIso;
  if (!dateInput.value || dateInput.value < todayIso) {
    dateInput.value = todayIso;
  }

  /* ---------- Validation ---------- */
  function setError(input, errId, show) {
    input.classList.toggle('is-invalid', show);
    input.setAttribute('aria-invalid', String(show));
    document.getElementById(errId).hidden = !show;
  }

  function validateForm() {
    const name = fullNameInput.value.trim();
    const mobile = mobileInput.value.trim();
    const dateVal = dateInput.value;
    const address = addressInput.value.trim();
    const currentToday = getTodayIso();

    const nameInvalid = name.length === 0;
    const mobileInvalid = mobile.length < 10 || mobile.length > 15 || !/^[0-9+\s()-]+$/.test(mobile);
    const dateInvalid = !dateVal || dateVal < currentToday;
    const addressInvalid = address.length === 0;

    setError(fullNameInput, 'errName', nameInvalid);
    setError(mobileInput, 'errMobile', mobileInvalid);
    setError(dateInput, 'errDate', dateInvalid);
    setError(addressInput, 'errAddress', addressInvalid);

    const firstInvalid = [
      nameInvalid && fullNameInput,
      mobileInvalid && mobileInput,
      dateInvalid && dateInput,
      addressInvalid && addressInput
    ].find(Boolean);

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }

    return true;
  }

  // Clear field errors on input
  fullNameInput.addEventListener('input', () => {
    if (fullNameInput.value.trim()) setError(fullNameInput, 'errName', false);
  });
  mobileInput.addEventListener('input', () => {
    const val = mobileInput.value.trim();
    if (val.length >= 10 && val.length <= 15 && /^[0-9+\s()-]+$/.test(val)) {
      setError(mobileInput, 'errMobile', false);
    }
  });
  dateInput.addEventListener('change', () => {
    if (dateInput.value && dateInput.value >= getTodayIso()) {
      setError(dateInput, 'errDate', false);
    }
  });
  addressInput.addEventListener('input', () => {
    if (addressInput.value.trim()) setError(addressInput, 'errAddress', false);
  });

  /* ---------- Build Summary & WhatsApp URL ---------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildWhatsAppUrl(data) {
    const lines = [
      'Hello VA AIR COOLING, I would like to book an appointment.',
      '',
      `Name: ${data.name}`,
      `Mobile: ${data.mobile}`,
      `Service: ${data.service}`,
      `Date: ${data.dateDisplay}`,
      `Time slot: ${data.timeSlot}`,
      `Address: ${data.address}`
    ];

    if (data.problem) {
      lines.push(`Problem description: ${data.problem}`);
    }

    lines.push('', 'Please reply to confirm my appointment.');

    const encodedText = encodeURIComponent(lines.join('\n'));
    const digitsOnly = WHATSAPP_NUMBER.replace(/[^0-9]/g, '');
    const target = digitsOnly || WHATSAPP_NUMBER;
    return `https://wa.me/${target}?text=${encodedText}`;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const data = {
      name: fullNameInput.value.trim(),
      mobile: mobileInput.value.trim(),
      service: serviceSelect.value,
      dateIso: dateInput.value,
      dateDisplay: formatDisplayDate(dateInput.value),
      timeSlot: timeSlotSelect.value,
      address: addressInput.value.trim(),
      problem: problemInput.value.trim()
    };

    const rows = [
      ['Name', data.name],
      ['Mobile', data.mobile],
      ['Service', data.service],
      ['Date', data.dateDisplay],
      ['Time slot', data.timeSlot],
      ['Address', data.address]
    ];

    if (data.problem) {
      rows.push(['Problem', data.problem]);
    }

    summaryDetails.innerHTML = rows.map(([label, value]) => `
      <div class="summary-row">
        <dt>${escapeHtml(label)}</dt>
        <dd>${escapeHtml(value)}</dd>
      </div>
    `).join('');

    whatsappBtn.href = buildWhatsAppUrl(data);

    formView.hidden = true;
    summaryView.hidden = false;
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- Edit & Reset ---------- */
  editDetailsBtn.addEventListener('click', () => {
    summaryView.hidden = true;
    formView.hidden = false;
    fullNameInput.focus();
  });

  newBookingBtn.addEventListener('click', () => {
    form.reset();
    dateInput.min = getTodayIso();
    dateInput.value = getTodayIso();
    ['errName', 'errMobile', 'errDate', 'errAddress'].forEach(id => {
      document.getElementById(id).hidden = true;
    });
    [fullNameInput, mobileInput, dateInput, addressInput].forEach(el => {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
    });
    summaryView.hidden = true;
    formView.hidden = false;
    fullNameInput.focus();
  });

  /* ---------- Service Cards Pre-fill ---------- */
  document.querySelectorAll('[data-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      serviceSelect.value = btn.dataset.service;
      summaryView.hidden = true;
      formView.hidden = false;
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => fullNameInput.focus(), 350);
    });
  });
})();
