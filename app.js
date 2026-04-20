// app.js (ES module)
const API_URL = 'https://fedskillstest.coalitiontechnologies.workers.dev';

// find Jessica Taylor and populate UI
async function init() {
  try {
    // encode credentials at runtime (do not paste an already encrypted key)
    const credentials = btoa('coalition:skills-test');
    const res = await fetch(API_URL, {
      headers: {
        'Authorization': 'Basic ' + credentials
      }
    });
    if (!res.ok) throw new Error('API request failed: ' + res.status);

    const patients = await res.json();

    // find Jessica Taylor (exact-match)
    const patient = Array.isArray(patients)
      ? patients.find(p => p.name && p.name.toLowerCase() === 'jessica taylor')
      : null;

    if (!patient) {
      document.getElementById('patient-name').textContent = 'Jessica Taylor not found';
      return;
    }

    populateProfile(patient);
    renderBPChart(patient);
    populateDiagnostics(patient);
    populateLabs(patient);
    populatePatientList(patients, patient);
  } catch (err) {
    console.error(err);
    document.getElementById('patient-name').textContent = 'Error loading patient data';
  }
}

function populateProfile(p) {
  const pic = document.getElementById('profile-picture');
  pic.src = p.profile_picture || 'https://via.placeholder.com/80';
  pic.alt = p.name;

  document.getElementById('patient-name').textContent = p.name;
  document.getElementById('patient-meta').textContent = `${p.gender || ''} • DOB: ${p.date_of_birth || 'N/A'} • ${p.phone_number || ''}`;
}

function renderBPChart(p) {
  const history = p.diagnosis_history || [];
  // Sort by year then month if needed (month strings may need normalization)
  const labels = [];
  const systolic = [];
  const diastolic = [];

  history.forEach(entry => {
    const month = entry.month || '';
    const year = entry.year || '';
    const label = month ? `${month} ${year}` : `${year}`;
    labels.push(label);

    const bp = entry.blood_pressure || {};
    const sys = bp.systolic?.value ?? null;
    const dia = bp.diastolic?.value ?? null;
    systolic.push(sys);
    diastolic.push(dia);
  });

  // Chart.js
  const ctx = document.getElementById('bpChart');
  if (!ctx) return;

  // destroy previous chart if exists (helpful during dev/hot reload)
  if (window.bpChart) {
    window.bpChart.destroy();
  }

  window.bpChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Systolic',
          data: systolic,
          tension: 0.3,
        },
        {
          label: 'Diastolic',
          data: diastolic,
          tension: 0.3,
        }
      ]
    },
    options: {
      responsive: true,
      scales: {
        y: { beginAtZero: false }
      },
      plugins: {
        legend: { position: 'top' }
      }
    }
  });
}

function populateDiagnostics(p) {
  const el = document.getElementById('diagnostic-list');
  el.innerHTML = '';
  (p.diagnostic_list || []).forEach(d => {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    li.innerHTML = `<strong>${d.name}</strong><br/><small class="text-muted">${d.status || ''} - ${d.description || ''}</small>`;
    el.appendChild(li);
  });
}

function populateLabs(p) {
  const el = document.getElementById('lab-results');
  el.innerHTML = '';
  (p.lab_results || []).forEach(l => {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    li.textContent = l;
    el.appendChild(li);
  });
}

function populatePatientList(all, active) {
  const listEl = document.getElementById('patient-list');
  listEl.innerHTML = '';
  // Show only names; highlight Jessica
  (all || []).forEach(p => {
    const a = document.createElement('a');
    a.href = '#';
    a.className = 'list-group-item list-group-item-action';
    if (p.name === active.name) a.classList.add('active');
    a.textContent = p.name;
    // clicking a name does not need to switch view (per instructions we can ignore extra interactions)
    listEl.appendChild(a);
  });
}

// Start
init();
