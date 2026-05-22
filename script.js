let balance = 0;
let initBalance = 0;
let transactions = [];
let txnType = 'dec';
let pieChart = null;

const COLORS = {
  Food: '#f97316',
  Transport: '#38bdf8',
  Shopping: '#a78bfa',
  Bills: '#fbbf24',
  Health: '#34d399',
  Entertainment: '#f472b6',
  Education: '#60a5fa',
  Income: '#22c55e',
  Other: '#94a3b8'
};

const ICONS = {
  Food: '🍔',
  Transport: '🚌',
  Shopping: '🛍️',
  Bills: '⚡',
  Health: '💊',
  Entertainment: '🎮',
  Education: '📚',
  Income: '💰',
  Other: '📦'
};

function setType(type) {

  txnType = type;

  document.getElementById('btnInc').className =
  'type-btn' + (type === 'inc'
  ? ' active-inc'
  : '');

  document.getElementById('btnDec').className =
  'type-btn' + (type === 'dec'
  ? ' active-dec'
  : '');
}

function setBalance() {

  const val = parseFloat(
  document.getElementById(
  'initBalanceInput').value);

  if(isNaN(val) || val < 0){

    showToast('⚠️ Enter valid amount!');
    return;
  }

  initBalance = val;
  balance = val;

  transactions = [];

  renderAll();

  showToast(
  '✅ Balance set!');
}

function addTransaction(){

  const desc =
  document.getElementById(
  'txnDesc').value.trim();

  const amt =
  parseFloat(
  document.getElementById(
  'txnAmount').value);

  const cat =
  document.getElementById(
  'txnCat').value;

  if(!desc){

    showToast(
    '⚠️ Enter description!');

    return;
  }

  if(isNaN(amt) || amt <= 0){

    showToast(
    '⚠️ Enter valid amount!');

    return;
  }

  if(txnType === 'dec' &&
  amt > balance){

    showToast(
    '❌ Insufficient balance!');

    return;
  }

  const txn = {

    id: Date.now(),

    desc,

    amt,

    cat,

    type: txnType
  };

  transactions.unshift(txn);

  balance +=
  txnType === 'inc'
  ? amt
  : -amt;

  renderAll();

  document.getElementById(
  'txnDesc').value = '';

  document.getElementById(
  'txnAmount').value = '';
}

function deleteTransaction(id){

  const idx =
  transactions.findIndex(
  t => t.id === id);

  if(idx === -1) return;

  const t = transactions[idx];

  balance -=
  t.type === 'inc'
  ? t.amt
  : -t.amt;

  transactions.splice(idx,1);

  renderAll();
}

function clearAll(){

  transactions = [];

  balance = initBalance;

  renderAll();
}

function renderAll(){

  document.getElementById(
  'balanceDisplay').textContent =
  '₹' + balance.toFixed(2);

  const inc =
  transactions
  .filter(t => t.type === 'inc')
  .reduce((s,t)=>s+t.amt,0);

  const dec =
  transactions
  .filter(t => t.type === 'dec')
  .reduce((s,t)=>s+t.amt,0);

  document.getElementById(
  'totalInc').textContent =
  '₹' + inc.toFixed(2);

  document.getElementById(
  'totalDec').textContent =
  '₹' + dec.toFixed(2);

  document.getElementById(
  'txnCount').textContent =
  transactions.length;

  renderList();

  renderChart();
}

function renderList(){

  const list =
  document.getElementById(
  'txnList');

  if(transactions.length === 0){

    list.innerHTML =
    '<div class="empty-msg">No transactions yet!</div>';

    return;
  }

  list.innerHTML =
  transactions.map(t => `

  <div class="txn-item ${t.type}">

    <div class="txn-left">

      <div class="txn-icon">
      ${ICONS[t.cat]}
      </div>

      <div>

        <div>${t.desc}</div>

        <small>${t.cat}</small>

      </div>

    </div>

    <div>

      <span class="txn-amount ${t.type}">
      ${t.type === 'inc'
      ? '+'
      : '-'}₹${t.amt}
      </span>

      <button onclick="deleteTransaction(${t.id})">
      ✕
      </button>

    </div>

  </div>

  `).join('');
}

function renderChart(){

  const expenses =
  transactions.filter(
  t => t.type === 'dec');

  if(expenses.length === 0)
  return;

  const catTotals = {};

  expenses.forEach(t => {

    catTotals[t.cat] =
    (catTotals[t.cat] || 0)
    + t.amt;
  });

  const labels =
  Object.keys(catTotals);

  const data =
  Object.values(catTotals);

  const ctx =
  document.getElementById(
  'expenseChart')
  .getContext('2d');

  if(pieChart){

    pieChart.destroy();
  }

  pieChart = new Chart(ctx,{

    type:'doughnut',

    data:{

      labels,

      datasets:[{

        data,

        backgroundColor:
        labels.map(
        l => COLORS[l])
      }]
    }
  });
}

function showToast(msg){

  const t =
  document.getElementById(
  'toast');

  t.textContent = msg;

  t.classList.add('show');

  setTimeout(()=>{

    t.classList.remove('show');

  },2000);
}