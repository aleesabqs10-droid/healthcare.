const $ = (id) => document.getElementById(id);

function calculateBMI() {
  const h = parseFloat($('height').value);
  const w = parseFloat($('weight').value);
  if (!h || !w || h <= 0 || w <= 0) {
    $('bmiResult').innerHTML = '<strong>—</strong><span>Please enter valid height and weight.</span>';
    return;
  }
  const bmi = w / Math.pow(h / 100, 2);
  let category = bmi < 18.5 ? 'Below typical range' : bmi < 25 ? 'Typical range' : bmi < 30 ? 'Above typical range' : 'High range';
  $('bmiResult').innerHTML = `<strong>${bmi.toFixed(1)}</strong><span>${category}</span>`;
}
$('bmiBtn').addEventListener('click', calculateBMI);

const modal = $('modal');
function openModal(title, eyebrow, html, onSave) {
  $('modalTitle').textContent = title;
  $('modalEyebrow').textContent = eyebrow;
  $('modalBody').innerHTML = html;
  modal.classList.remove('hidden');
  const form = $('modalForm');
  if (form) form.addEventListener('submit', e => { e.preventDefault(); onSave(new FormData(form)); closeModal(); });
}
function closeModal(){ modal.classList.add('hidden'); }
$('closeModal').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if(e.target === modal) closeModal(); });

$('openAppointment').addEventListener('click', () => openModal('Book an appointment','SCHEDULE',`
<form class="modal-form" id="modalForm">
<label>Doctor / provider<input name="doctor" required placeholder="e.g. Dr. Sarah Lee"></label>
<label>Date<input name="date" type="date" required></label>
<label>Time<input name="time" type="time" required></label>
<label>Reason<select name="reason"><option>General consultation</option><option>Follow-up</option><option>Health screening</option><option>Other</option></select></label>
<button class="btn primary">Save appointment</button></form>`,
data => {
  const d = new Date(data.get('date') + 'T00:00:00');
  const day = String(d.getDate()).padStart(2,'0');
  const mon = d.toLocaleString('en-US',{month:'short'}).toUpperCase();
  const time = data.get('time');
  const [hh,mm] = time.split(':'); const dt = new Date(2000,0,1,+hh,+mm);
  const pretty = dt.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const el = document.createElement('div'); el.className='appointment-card';
  el.innerHTML = `<div class="date-box"><strong>${day}</strong><span>${mon}</span></div><div class="appointment-main"><div class="doctor-avatar">DR</div><div><strong>${data.get('doctor')}</strong><span>${data.get('reason')}</span><small>${pretty} · New appointment</small></div></div><span class="status upcoming">Upcoming</span><button class="cancel-btn" data-cancel>Cancel</button>`;
  $('appointmentList').prepend(el);
  bindCancel(el);
}));

function bindCancel(root=document) {
  root.querySelectorAll('[data-cancel]').forEach(btn => {
    btn.onclick = () => { const card = btn.closest('.appointment-card'); if(card) card.remove(); };
  });
}
bindCancel();

$('addMedicine').addEventListener('click', () => openModal('Add medicine','MEDICATIONS',`
<form class="modal-form" id="modalForm">
<label>Medicine name<input name="name" required placeholder="Medicine or supplement"></label>
<label>Dosage<input name="dose" required placeholder="e.g. 1 tablet"></label>
<label>Schedule<select name="time"><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Bedtime</option></select></label>
<button class="btn primary">Add medicine</button></form>`,
data => {
  const el = document.createElement('div'); el.className='medicine';
  el.innerHTML = `<div class="medicine-icon">💊</div><div><strong>${data.get('name')}</strong><span>${data.get('dose')} · ${data.get('time')}</span></div><label class="check"><input type="checkbox"><span></span></label>`;
  $('medicineList').appendChild(el);
}));

$('addReminder').addEventListener('click', () => openModal('Add reminder','REMINDER',`
<form class="modal-form" id="modalForm">
<label>Reminder<input name="title" required placeholder="e.g. Drink water"></label>
<label>Date & time<input name="when" type="datetime-local" required></label>
<button class="btn primary">Add reminder</button></form>`,
data => {
  const date = new Date(data.get('when'));
  const when = date.toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const el = document.createElement('div'); el.className='reminder';
  el.innerHTML = `<span class="dot blue-dot"></span><div><strong>${data.get('title')}</strong><span>${when}</span></div><button class="done-btn">✓</button>`;
  $('reminderList').appendChild(el);
  bindDone(el);
}));

function bindDone(root=document) {
  root.querySelectorAll('.done-btn').forEach(btn => btn.onclick = () => btn.classList.toggle('done'));
}
bindDone();

$('addRecord').addEventListener('click', () => openModal('Add health record','HEALTH RECORDS',`
<form class="modal-form" id="modalForm">
<label>Record name<input name="name" required placeholder="e.g. Blood test"></label>
<label>Provider<input name="provider" required placeholder="Clinic or healthcare provider"></label>
<label>Date<input name="date" type="date" required></label>
<button class="btn primary">Add record</button></form>`,
data => {
  const d = new Date(data.get('date')+'T00:00:00');
  const date = d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const el = document.createElement('div'); el.className='record-row';
  el.innerHTML = `<span>${date}</span><span><strong>${data.get('name')}</strong><small>Added to your health records</small></span><span>${data.get('provider')}</span><span class="status completed">Saved</span>`;
  document.querySelector('.records-table').appendChild(el);
}));

$('editProfile').addEventListener('click', () => openModal('Edit profile','USER PROFILE',`
<form class="modal-form" id="modalForm">
<label>Name<input name="name" value="${$('profileName').textContent}" required></label>
<label>Email<input name="email" type="email" value="${$('profileEmail').textContent}" required></label>
<label>Age<input name="age" type="number" min="1" max="120" value="${$('profileAge').textContent}" required></label>
<label>Height<input name="height" type="number" value="${parseInt($('profileHeight').textContent)}" required></label>
<label>Weight<input name="weight" type="number" value="${parseInt($('profileWeight').textContent)}" required></label>
<button class="btn primary">Save profile</button></form>`,
data => {
  const name = data.get('name');
  $('profileName').textContent = name;
  $('profileEmail').textContent = data.get('email');
  $('profileAge').textContent = data.get('age');
  $('profileHeight').textContent = data.get('height') + ' cm';
  $('profileWeight').textContent = data.get('weight') + ' kg';
  $('miniName').textContent = name;
  $('miniAvatar').textContent = name.trim().charAt(0).toUpperCase();
  $('bigAvatar').textContent = name.trim().charAt(0).toUpperCase();
}));

$('profileBtn').addEventListener('click', () => $('profile').scrollIntoView({behavior:'smooth'}));
