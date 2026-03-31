// LocalStorage keys
const TRANSACTIONS_KEY = 'finansialapp_transactions';

// DOM elements
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('totalIncome');
const expenseEl = document.getElementById('totalExpense');
const transactionsList = document.getElementById('transactionsList');
const addBtn = document.getElementById('addTransactionBtn');

// Modal elements
const modal = document.getElementById('transactionModal');
const form = document.getElementById('transactionForm');
const typeSelect = document.getElementById('type');
const amountInput = document.getElementById('amount');
const descInput = document.getElementById('description');
const submitBtn = document.getElementById('submitTransaction');
const closeModal = document.getElementById('closeModal');

// Initialize app
document.addEventListener('DOMContentLoaded', init);

function init() {
  loadTransactions();
  render();
  setupEventListeners();
}

function setupEventListeners() {
  addBtn.addEventListener('click', openModal);
  form.addEventListener('submit', handleSubmit);
  closeModal.addEventListener('click', closeModalFunc);
  window.addEventListener('click', (e) => {
    if (e.target === modal) closeModalFunc();
  });
}

function loadTransactions() {
  const transactions = localStorage.getItem(TRANSACTIONS_KEY);
  window.transactions = transactions ? JSON.parse(transactions) : [];
}

function saveTransactions() {
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(window.transactions));
}

function render() {
  const { balance, totalIncome, totalExpense } = calculateTotals();
  
  // Update balance
  balanceEl.textContent = formatCurrency(balance);
  balanceEl.parentElement.classList.toggle('positive', balance >= 0);
  balanceEl.parentElement.classList.toggle('negative', balance < 0);
  
  // Update summaries
  incomeEl.textContent = formatCurrency(totalIncome);
  expenseEl.textContent = formatCurrency(totalExpense);
  
  // Render transactions
  renderTransactions();
}

function calculateTotals() {
  let totalIncome = 0;
  let totalExpense = 0;
  
  window.transactions.forEach(t => {
    if (t.type === 'income') {
      totalIncome += parseFloat(t.amount);
    } else {
      totalExpense += parseFloat(t.amount);
    }
  });
  
  const balance = totalIncome - totalExpense;
  return { balance, totalIncome, totalExpense };
}

function renderTransactions() {
  transactionsList.innerHTML = '';
  
  window.transactions.slice().reverse().slice(0, 10).forEach(transaction => {
    const li = document.createElement('div');
    li.className = `transaction-item fade-in ${transaction.type}`;
    li.innerHTML = `
      <div>
        <div class="transaction-type ${transaction.type}">${transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</div>
        <div>${transaction.description}</div>
        <small>${new Date(transaction.date).toLocaleDateString('id-ID')}</small>
      </div>
      <div class="transaction-amount ${transaction.type}">${formatCurrency(transaction.amount)}</div>
    `;
    transactionsList.appendChild(li);
  });
}

function openModal() {
  modal.style.display = 'block';
  amountInput.focus();
}

function closeModalFunc() {
  modal.style.display = 'none';
  form.reset();
}

function handleSubmit(e) {
  e.preventDefault();
  
  const transaction = {
    id: Date.now(),
    type: typeSelect.value,
    amount: parseFloat(amountInput.value),
    description: descInput.value,
    date: new Date().toISOString()
  };
  
  window.transactions.push(transaction);
  saveTransactions();
  render();
  closeModalFunc();
  
  // Show success message
  showNotification('Transaksi berhasil ditambahkan!');
}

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
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}
