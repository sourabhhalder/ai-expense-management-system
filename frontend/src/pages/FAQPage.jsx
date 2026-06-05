import React, { useState } from 'react';
import { ChevronDown, MessageCircle, Search } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const FAQS = [
  {
    category: 'Getting Started',
    items: [
      { q:'What is ExpenseFlow AI?', a:'ExpenseFlow AI is an enterprise expense management platform powered by XGBoost machine learning. Unlike traditional tools that simply track past expenses, it predicts future spending, sends proactive alerts before budget overruns happen, and provides personalised cost-reduction recommendations — like booking flights 3 weeks early to save 28%.' },
      { q:'Who can use ExpenseFlow AI?', a:'Any employee or manager in an organisation. Employees submit expense claims (with OCR receipt scanning and India map location). Managers approve or reject claims, view their team\'s AI-predicted spend, and receive early-action alerts. Finance administrators have access to full analytics dashboards.' },
      { q:'How do I sign in for the first time?', a:'Your IT or finance administrator will provide your login credentials. Use your company email (in the format ID@company.com) and the password provided. If you\'ve forgotten your credentials, contact your system administrator.' },
      { q:'Is there a mobile app?', a:'ExpenseFlow AI is a fully responsive Progressive Web App. It works on any modern browser on iOS, Android, tablets and desktops — no app store download needed. For best performance, use Chrome or Safari on mobile.' },
    ],
  },
  {
    category: 'Submitting Expenses',
    items: [
      { q:'What expense types can I submit?', a:'Flight, Hotel, Meals, Ground Transport, Office Supplies, and Training. Each has its own budget parameters and AI-optimised booking recommendations. The system auto-categorises based on the expense type you select.' },
      { q:'How does OCR receipt upload work?', a:'Click "OCR Receipt" in the expense form, then drag-and-drop or browse to upload your receipt image (PNG, JPG, JPEG). The AI extracts vendor name, amount, tax and date automatically and fills the form. Review the extracted values before submitting — OCR is ~92% accurate on clear photos.' },
      { q:'Can I set my expense location on a map?', a:'Yes. Click "Map Location" to open an interactive India map. Click anywhere to drop a pin — the system reverse-geocodes the location to a readable address (City, State) using Nominatim/OpenStreetMap and fills the location field automatically.' },
      { q:'What happens after I submit an expense?', a:'Your expense goes to your assigned manager\'s approval queue. You receive an email and SMS confirmation. The XGBoost model simultaneously runs a forecast to check if this expense pushes your annual trajectory toward a budget overrun — if so, your manager also receives an alert.' },
      { q:'Can I edit or withdraw a submitted expense?', a:'Expenses in "Pending Manager" status can be withdrawn and resubmitted. Once approved and moved to "Pending Finance", editing requires a finance administrator to reverse the approval. Contact your manager if you need to make changes to an already-approved expense.' },
    ],
  },
  {
    category: 'Approvals & Workflow',
    items: [
      { q:'How does the approval workflow work?', a:'Expenses flow through two stages: Manager Approval (Pending_Manager → Pending_Finance) and Finance Approval (Pending_Finance → Approved). Managers see all submissions from their direct reports. They can approve or reject with one click. Each decision triggers an XGBoost model refresh.' },
      { q:'What happens when I approve an expense as a manager?', a:'When you approve, three things happen simultaneously: (1) the expense status moves to Pending_Finance, (2) the employee and finance team receive a notification, and (3) the approved record is appended to the XGBoost training dataset and the model retrains — keeping forecasts current with real approved spend.' },
      { q:'Why is my approval notification showing a high number?', a:'The badge count on your "Approvals" tab shows all expenses with "Pending_Manager" status. This includes both newly submitted expenses and any that have been re-submitted after a previous rejection. Log in to the Approvals tab to review and clear them.' },
      { q:'Can a manager approve their own expenses?', a:'No. The system enforces separation of duties — managers cannot be the approver for their own submissions. If a manager submits an expense, it routes to their skip-level manager. If no skip-level is configured, it routes to the finance administrator.' },
    ],
  },
  {
    category: 'AI Predictions & Savings',
    items: [
      { q:'How accurate are the AI expense predictions?', a:'Our XGBoost model achieves a Mean Absolute Percentage Error (MAPE) of under 4% on held-out test data — meaning predictions are within ±4% of actual spend in 80%+ of cases. Accuracy improves with more historical data; employees with 6+ months of history see sub-2% MAPE.' },
      { q:'What is the "AI Predictions" dashboard?', a:'The AI Predictions tab (in your dashboard) shows your personal forecast: projected annual spend vs. budget, month-by-month trajectory, savings opportunities (e.g., "Book your next flight 3 weeks early to save ₹6,500"), and early-action alerts ranked by financial impact.' },
      { q:'How exactly do early booking alerts save me money?', a:'The model projects your travel calendar based on historical patterns and upcoming approved expenses. If it detects you\'ll need a flight or hotel in the next 4 weeks, it calculates the saving from booking today vs. in 7-10 days using real fare curve data. The alert shows the exact amount: "Book Mumbai-Delhi flight now → save ₹4,200 vs. next week\'s price."' },
      { q:'How often does the XGBoost model update?', a:'The model retrains every time a manager approves or rejects an expense, plus a full daily batch retrain at midnight. This ensures predictions reflect the latest spending patterns — important for catching seasonal shifts (e.g., conference season in Q4).' },
      { q:'What is the "Spend vs Budget" speedometer?', a:'It\'s a visual indicator of how much of your allocated budget you\'ve consumed to date. Green (0–50%) = on track, Amber (50–80%) = monitor closely, Red (80–100%) = intervention needed. The AI fires early-action alerts before you enter the red zone.' },
    ],
  },
  {
    category: 'Security & Data',
    items: [
      { q:'Is my expense data secure?', a:'All authentication uses JWT (JSON Web Tokens) with a 12-hour expiry. Expense data is stored server-side in a secured JSON store. Passwords are hashed. The application enforces role-based access control: employees can only see their own expenses, managers can only see their direct reports.' },
      { q:'Who can see my submitted expenses?', a:'Only you, your assigned manager, and finance administrators. Managers cannot see expenses belonging to other managers\' teams. The system never exposes salary-linked data or personal financial information beyond the expense claim itself.' },
    ],
  },
  {
    category: 'Technical & Support',
    items: [
      { q:'What browsers are supported?', a:'Chrome 95+, Firefox 94+, Safari 16+, Edge 95+. The application uses modern CSS features (Tailwind v4, CSS nesting) and requires a browser released after October 2022. Internet Explorer is not supported.' },
      { q:'The map isn\'t loading — what should I check?', a:'The India map uses OpenStreetMap tiles which require an internet connection. If tiles aren\'t loading, check your network connectivity. If you\'re behind a corporate proxy, ensure openstreetmap.org and nominatim.openstreetmap.org are whitelisted. The location field can always be filled manually if the map is unavailable.' },
      { q:'OCR isn\'t extracting the right amounts — what do I do?', a:'OCR accuracy depends on photo quality. For best results: (1) ensure good lighting with no shadows, (2) hold the camera parallel to the receipt, (3) make sure the full receipt is in frame. If OCR fails, the form stays blank and you can fill it manually. Always review extracted values before submitting.' },
      { q:'Who do I contact for technical support?', a:'For technical issues, contact your IT helpdesk or finance system administrator. For questions about a specific expense claim, contact your direct manager. For policy questions (what can be claimed, per-diem limits), refer to your company\'s travel and expense policy document.' },
    ],
  },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-b border-slate-100 dark:border-slate-800 last:border-0 ${open?'bg-blue-50/30 dark:bg-blue-900/10':''} transition-colors`}>
      <button
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
        onClick={() => setOpen(v => !v)}
      >
        <span className={`font-semibold text-sm leading-snug ${open?'text-blue-700 dark:text-blue-300':'text-slate-900 dark:text-white'}`}>{q}</span>
        <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform duration-300 ${open?'rotate-180 text-blue-500':''}`}/>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open?'max-h-96 pb-4':'max-h-0'}`}>
        <p className="px-5 text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

function CatSection({ cat }) {
  const [ref] = useScrollReveal();
  return (
    <div ref={ref} className="reveal bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800">
        <h2 className="font-bold text-slate-800 dark:text-white text-base">{cat.category}</h2>
      </div>
      {cat.items.map(item => <FAQItem key={item.q} q={item.q} a={item.a}/>)}
    </div>
  );
}

export default function FAQPage() {
  const [search, setSearch] = useState('');

  const filtered = FAQS.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      !search || item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 py-16 px-5 text-center">
        <div className="max-w-2xl mx-auto">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-3 py-1.5 rounded-full mb-4">Help Centre</span>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Frequently Asked<br/><span className="gradient-text">Questions</span></h1>
          <p className="text-slate-500 dark:text-slate-400 mb-7">Everything you need to know about ExpenseFlow AI.</p>
          <div className="relative max-w-md mx-auto">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
            <input
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Search questions…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* FAQ grid */}
      <div className="max-w-3xl mx-auto px-5 py-12 space-y-5">
        {filtered.length > 0
          ? filtered.map(cat => <CatSection key={cat.category} cat={cat}/>)
          : (
            <div className="text-center py-16">
              <MessageCircle size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-4"/>
              <p className="text-slate-500 dark:text-slate-400">No questions match your search. Try different keywords.</p>
            </div>
          )
        }
      </div>

      {/* Still have questions */}
      <div className="max-w-2xl mx-auto px-5 pb-16 text-center">
        <div className="bg-gradient-to-br from-blue-50 to-teal-50 dark:from-blue-900/20 dark:to-teal-900/20 border border-blue-100 dark:border-blue-800 rounded-2xl p-8">
          <MessageCircle size={32} className="mx-auto text-blue-600 dark:text-blue-400 mb-3"/>
          <h3 className="font-bold text-slate-900 dark:text-white text-lg mb-2">Still have questions?</h3>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-5">Contact your system administrator or visit the About page to learn how the AI engine works.</p>
        </div>
      </div>
    </div>
  );
}
