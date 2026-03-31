// LocalStorage keys
const SAVINGS_KEY = 'finansialapp_savings';

// DOM elements
const tabunganGrid = document.getElementById('tabunganGrid');
const uangSection = document.getElementById('uangSection');
const barangSection = document.getElementById('barangSection');
const addTargetBtn = document.getElementById('addTargetBtn');

// Modal elements
const targetModal = document.getElementById('targetModal');
const nabungModal = document.getElementById('nabungModal');
const targetForm = document.getElementById('targetForm');
const nabungForm = document.getElementById('nabungForm');
const typeSelectTarget = document.getElementById('targetType');
const targetName = document.getElementById('targetName');
const targetAmount = document.getElementById('targetAmount');
const nabungTargetId = document.getElementById('nabungTargetId');
const nabungAmount = document.getElementById('nabungAmount');

// Initialize
document.addEventListener('DOMContentLoaded', init);

function init() {
  loadSavings();
  renderSavings();
  setupEventListeners();
}

function setupEventListeners() {
  addTargetBtn.addEventListener('click', openTargetModal);
  targetForm.addEventListener('submit', handleAddTarget);
  nabungForm.addEventListener('submit', handleAddNabung);
  document.querySelectorAll('.close').forEach(close => {
    close.addEventListener('click', closeModal);
  });
}

function loadSavings() {
  const savings = localStorage.getItem(SAVINGS_KEY);
  window.savings = savings ? JSON.parse(savings) : [];
}

function saveSavings() {
  localStorage.setItem(SAVINGS_KEY, JSON.stringify(window.savings));
}

function renderSavings() {
  renderSection(uangSection, 'uang');
  renderSection(barangSection, 'barang');
}

function renderSection(sectionEl, type) {
  const filtered = window.savings.filter(s => s.type === type);
  
  if (filtered.length === 0) {
    sectionEl.innerHTML = '<div style="text-align: center; color: #aaa; padding: 3rem;">Belum ada target</div>';
    return;
  }
  
  sectionEl.innerHTML = '';
  
  filtered.forEach(saving => {
    const progress = (saving.current / saving.target) * 100;
    const isCompleted = progress >= 100;
    const card = document.createElement('div');
    card.className = `card savings-card fade-in ${isCompleted ? 'completed' : ''}`;
    card.innerHTML = `
      <h3>${saving.name}</h3>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
      </div>
      <div class="savings-stats">
        <span>Rp ${formatCurrency(saving.current)} / ${formatCurrency(saving.target)}</span>
        <span>${Math.round(progress)}%</span>
      </div>
      <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
        ${isCompleted ? 
          `<button class="btn btn-secondary" onclick="resetTarget(${saving.id})">🔄 Reset</button>` :
          saving.current === 0 ? 
            `<button class="btn btn-secondary" onclick="startNabung(${saving.id}, '${saving.name}')">🚀 Mulai Nabung</button>` :
            `<button class="btn" onclick="openNabungModal(${saving.id}, '${saving.name}')">+ Nabung</button>
             <button class="btn btn-danger" onclick="completeTarget(${saving.id})" ${progress >= 95 ? '' : 'disabled'}>
               ${progress >= 95 ? '✔ Tandai Selesai' : 'Belum Cukup'}
             </button>`
        }
      </div>
    `;
    sectionEl.appendChild(card);
  });
}

function handleAddTarget(e) {
  e.preventDefault();
  const saving = {
    id: Date.now(),
    type: typeSelectTarget.value,
    name: targetName.value,
    target: parseFloat(targetAmount.value),
    current: 0,
    completed: false
  };
  window.savings.push(saving);
  saveSavings();
  renderSavings();
  closeModal();
  targetForm.reset();
  showNotification('Target berhasil ditambahkan!');
}

function openTargetModal() {
  targetModal.style.display = 'block';
  targetName.focus();
}

function openNabungModal(id, name) {
  nabungTargetId.value = id;
  document.getElementById('nabungTargetName').textContent = name;
  nabungModal.style.display = 'block';
  nabungAmount.focus();
}

function handleAddNabung(e) {
  e.preventDefault();
  const id = parseInt(nabungTargetId.value);
  const amount = parseFloat(nabungAmount.value);
  
  const saving = window.savings.find(s => s.id === id);
  if (saving) {
    saving.current = Math.min(saving.current + amount, saving.target);
    saveSavings();
    renderSavings();
    closeModal();
    nabungForm.reset();
    showNotification(`Berhasil nabung Rp ${formatCurrency(amount)}!`);
  }
}

function startNabung(id, name) {
  openNabungModal(id, name);
}

function completeTarget(id) {
  const saving = window.savings.find(s => s.id === id);
  if (saving) {
    saving.current = saving.target;
    saving.completed = true;
    saveSavings();
    renderSavings();
    showNotification('Target selesai! 🎉');
  }
}

function resetTarget(id) {
  const saving = window.savings.find(s => s.id === id);
  if (saving) {
    saving.current = 0;
    saving.completed = false;
    saveSavings();
    renderSavings();
    showNotification('Target direset');
  }
}

function closeModal() {
  targetModal.style.display = 'none';
  nabungModal.style.display = 'none';
}

window.openNabungModal = openNabungModal;
window.startNabung = startNabung;
window.completeTarget = completeTarget;
window.resetTarget = resetTarget;

function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed; top: 20px; right: 20px; background: #4ade80; 
    color: white; padding: 1rem 1.5rem; border-radius: 10px; 
    box-shadow: 0 4px 20px rgba(74,222,128,0.4); z-index: 1001;
    animation: slideIn 0.3s ease;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => notification.remove(), 3000);
}
