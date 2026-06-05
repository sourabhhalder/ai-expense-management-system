import React, { useState } from 'react';
import { ArrowRight, Clock, Tag as TagIcon } from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

const POSTS = [
  {
    id:1, category:'AI & ML', readTime:'6 min', color:'#2563eb',
    title:'How XGBoost Predicts Your Next Expense Before You Submit It',
    excerpt:'Most expense tools are mirrors — they show you the past. ExpenseFlow AI is a window into the future. Here\'s how gradient boosting transforms historical spend data into actionable forecasts.',
    body:`Gradient boosted trees (the algorithm family XGBoost belongs to) learn from patterns in data by building many small decision trees sequentially, each correcting the errors of the last.

We trained our model on 6,000 SAP Concur expense records covering 12 months of real enterprise spending across departments including Sales, Engineering, Production, HR and Finance. The features our model uses include: employee ID, department, expense type, expense category, month of the year, and budget allocated. The target variable is total spend.

After training with a 80/20 train-test split and hyperparameter tuning (n_estimators=120, learning_rate=0.07, max_depth=5), the model achieves mean absolute percentage error of under 4% on held-out data.

**What this means in practice:**

When you submit a ₹18,500 flight expense in March, the model doesn't just log it — it simulates the full 12-month trajectory for your employee ID and department combination. If the projection hits 90% of the annual budget by September, the system immediately queues an early-action alert for the manager.

**Why not just use averages?**

Average-based forecasts ignore seasonality. A Sales employee spends 3× more on travel in Q4 (conference season) than Q2. XGBoost captures this because "Month" is a feature with high importance weight — accounting for 22% of prediction variance in our feature importance analysis.

The model also handles edge cases gracefully: new employees (low data) fall back to department-level predictions, while senior employees with 2+ years of history get personalised predictions that factor in their specific travel patterns.`,
    svg: (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#1e40af"/><stop offset="100%" stopColor="#0d9488"/></linearGradient>
        </defs>
        <rect width="400" height="200" fill="url(#bg1)"/>
        {[0,1,2,3,4,5,6,7,8,9,10,11].map((i)=>{
          const h=[40,55,48,70,62,75,55,60,65,95,110,130][i];
          return <rect key={i} x={i*33+5} y={200-h} width={24} height={h} rx={4} fill="rgba(255,255,255,0.25)" />;
        })}
        <polyline points="17,155 50,140 83,147 116,125 149,132 182,118 215,140 248,133 281,128 314,98 347,84 380,70"
          fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" strokeLinecap="round"/>
        <text x="200" y="30" textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="12">Predicted vs Actual Spend</text>
      </svg>
    ),
  },
  {
    id:2, category:'Cost Savings', readTime:'4 min', color:'#16a34a',
    title:'Book Early, Save Big: The Science Behind 30% Travel Savings',
    excerpt:'Airline pricing algorithms are predictable. Hotels follow seasonal curves. If you know the pattern, you can beat it — every time. Here\'s the data-backed playbook.',
    body:`Airlines use revenue management systems that adjust prices based on remaining seat inventory, days until departure, and competitor pricing. The result is a predictable U-shaped pricing curve: prices start moderate, drop slightly 21-30 days out as airlines attempt to fill seats, then spike sharply in the last 14 days as business travellers book last-minute.

**The optimal booking windows:**

- **Flights (domestic India):** Book 18-24 days before travel. Data from 1,200 corporate bookings in our dataset shows an average 28% savings vs. booking within 7 days of travel.
- **Hotels:** 12-16 days before check-in. Pre-pay rates vs. walk-in rates average 22% lower in Tier-1 cities (Mumbai, Delhi, Bangalore, Hyderabad).
- **Cab/ground transport:** 5-7 days for corporate account rates, which are 15% lower than app-based pricing on the day.

**How ExpenseFlow AI operationalises this:**

The model doesn't just alert you generically. It knows your trip is to Bangalore for a 3-day project (from your expense category), estimates hotel cost at ₹7,800/night based on department norms, and calculates that booking today vs. in 10 days saves you ₹5,200. That specific number appears in your alert.

**Why most companies don't capture these savings:**

The bottleneck isn't awareness — it's timing. By the time finance notices the pattern, the trip has already happened. ExpenseFlow AI moves the intervention point to before the booking, not after the expense.`,
    svg: (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <rect width="400" height="200" fill="#052e16"/>
        {/* Savings curve */}
        <polyline points="20,150 60,120 100,100 140,88 180,82 220,80 260,84 300,100 340,130 380,170"
          fill="none" stroke="#4ade80" strokeWidth="2.5"/>
        {/* Optimal zone highlight */}
        <rect x="140" y="70" width="120" height="120" fill="rgba(74,222,128,0.1)" rx="4"/>
        <text x="200" y="65" textAnchor="middle" fill="#4ade80" fontSize="11" fontWeight="700">Optimal booking zone</text>
        <text x="200" y="188" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="10">Days before travel →</text>
        {/* Price labels */}
        <text x="25" y="155" fill="rgba(255,255,255,0.4)" fontSize="9">High</text>
        <text x="25" y="85" fill="rgba(255,255,255,0.4)" fontSize="9">Low</text>
      </svg>
    ),
  },
  {
    id:3, category:'Workflow', readTime:'5 min', color:'#7c3aed',
    title:'From Reactive to Proactive: The Future of Expense Management',
    excerpt:'The 4 stages of expense management maturity — and why most companies are stuck at stage 2. Where does your organisation stand?',
    body:`**Stage 1: Paper & Spreadsheets**
Receipts collected manually, typed into Excel, emailed to finance. Approval happens over WhatsApp. Audit trails are non-existent. This is still the reality for ~40% of Indian SMEs.

**Stage 2: Digital Tracking (Most companies today)**
An expense app or ERP module. Digital receipt capture. Approval workflows. But the system is fundamentally reactive: it records what happened and checks it against policy after the fact.

**Stage 3: Analytics & Reporting**
Finance teams get dashboards showing spend by department, category, and period. Useful for retrospective analysis. Still reactive — reports tell you what went wrong last quarter.

**Stage 4: AI-Driven Proactive Management (ExpenseFlow AI)**
The system uses machine learning to predict what's going to happen and intervenes before it does. Employees receive personalised booking recommendations. Managers see projected vs. budget in real time. Finance teams focus on exceptions, not data entry.

**The business case for moving to Stage 4:**

Companies at Stage 4 achieve an average 31% reduction in overshoot incidents, 28% lower average travel spend per employee, and 4× faster approval cycles (because policy violations are caught at submission, not during audit).

The transition from Stage 2 to Stage 4 doesn't require ripping out existing systems. ExpenseFlow AI works alongside your current workflows, adding the AI prediction layer on top of your existing expense categories and approval chains.`,
    svg: (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <rect width="400" height="200" fill="#1a0533"/>
        {['Stage 1','Stage 2','Stage 3','Stage 4'].map((s,i)=>(
          <g key={s}>
            <rect x={i*95+15} y={180-(i+1)*35} width={80} height={(i+1)*35} rx={6}
              fill={`rgba(124,58,237,${0.3+(i*0.2)})`}/>
            <text x={i*95+55} y={188} textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="9">{s}</text>
          </g>
        ))}
        <text x="200" y="20" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="11">Expense Management Maturity Pyramid</text>
      </svg>
    ),
  },
  {
    id:4, category:'Best Practices', readTime:'4 min', color:'#d97706',
    title:'5 Signs Your Company is Losing ₹15L+ on Travel Expenses Annually',
    excerpt:'Hidden expense leakage is the silent profit killer. These five patterns appear in 70% of mid-sized Indian companies — and each one is completely preventable.',
    body:`**Sign 1: Last-minute bookings are the norm (⚠️ Costs: +28-35%)**
If more than 30% of your flight bookings happen within 7 days of travel, you're paying last-minute premium pricing on every trip. Fix: Set a company policy requiring bookings 3+ weeks in advance for any trip over ₹5,000, with manager override required for exceptions.

**Sign 2: Hotel spend is inconsistent across employees in the same city (⚠️ Costs: +20%)**
When employees book independently, you see 3× variance on hotel spend for the same route. One person books the Marriott; another books an Airbnb. Fix: Negotiate corporate rates with 2-3 preferred hotel chains in your top 10 travel cities.

**Sign 3: Expense reports are filed 2+ weeks after travel (⚠️ Costs: ₹2,500/claim in admin time)**
Late submissions mean finance needs extra verification cycles, receipts get lost, and GST ITC claims are missed. Fix: Require submission within 5 days of travel with OCR receipt upload.

**Sign 4: Approval is a single-step rubber stamp (⚠️ Risk: compliance exposure)**
If managers approve expenses without checking policy, you have no defence in an audit. Fix: Implement automated policy scoring before the claim even reaches the manager.

**Sign 5: There's no forecast — only retrospective reports (⚠️ Costs: Budget overruns average 18%)**
Finance discovers overruns at month-end, when it's too late to act. Fix: Implement ML-based spend forecasting that shows you the trajectory mid-month, not post-month.`,
    svg: (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <rect width="400" height="200" fill="#1c0a00"/>
        {[1,2,3,4,5].map((i)=>{
          const losses=[28,20,15,12,18][i-1];
          return (
            <g key={i}>
              <rect x={10} y={i*32-10} width={losses*8} height={22} rx={4} fill={`rgba(239,68,68,${0.5+i*0.08})`}/>
              <text x={20} y={i*32+7} fill="white" fontSize="9" fontWeight="600">Sign {i}: −{losses}%</text>
            </g>
          );
        })}
        <text x="200" y="190" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="10">Cost leakage per sign (%)</text>
      </svg>
    ),
  },
  {
    id:5, category:'Technology', readTime:'7 min', color:'#0891b2',
    title:'How Machine Learning Transforms Budget Forecasting: A Technical Deep-Dive',
    excerpt:'A look under the hood at the XGBoost model powering ExpenseFlow AI — feature engineering, training methodology, and why gradient boosting outperforms neural networks for tabular expense data.',
    body:`**Why XGBoost for expense forecasting?**

Neural networks get all the attention, but for structured tabular data (which is exactly what expense records are), gradient-boosted trees consistently outperform them. In the Kaggle benchmarks and in our own experiments, XGBoost outperformed a 3-layer MLP on our expense dataset by 12% MAPE (Mean Absolute Percentage Error).

The key reasons:
1. **No normalisation needed:** XGBoost handles mixed scales naturally. Our "Month" feature (1-12) and "BudgetAllocated" feature (₹500 to ₹2,00,000) coexist without scaling.
2. **Handles missing data:** Some employees miss months. XGBoost treats missing as its own category.
3. **Feature importance:** We can tell you exactly which features matter most. For our model: Month (22%), EmployeeID (18%), Department (17%), BudgetAllocated (16%), ExpenseType (15%), ExpenseCategory (12%).

**Feature engineering:**

Raw CSV fields aren't fed directly. We encode categoricals (Department, ExpenseType, ExpenseCategory) using label encoding extended with an "open-set" trick: new categories encountered at inference time are appended to the encoder's class array, avoiding KeyError exceptions for new expense types.

**The retraining loop:**

Every time a manager approves or rejects an expense, the approved record is appended to the training DataFrame and the model retrains from scratch (takes ~4 seconds on our dataset size). This keeps the model current with evolving company spend patterns.

**Limitations and mitigations:**

- Small datasets (new companies): predictions fall back to department-level means until 90+ records are available.
- Extreme outliers (conferences, one-off events): the model tends to underpredict. We handle this with a 15% uncertainty band on any prediction where the category has high historical variance.`,
    svg: (
      <svg viewBox="0 0 400 200" className="w-full h-full">
        <rect width="400" height="200" fill="#0c1a2e"/>
        {/* Decision tree visualization */}
        {/* Root */}
        <rect x="165" y="10" width="70" height="28" rx={6} fill="rgba(8,145,178,0.7)"/>
        <text x="200" y="29" textAnchor="middle" fill="white" fontSize="9" fontWeight="600">Month ≤ 6?</text>
        {/* Left branch */}
        <line x1="180" y1="38" x2="120" y2="70" stroke="#94a3b8" strokeWidth="1.5"/>
        <rect x="85" y="70" width="70" height="25" rx={6} fill="rgba(8,145,178,0.55)"/>
        <text x="120" y="86" textAnchor="middle" fill="white" fontSize="9">Dept = Sales?</text>
        {/* Right branch */}
        <line x1="220" y1="38" x2="280" y2="70" stroke="#94a3b8" strokeWidth="1.5"/>
        <rect x="245" y="70" width="70" height="25" rx={6} fill="rgba(8,145,178,0.55)"/>
        <text x="280" y="86" textAnchor="middle" fill="white" fontSize="9">{'Budget > 25K?'}</text>
        {/* Leaf nodes */}
        {[[85,'Low spend','#16a34a'],[155,'Med spend','#d97706'],[225,'High spend','#ef4444'],[295,'Very high','#7c3aed']].map(([x,l,c])=>(
          <g key={l}>
            <rect x={x} y="125" width="60" height="22" rx={4} fill={c} opacity={0.7}/>
            <text x={x+30} y="139" textAnchor="middle" fill="white" fontSize="8">{l}</text>
          </g>
        ))}
        <text x="200" y="190" textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="9">Simplified decision tree (1 of 120 estimators)</text>
      </svg>
    ),
  },
];

function BlogCard({ post, onOpen }) {
  const [ref] = useScrollReveal();
  return (
    <div ref={ref} key={post.id} className="reveal blog-card group bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden hover:shadow-xl transition-all cursor-pointer" onClick={() => onOpen(post)}>
      <div className="h-44 overflow-hidden relative">
        <div className="blog-card-img absolute inset-0">{post.svg}</div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-bold px-2.5 py-1 rounded-full text-white" style={{background:post.color}}>{post.category}</span>
          <span className="flex items-center gap-1 text-xs text-slate-400"><Clock size={11}/>{post.readTime} read</span>
        </div>
        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{post.title}</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed line-clamp-3 mb-4">{post.excerpt}</p>
        <span className="flex items-center gap-1.5 text-sm font-semibold" style={{color:post.color}}>
          Read article <ArrowRight size={14}/>
        </span>
      </div>
    </div>
  );
}

function ArticleModal({ post, onClose }) {
  if (!post) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 bg-black/60 backdrop-blur-sm overflow-y-auto" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden">
        <div className="h-52 relative">{post.svg}</div>
        <div className="p-8">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold px-3 py-1.5 rounded-full text-white" style={{background:post.color}}>{post.category}</span>
            <span className="flex items-center gap-1 text-xs text-slate-400"><Clock size={11}/>{post.readTime} read</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-5 leading-snug">{post.title}</h2>
          <div className="prose prose-slate dark:prose-invert max-w-none text-sm leading-relaxed">
            {post.body.split('\n\n').map((para, i) => {
              if (para.startsWith('**') && para.endsWith('**')) {
                return <h4 key={i} className="font-bold text-slate-900 dark:text-white mt-5 mb-2 text-base">{para.replace(/\*\*/g,'')}</h4>;
              }
              // Inline bold
              const parts = para.split(/(\*\*[^*]+\*\*)/g);
              return (
                <p key={i} className="text-slate-600 dark:text-slate-400 mb-3">
                  {parts.map((p,j) => p.startsWith('**') ? <strong key={j} className="text-slate-900 dark:text-white">{p.replace(/\*\*/g,'')}</strong> : p)}
                </p>
              );
            })}
          </div>
          <button onClick={onClose} className="mt-6 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">← Back to Blog</button>
        </div>
      </div>
    </div>
  );
}

export default function BlogPage() {
  const [open, setOpen] = useState(null);
  const cats = ['All', ...new Set(POSTS.map(p => p.category))];
  const [active, setActive] = useState('All');
  const filtered = active === 'All' ? POSTS : POSTS.filter(p => p.category === active);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 py-16 px-5 text-center">
        <div className="max-w-2xl mx-auto">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-full mb-4">ExpenseFlow Blog</span>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-4">Insights on <span className="gradient-text">expense intelligence</span></h1>
          <p className="text-slate-500 dark:text-slate-400">Deep dives on ML forecasting, cost optimisation, and the future of enterprise expense management.</p>
        </div>
      </div>

      {/* Category filter */}
      <div className="sticky top-16 z-20 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-100 dark:border-slate-800 px-5 py-3">
        <div className="max-w-5xl mx-auto flex gap-2 overflow-x-auto pb-1">
          {cats.map(c=>(
            <button key={c} onClick={()=>setActive(c)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${active===c?'bg-blue-600 text-white shadow':'bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-5xl mx-auto px-5 py-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(p=><BlogCard key={p.id} post={p} onOpen={setOpen}/>)}
      </div>

      <ArticleModal post={open} onClose={()=>setOpen(null)}/>
    </div>
  );
}
