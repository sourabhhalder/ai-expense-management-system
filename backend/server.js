const express   = require('express');
const cors      = require('cors');
const jwt       = require('jsonwebtoken');
const axios     = require('axios');
const fs        = require('fs');
const path      = require('path');
const multer    = require('multer');
const FormData  = require('form-data');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const JWT_SECRET      = process.env.JWT_SECRET || 'SUPER_SECRET_CORE_PASSPHRASE_KEY';
const AI_SERVICE_URL  = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
const CSV_PATH        = path.join(__dirname, '../ai-service/SAP_Concur_Expense_Dataset_6000_Rows.csv');
const USER_IDS_PATH   = path.join(__dirname, '../ai-service/userids.csv');
const STORE_DIR       = path.join(__dirname, 'data');
const STORE_PATH      = path.join(STORE_DIR, 'expenses-store.json');

const CURRENCIES = ['INR', 'USD', 'EUR', 'AED'];

const CATEGORY_DEFS = [
  { key: 'Flight',           budget: 80000,  match: t => t.includes('flight') || t.includes('air') },
  { key: 'Hotel',            budget: 70000,  match: t => t.includes('hotel') || t.includes('lodg') || t.includes('accommodation') },
  { key: 'Meals',            budget: 40000,  match: t => t.includes('meal')  || t.includes('food') || t.includes('dining') || t.includes('restaurant') },
  { key: 'Ground Transport', budget: 25000,  match: t => t.includes('ground')|| t.includes('cab')  || t.includes('taxi')  || t.includes('transport') },
  { key: 'Office Supplies',  budget: 20000,  match: t => t.includes('office')|| t.includes('supplies') || t.includes('stationery') },
  { key: 'Training',         budget: 45000,  match: t => t.includes('training') || t.includes('course') || t.includes('certif') || t.includes('workshop') },
];

/* ── Store helpers ── */
function ensureStore() {
  if (!fs.existsSync(STORE_DIR)) fs.mkdirSync(STORE_DIR, { recursive: true });
  if (!fs.existsSync(STORE_PATH)) fs.writeFileSync(STORE_PATH, JSON.stringify({ expenses: [], bankAccounts: {}, alerts: [] }, null, 2));
}
function readStore() { ensureStore(); return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')); }
function writeStore(s) { ensureStore(); fs.writeFileSync(STORE_PATH, JSON.stringify(s, null, 2)); }

/* ── CSV helpers ── */
function parseCsvLine(line) { return line.split(',').map(e => e.trim()); }

function readHistoricalRows() {
  const lines   = fs.readFileSync(CSV_PATH, 'utf8').trim().split(/\r?\n/);
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).filter(Boolean).map(line => {
    const vals = parseCsvLine(line);
    return headers.reduce((acc, h, i) => { acc[h] = vals[i]; return acc; }, {});
  });
}

function readAllowedUsers() {
  const lines = fs.readFileSync(USER_IDS_PATH, 'utf8').trim().split(/\r?\n/).slice(1).filter(Boolean);
  const map   = new Map();
  for (const line of lines) {
    const [email, password] = parseCsvLine(line);
    if (email) map.set(email.trim().toLowerCase(), { email: email.trim().toLowerCase(), password: (password || '').trim() });
  }
  return map;
}

/* ── User lookup — allows ALL userids.csv entries ── */
function lookupUser(email) {
  const allowed = readAllowedUsers();
  if (!allowed.has(email)) return null;

  // Special case: admin
  if (email === 'admin@company.com') {
    return { email, role: 'manager', name: 'Admin', employeeId: 9999, department: 'Management', managerId: 9999 };
  }

  const match = email.match(/^(\d+)@company\.com$/);
  if (!match) return null;

  const id   = Number(match[1]);
  const rows = readHistoricalRows();

  const isManager   = rows.some(r => Number(r.ManagerID)  === id);
  const empRow      = rows.find(r => Number(r.EmployeeID) === id);

  if (isManager) {
    return {
      email, role: 'manager', name: `Manager ${id}`,
      employeeId: id, department: empRow?.Department || 'Management', managerId: id,
    };
  }

  if (empRow) {
    return {
      email, role: 'employee', name: empRow.EmployeeName,
      employeeId: id, department: empRow.Department, managerId: Number(empRow.ManagerID),
    };
  }

  // User is in CSV but has no dataset rows — still allow login
  const likelyManagerId = id >= 1001 && id <= 1110 ? 9001 : 9001;
  return {
    email, role: 'employee', name: `Employee ${id}`,
    employeeId: id, department: 'General', managerId: likelyManagerId,
  };
}

/* ── Analytics helpers ── */
function groupCategoryAnalytics(records) {
  return CATEGORY_DEFS.map(({ key, budget: def, match }) => {
    const m      = records.filter(r => match(String(r.ExpenseType || r.expenseType || '').toLowerCase()));
    const actual = m.reduce((s, r) => s + Number(r.TotalAmount || r.totalAmount || 0), 0);
    const budget = m.length ? m.reduce((s, r) => s + Number(r.BudgetAllocated || r.budgetAllocated || 0), 0) : def;
    return { key, category: key, actual, budget, variance: actual - budget };
  });
}

function buildMonthlyTrend(records) {
  const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const res    = labels.map(m => ({ month: m, total: 0, budget: 0 }));
  for (const r of records) {
    const idx = Number(r.Month || r.month || 1) - 1;
    if (idx >= 0 && idx < 12) {
      res[idx].total  += Number(r.TotalAmount  || r.totalAmount  || 0);
      res[idx].budget += Number(r.BudgetAllocated || r.budgetAllocated || 0);
    }
  }
  return res;
}

function buildSpendScore(catAnalytics) {
  const totalBudget = catAnalytics.reduce((s, c) => s + c.budget, 0);
  const totalActual = catAnalytics.reduce((s, c) => s + c.actual, 0);
  if (!totalBudget) return 74;
  const util = (totalActual / totalBudget) * 100;
  return Math.max(0, Math.min(100, Math.round(100 - Math.max(0, util - 100))));
}

/* ── AI / XGBoost helpers ── */
async function fetchForecast(payload) {
  try {
    const r = await axios.post(`${AI_SERVICE_URL}/api/annual-forecast`, payload, { timeout: 8000 });
    return r.data;
  } catch {
    return { predictions: [], alerts: [], generatedAt: new Date().toISOString(), fallback: true };
  }
}

async function triggerRetrain(newRecords) {
  try {
    await axios.post(`${AI_SERVICE_URL}/api/retrain`, { records: newRecords }, { timeout: 30000 });
  } catch { /* silent — XGBoost service may be down */ }
}

/* ── Expense builder ── */
function makeStoredExpense(payload, user) {
  const now   = new Date().toISOString();
  const total = Number(payload.baseAmount) + Number(payload.taxAmount);
  return {
    id:               `EXP-${Date.now()}`,
    employeeId:       user.employeeId,
    employeeName:     user.name,
    department:       user.department,
    managerId:        user.managerId,
    title:            payload.title,
    expenseType:      payload.expenseType,
    expenseCategory:  payload.expenseCategory,
    businessPurpose:  payload.businessPurpose,
    month:            Number(payload.month),
    currency:         payload.currency,
    baseAmount:       Number(payload.baseAmount),
    taxAmount:        Number(payload.taxAmount),
    totalAmount:      total,
    budgetAllocated:  Number(payload.budgetAllocated),
    billVoucherNumber:payload.billVoucherNumber,
    vendorName:       payload.vendorName,
    location:         payload.location || '',
    receiptName:      payload.receiptName || '',
    status:           'Pending_Manager',
    policyStatus:     total > Number(payload.budgetAllocated) ? 'warning' : 'ok',
    rewardsEligible:  total <= Number(payload.budgetAllocated) * 0.85,
    bankAccount:      payload.bankAccount || null,
    submittedAt:      now,
    updatedAt:        now,
    alertTrail: [
      { channel:'email', message:`Submission confirmation: ${payload.title}`,                timestamp:now },
      { channel:'sms',   message:`Expense submitted for manager review: ${payload.title}`,  timestamp:now },
    ],
  };
}

/* ─── ROUTES ─── */

app.get('/api/meta/currencies', (_req, res) => res.json(CURRENCIES));

/* ── OCR proxy ── */
app.post('/api/ocr', upload.single('receipt'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
  try {
    const form = new FormData();
    form.append('file', req.file.buffer, { filename: req.file.originalname, contentType: req.file.mimetype });
    const result = await axios.post(`${AI_SERVICE_URL}/api/ocr`, form, {
      headers: form.getHeaders(), timeout: 20000,
    });
    res.json(result.data);
  } catch {
    // Graceful fallback — OCR service down or Tesseract not installed
    res.json({ vendor: 'Auto-detection unavailable', amount: 0, tax: 0, date: new Date().toISOString().split('T')[0], items: [], fallback: true });
  }
});

/* ── Auth ── */
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const norm = String(email || '').trim().toLowerCase();

  const allowed = readAllowedUsers();
  const entry   = allowed.get(norm);
  if (!entry) return res.status(404).json({ success: false, message: 'User is not in userids.csv.' });
  if (String(password || '') !== entry.password) return res.status(401).json({ success: false, message: 'Invalid password.' });

  const user = lookupUser(norm);
  if (!user) return res.status(404).json({ success: false, message: 'User not found in expense registry.' });

  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '12h' });
  res.json({ success: true, token, user });
});

/* ── Employee dashboard ── */
app.get('/api/dashboard/employee/:employeeId', async (req, res) => {
  const employeeId = Number(req.params.employeeId);
  const user = lookupUser(`${employeeId}@company.com`);
  if (!user) return res.status(404).json({ error: 'Employee not found.' });

  const historical  = readHistoricalRows().filter(r => Number(r.EmployeeID) === employeeId);
  const live        = readStore().expenses.filter(e => Number(e.employeeId) === employeeId)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  const all         = [...live, ...historical.slice(0, 6).map(r => ({
    id: `H-${r.ExpenseID}`, title: r.BusinessPurpose, expenseType: r.ExpenseType,
    baseAmount: Number(r.Amount||0), taxAmount: Number(r.GSTAmount||0),
    totalAmount: Number(r.TotalAmount||0), currency: r.Currency,
    status: r.ApprovalStatus, submittedAt: r.SubmissionDate,
    billVoucherNumber: r.ExpenseReportID, source: 'historical',
  }))];

  const catAnalytics = groupCategoryAnalytics([...historical, ...live]);
  const forecast     = await fetchForecast({ scope:'employee', employeeId, budget:300000, records:[...historical,...live] });

  res.json({
    user,
    analytics: {
      submitted: live.length, reimbursed: live.filter(e=>e.status==='Approved').length,
      pending: live.filter(e=>e.status!=='Approved'&&e.status!=='Rejected').length,
      totalHistorical: historical.reduce((s,r)=>s+Number(r.TotalAmount||0),0),
    },
    expenses: all,
    forecast,
    categoryAnalytics: catAnalytics,
    monthlyTrend: buildMonthlyTrend([...historical,...live]),
    spendScore: buildSpendScore(catAnalytics),
    rewards: live.filter(e=>e.rewardsEligible).map(e=>({ id:e.id, title:`${e.title} under budget`, points:50 })),
  });
});

/* ── Manager dashboard ── */
app.get('/api/dashboard/manager/:managerId', async (req, res) => {
  const managerId = Number(req.params.managerId);
  const historical = readHistoricalRows()
    .filter(r => Number(r.ManagerID) === managerId).slice(0, 20)
    .map(r => ({ id:`H-${r.ExpenseID}`, employeeId:Number(r.EmployeeID), employeeName:r.EmployeeName, department:r.Department,
      title:r.BusinessPurpose, expenseType:r.ExpenseType,
      baseAmount:Number(r.Amount||0), taxAmount:Number(r.GSTAmount||0), totalAmount:Number(r.TotalAmount||0),
      currency:r.Currency, status:r.ApprovalStatus, billVoucherNumber:r.ExpenseReportID, source:'historical' }));
  const live = readStore().expenses.filter(e=>Number(e.managerId)===managerId).map(e=>({...e,source:'live'}));
  const queue = [...live, ...historical];

  const catAnalytics = groupCategoryAnalytics(queue);
  const forecast     = await fetchForecast({ scope:'manager', managerId, budget:1500000, records:queue });

  res.json({
    queue,
    metrics: {
      pendingApprovals:   queue.filter(e=>e.status==='Pending_Manager').length,
      submittedThisMonth: queue.length,
      policyFlags:        queue.filter(e=>e.totalAmount>e.baseAmount*1.15).length,
    },
    forecast,
    categoryAnalytics: catAnalytics,
    monthlyTrend: buildMonthlyTrend(queue),
    spendScore: buildSpendScore(catAnalytics),
  });
});

/* ── Submit expense ── */
app.post('/api/expenses', async (req, res) => {
  const user = lookupUser(String(req.body.email||'').toLowerCase());
  if (!user || user.role !== 'employee') return res.status(400).json({ error: 'Only employees may submit expenses.' });

  const store = readStore();
  if (req.body.bankAccount) store.bankAccounts[String(user.employeeId)] = req.body.bankAccount;
  const expense = makeStoredExpense(req.body, user);
  store.expenses.unshift(expense);
  store.alerts.unshift({ id:`ALT-${Date.now()}`, employeeId:user.employeeId,
    message:`${expense.title} submitted → manager ${user.managerId}`,
    channels:['sms','email'], timestamp:expense.submittedAt });
  writeStore(store);

  const mlResult = await fetchForecast({ scope:'employee', employeeId:user.employeeId,
    budget:Number(req.body.budgetAllocated)*12,
    records:[...readHistoricalRows().filter(r=>Number(r.EmployeeID)===user.employeeId), expense] });

  res.json({ expense, mlResult, notificationStatus:'SMS and email confirmations queued.' });
});

/* ── Manager decision (approve / reject) → triggers XGBoost retrain ── */
app.patch('/api/expenses/:expenseId/decision', async (req, res) => {
  const { expenseId } = req.params;
  const { status }    = req.body;
  if (!['Pending_Finance','Approved','Rejected'].includes(status))
    return res.status(400).json({ error: 'Invalid status.' });

  const store   = readStore();
  const expense = store.expenses.find(e => e.id === expenseId);
  if (!expense) return res.status(404).json({ error: 'Expense not found.' });

  expense.status    = status;
  expense.updatedAt = new Date().toISOString();
  expense.alertTrail.push({ channel:'email', message:`Status updated to ${status}`, timestamp:expense.updatedAt });
  writeStore(store);

  // Trigger XGBoost retrain in background with updated approved expenses
  const approvedRecords = store.expenses.filter(e => e.status === 'Approved');
  triggerRetrain(approvedRecords).catch(() => {});

  // Re-compute forecast for the employee
  const updatedForecast = await fetchForecast({
    scope: 'employee', employeeId: expense.employeeId, budget: 300000,
    records: [...readHistoricalRows().filter(r=>Number(r.EmployeeID)===expense.employeeId), ...store.expenses.filter(e=>Number(e.employeeId)===expense.employeeId)],
  });

  res.json({ success: true, expense, updatedForecast });
});

const PORT = 5000;
app.listen(PORT, () => {
  ensureStore();
  console.log(`[ExpenseFlow Backend] Running on port ${PORT}`);
});
