import React, {
  lazy, Suspense, useCallback, useEffect, useMemo, useState,
} from 'react';
import axios from 'axios';
import {
  ArrowRight, BarChart3, Bell, Brain, Briefcase, Car, CheckCircle2,
  CreditCard, FileSpreadsheet, GraduationCap, Hotel, Layers3, LogOut,
  MapPin, Moon, Package, Receipt, ShieldCheck, Sun, Ticket,
  TrendingUp, Upload, Users, UtensilsCrossed, Wallet, X,
} from 'lucide-react';
import {
  Area, Bar, BarChart, CartesianGrid, Cell, ComposedChart,
  Legend, Line, Pie, PieChart, PolarAngleAxis, RadialBar,
  RadialBarChart, ReferenceArea, ReferenceLine, ResponsiveContainer,
  Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
} from 'recharts';

import LocationMap       from './components/LocationMap';
import OCRUpload         from './components/OCRUpload';
import XGBoostPrediction from './components/XGBoostPrediction';

/* ── Lazy-loaded top-level pages ── */
const LandingPage = lazy(() => import('./pages/LandingPage'));
const AboutPage   = lazy(() => import('./pages/AboutPage'));
const BlogPage    = lazy(() => import('./pages/BlogPage'));
const FAQPage     = lazy(() => import('./pages/FAQPage'));

/* ── Suspense fallback ── */
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-teal-600 animate-pulse"/>
        <p className="text-slate-400 text-sm animate-pulse">Loading…</p>
      </div>
    </div>
  );
}

import './App.css';

/* ─────────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────────── */
const API = 'http://localhost:5000/api';

const EXPENSE_TYPES = [
  { key:'Flight',           icon:Ticket,          color:'#2563eb', budget:80000 },
  { key:'Hotel',            icon:Hotel,           color:'#0f766e', budget:70000 },
  { key:'Meals',            icon:UtensilsCrossed, color:'#d97706', budget:40000 },
  { key:'Ground Transport', icon:Car,             color:'#7c3aed', budget:25000 },
  { key:'Office Supplies',  icon:Package,         color:'#0891b2', budget:20000 },
  { key:'Training',         icon:GraduationCap,   color:'#be185d', budget:45000 },
];

const SCATTER_COLORS = ['#2563eb','#0f766e','#d97706','#7c3aed','#0891b2','#be185d','#dc2626','#16a34a'];

const DEMO_MONTHLY = [
  {month:'Jan',total:185000,budget:280000,open:42000,close:48000,high:54000,low:38000},
  {month:'Feb',total:210000,budget:280000,open:48000,close:43000,high:56000,low:40000},
  {month:'Mar',total:198000,budget:280000,open:43000,close:51000,high:58000,low:39000},
  {month:'Apr',total:265000,budget:280000,open:51000,close:62000,high:68000,low:49000},
  {month:'May',total:248000,budget:280000,open:62000,close:55000,high:67000,low:52000},
  {month:'Jun',total:272000,budget:280000,open:55000,close:67000,high:72000,low:53000},
  {month:'Jul',total:220000,budget:280000,open:67000,close:54000,high:70000,low:51000},
  {month:'Aug',total:205000,budget:280000,open:54000,close:58000,high:63000,low:50000},
  {month:'Sep',total:238000,budget:280000,open:58000,close:64000,high:70000,low:55000},
  {month:'Oct',total:310000,budget:280000,open:64000,close:78000,high:86000,low:61000},
  {month:'Nov',total:342000,budget:280000,open:78000,close:86000,high:94000,low:75000},
  {month:'Dec',total:389000,budget:280000,open:86000,close:96000,high:104000,low:82000},
];

const DEMO_SCATTER=[{dept:'Sales',x:320000,y:284000,z:12},{dept:'Engineering',x:200000,y:195000,z:8},{dept:'Marketing',x:290000,y:312000,z:15},{dept:'Operations',x:180000,y:156000,z:7},{dept:'HR',x:120000,y:98000,z:5},{dept:'Finance',x:160000,y:142000,z:6},{dept:'Production',x:400000,y:428000,z:18},{dept:'IT',x:260000,y:267000,z:11}];

const DEMO_EXPENSES=[
  {id:'EXP-1',title:'Mumbai sales travel',expenseType:'Flight',totalAmount:19380,baseAmount:16420,taxAmount:2960,budgetAllocated:22000,currency:'INR',status:'Pending_Manager',billVoucherNumber:'BV-10021',employeeId:1019,employeeName:'Employee 1019',managerId:9003,month:3},
  {id:'EXP-2',title:'Pune hotel stay',expenseType:'Hotel',totalAmount:14480,baseAmount:12270,taxAmount:2210,budgetAllocated:17000,currency:'INR',status:'Approved',billVoucherNumber:'BV-10018',employeeId:1019,employeeName:'Employee 1019',managerId:9003,month:3},
  {id:'EXP-3',title:'Team dinner',expenseType:'Meals',totalAmount:6280,baseAmount:5320,taxAmount:960,budgetAllocated:7200,currency:'INR',status:'Pending_Finance',billVoucherNumber:'BV-10031',employeeId:1007,employeeName:'Employee 1007',managerId:9007,month:4},
  {id:'EXP-4',title:'Cab to airport',expenseType:'Ground Transport',totalAmount:1850,baseAmount:1580,taxAmount:270,budgetAllocated:2000,currency:'INR',status:'Approved',billVoucherNumber:'BV-10044',employeeId:1019,employeeName:'Employee 1019',managerId:9003,month:3},
  {id:'EXP-5',title:'React certification',expenseType:'Training',totalAmount:28000,baseAmount:23730,taxAmount:4270,budgetAllocated:30000,currency:'INR',status:'Approved',billVoucherNumber:'BV-10052',employeeId:1019,employeeName:'Employee 1019',managerId:9003,month:2},
  {id:'EXP-6',title:'Printer cartridges',expenseType:'Office Supplies',totalAmount:3200,baseAmount:2712,taxAmount:488,budgetAllocated:5000,currency:'INR',status:'Approved',billVoucherNumber:'BV-10067',employeeId:1007,employeeName:'Employee 1007',managerId:9007,month:4},
];

const initialForm={title:'',expenseType:'Flight',expenseCategory:'Travel',businessPurpose:'',month:new Date().getMonth()+1,budgetAllocated:25000,baseAmount:'',taxAmount:'',currency:'INR',billVoucherNumber:'',vendorName:'',location:'',bankAccount:{bankName:'',accountNumber:''}};

/* ─────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────── */
const money=(v,cur='INR')=>new Intl.NumberFormat('en-IN',{style:'currency',currency:cur,maximumFractionDigits:0}).format(Number(v||0));
const pct=(a,b)=>b?Math.min(100,Math.round((a/b)*100)):0;

function isValidEmail(email){
  const e=email.trim().toLowerCase();
  if(e==='admin@company.com') return true;
  const m=e.match(/^(\d+)@company\.com$/);
  if(!m) return false;
  const id=Number(m[1]);
  return (id>=1001&&id<=1110)||(id>=9001&&id<=9008);
}
function buildDemoUser(email){
  const e=email.trim().toLowerCase();
  if(e==='admin@company.com') return {email:e,role:'manager',name:'Admin',employeeId:9999,department:'Management',managerId:9999};
  const id=Number(e.split('@')[0]);
  const isMgr=id>=9001&&id<=9008;
  return {email:e,role:isMgr?'manager':'employee',name:isMgr?`Manager ${id}`:`Employee ${id}`,employeeId:id,department:isMgr?'Management':'Operations',managerId:isMgr?id:9001};
}
function matchesType(t,key){
  const s=String(t||'').toLowerCase();
  if(key==='Meals') return s.includes('meal')||s.includes('food')||s.includes('dining');
  if(key==='Ground Transport') return s.includes('ground')||s.includes('cab')||s.includes('taxi')||s.includes('transport');
  if(key==='Office Supplies') return s.includes('office')||s.includes('supplies')||s.includes('stationery');
  if(key==='Training') return s.includes('training')||s.includes('course')||s.includes('certif');
  return s.includes(key.toLowerCase());
}
function getLocalExpenses(){try{return JSON.parse(localStorage.getItem('ef-exp'))||DEMO_EXPENSES;}catch{return DEMO_EXPENSES;}}
function setLocalExpenses(e){localStorage.setItem('ef-exp',JSON.stringify(e));}
function buildCatAnalytics(expenses){
  const src=expenses.length?expenses:DEMO_EXPENSES;
  return EXPENSE_TYPES.map(item=>{
    const m=src.filter(e=>matchesType(e.expenseType,item.key));
    const actual=m.reduce((s,e)=>s+Number(e.totalAmount||0),0);
    const budget=m.length?m.reduce((s,e)=>s+Number(e.budgetAllocated||0),0):item.budget;
    return {...item,actual,budget,variance:actual-budget};
  });
}
function buildMonthlyTrend(expenses){
  const base=DEMO_MONTHLY.map(d=>({...d}));
  for(const e of expenses){const i=Number(e.month||1)-1;if(i>=0&&i<12)base[i].total+=Number(e.totalAmount||0);}
  return base;
}
function buildCandlestick(monthly){
  return(monthly.length?monthly:DEMO_MONTHLY).map(d=>{
    const b=d.total||0,open=d.open||b*.85,close=d.close||b*.95,high=d.high||b*1.1,low=d.low||b*.75,isUp=close>=open;
    return{month:d.month,open,close,high,low,isUp,lowBase:low,bottomBuffer:Math.min(open,close)-low,bodyHeight:Math.max(Math.abs(close-open),b*.02,1000),upperWick:high-Math.max(open,close)};
  });
}
function computeTrend(data){
  const n=data.length;if(!n)return[];
  const xM=(n-1)/2,yM=data.reduce((s,d)=>s+d.total,0)/n;
  const num=data.reduce((s,d,i)=>s+(i-xM)*(d.total-yM),0),den=data.reduce((s,_,i)=>s+(i-xM)**2,0);
  const slope=den?num/den:0,ic=yM-slope*xM;
  return data.map((d,i)=>({...d,trend:Math.max(0,Math.round(slope*i+ic))}));
}
function buildDashboard(user){
  const raw=getLocalExpenses();
  const expenses=raw.filter(e=>user.role==='employee'?e.employeeId===user.employeeId:e.managerId===user.employeeId||e.managerId===9007);
  const catAnalytics=buildCatAnalytics(expenses);
  const monthly=buildMonthlyTrend(expenses);
  const shared={categoryAnalytics:catAnalytics,monthlyTrend:monthly,candlestickData:buildCandlestick(monthly),trendData:computeTrend(monthly),scatterData:DEMO_SCATTER,spendScore:78};
  if(user.role==='employee') return{...shared,analytics:{submitted:expenses.length,reimbursed:expenses.filter(e=>e.status==='Approved').length,pending:expenses.filter(e=>e.status!=='Approved'&&e.status!=='Rejected').length,totalHistorical:264000},expenses,rewards:[],forecast:{predictions:[{employeeId:user.employeeId,department:user.department,predictedAnnualSpend:284000,budget:300000,variance:-16000,overshoot:false,recommendation:'Spend on track. Book upcoming flights 3 weeks early to save an additional ₹8,400.'}],alerts:[]}};
  return{...shared,queue:expenses,metrics:{pendingApprovals:expenses.filter(e=>e.status==='Pending_Manager').length,submittedThisMonth:expenses.length,policyFlags:catAnalytics.filter(c=>c.variance>0).length},forecast:{predictions:[{employeeId:1007,department:'Production',predictedAnnualSpend:332000,budget:290000,variance:42000,overshoot:true,recommendation:'Production team on track for 14% overshoot. Book travel 3+ weeks out and cap daily hotel spend at ₹4,500.'},{employeeId:1019,department:'Sales',predictedAnnualSpend:284000,budget:300000,variance:-16000,overshoot:false,recommendation:'Sales team healthy. Potential ₹8K saving from advance flight booking for Q4 conferences.'}],alerts:[{employeeId:1007,message:'Production team projected overshoot — advance booking recommended.'}]}};
}

/* ─── Candlestick shapes ─── */
function InvisibleShape(){return<g/>;}
function LowerWickShape({x,y,width,height}){if(!height||height<=0)return<g/>;const cx=x+width/2;return<line x1={cx} y1={y} x2={cx} y2={y+height} stroke="#94a3b8" strokeWidth={2} strokeLinecap="round"/>;}
function CandleBodyShape({x,y,width,height,payload}){if(!payload)return<g/>;const fill=payload.isUp?'#22c55e':'#ef4444';const bw=Math.max(Math.min(width*.62,22),6);return<rect x={x+(width-bw)/2} y={y} width={bw} height={Math.max(height,3)} fill={fill} rx={2} fillOpacity={.9}/>;}
function UpperWickShape({x,y,width,height}){if(!height||height<=0)return<g/>;const cx=x+width/2;return<line x1={cx} y1={y} x2={cx} y2={y+height} stroke="#94a3b8" strokeWidth={2} strokeLinecap="round"/>;}

/* ─── Speedometer ─── */
function Speedometer({value,max,title,subtitle}){
  const ratio=Math.min(1,Math.max(0,value/(max||1)));const deg=-180+ratio*180;const toR=d=>(d*Math.PI)/180;const cx=120,cy=105,r=82,ri=66;
  function arc(s,e){const a1=-180+s*180,a2=-180+e*180;const[x1,y1]=[cx+r*Math.cos(toR(a1)),cy+r*Math.sin(toR(a1))];const[x2,y2]=[cx+r*Math.cos(toR(a2)),cy+r*Math.sin(toR(a2))];const[i1,j1]=[cx+ri*Math.cos(toR(a1)),cy+ri*Math.sin(toR(a1))];const[i2,j2]=[cx+ri*Math.cos(toR(a2)),cy+ri*Math.sin(toR(a2))];return`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} L ${i2} ${j2} A ${ri} ${ri} 0 0 0 ${i1} ${j1} Z`;}
  const nx=cx+62*Math.cos(toR(deg)),ny=cy+62*Math.sin(toR(deg));
  return(
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-2"><TrendingUp size={17} className="text-teal-600 dark:text-teal-400"/><h2 className="font-bold text-slate-800 dark:text-white text-base">{title}</h2></div>
      <svg viewBox="0 0 240 148" className="w-full max-h-36">
        <path d={arc(0,1)} fill="#e2e8f0" className="dark:fill-slate-700"/>
        <path d={arc(0,.5)} fill="#22c55e" opacity={.9}/><path d={arc(.5,.8)} fill="#f59e0b" opacity={.9}/><path d={arc(.8,1)} fill="#ef4444" opacity={.9}/>
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#1e293b" strokeWidth={3.5} strokeLinecap="round" className="dark:stroke-white"/>
        <circle cx={cx} cy={cy} r={8} fill="#1e293b" className="dark:fill-white"/><circle cx={cx} cy={cy} r={3.5} fill="white" className="dark:fill-slate-800"/>
        <text x={cx} y={cy+22} textAnchor="middle" fontSize={20} fontWeight={800} fill="#0f172a" className="dark:fill-white">{Math.round(ratio*100)}%</text>
        <text x={cx} y={cy+34} textAnchor="middle" fontSize={9} fill="#64748b">{subtitle}</text>
        <text x={cx-r-4} y={cy+5} textAnchor="end" fontSize={9} fill="#94a3b8">0%</text>
        <text x={cx+r+4} y={cy+5} textAnchor="start" fontSize={9} fill="#94a3b8">100%</text>
      </svg>
    </div>
  );
}

/* ─── GaugeCard ─── */
function GaugeCard({score}){
  const fill=score>75?'#22c55e':score>50?'#f59e0b':'#ef4444';
  return(
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-2"><ShieldCheck size={17} className="text-blue-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Spend Efficiency</h2></div>
      <ResponsiveContainer width="100%" height={200}>
        <RadialBarChart innerRadius="65%" outerRadius="100%" data={[{value:score,fill}]} startAngle={180} endAngle={0} barSize={18}>
          <PolarAngleAxis type="number" domain={[0,100]} tick={false}/><RadialBar background dataKey="value" cornerRadius={10}/>
          <text x="50%" y="55%" textAnchor="middle" dominantBaseline="middle" className="gauge-label">{score}</text>
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatCard({icon:Icon,label,value,tone='blue'}){
  const c={blue:'text-blue-600 bg-blue-50 dark:bg-blue-900/30',green:'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30',amber:'text-amber-600 bg-amber-50 dark:bg-amber-900/30',slate:'text-slate-500 bg-slate-100 dark:bg-slate-700/60'};
  return(
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5">
      <div className={`inline-flex items-center justify-center w-9 h-9 rounded-xl ${c[tone]||c.blue}`}><Icon size={17}/></div>
      <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function Toast({message,type,onClose}){
  const s={info:'bg-blue-50 dark:bg-blue-900/40 border-blue-200 dark:border-blue-700 text-blue-800 dark:text-blue-200',success:'bg-emerald-50 dark:bg-emerald-900/40 border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200',warn:'bg-amber-50 dark:bg-amber-900/40 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-200'};
  useEffect(()=>{const t=setTimeout(onClose,5500);return()=>clearTimeout(t);},[onClose]);
  return(
    <div className={`flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${s[type]||s.info}`}>
      <Bell size={15} className="shrink-0 mt-0.5"/><span className="flex-1">{message}</span>
      <button onClick={onClose} className="opacity-60 hover:opacity-100"><X size={13}/></button>
    </div>
  );
}

/* ─── Analytics dashboard (charts) ─── */
function AnalyticsDashboard({dashboard,theme}){
  const [filter,setFilter]=useState('all');
  const isDark=theme==='dark';
  const axisClr=isDark?'#94a3b8':'#64748b';
  const gridClr=isDark?'#1e3148':'#e2e8f0';
  const catAnalytics=dashboard?.categoryAnalytics||[];
  const candlestickData=dashboard?.candlestickData||buildCandlestick(DEMO_MONTHLY);
  const trendData=dashboard?.trendData||computeTrend(DEMO_MONTHLY);
  const scatterData=dashboard?.scatterData||DEMO_SCATTER;
  const filtered=useMemo(()=>filter==='all'?catAnalytics:catAnalytics.filter(c=>c.key===filter),[catAnalytics,filter]);
  const totalActual=filtered.reduce((s,c)=>s+c.actual,0),totalBudget=filtered.reduce((s,c)=>s+c.budget,0);
  const pieData=filtered.filter(c=>c.actual>0).map(c=>({name:c.key,value:c.actual,color:c.color}));

  function CandleTooltip({active,payload,label}){if(!active||!payload?.length)return null;const d=candlestickData.find(c=>c.month===label);if(!d)return null;return(<div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-lg text-xs"><p className="font-bold text-slate-800 dark:text-white mb-1.5">{label}</p>{[['Open',d.open],['Close',d.close],['High',d.high],['Low',d.low]].map(([k,v])=><div key={k} className="flex gap-2 mb-0.5"><span className="text-slate-500">{k}:</span><strong className={k==='Close'?(d.isUp?'text-emerald-500':'text-red-500'):''}>{money(v)}</strong></div>)}</div>);}
  function ScatterTip({active,payload}){if(!active||!payload?.length)return null;const d=payload[0]?.payload;if(!d)return null;return(<div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-lg text-xs"><p className="font-bold text-slate-800 dark:text-white mb-1">{d.dept}</p><div className="flex gap-2"><span className="text-slate-500">Budget:</span><strong>{money(d.x)}</strong></div><div className="flex gap-2"><span className="text-slate-500">Actual:</span><strong>{money(d.y)}</strong></div><div className="flex gap-2"><span className="text-slate-500">Expenses:</span><strong>{d.z}</strong></div></div>);}

  const panel="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5";
  return(
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">Filter:</span>
        {['all',...EXPENSE_TYPES.map(t=>t.key)].map(k=>{const exp=EXPENSE_TYPES.find(t=>t.key===k);const isA=filter===k;return(<button key={k} onClick={()=>setFilter(k)} className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${isA?'text-white border-transparent shadow-sm':'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'}`} style={isA?{background:exp?.color||'#2563eb'}:{}}>{k==='all'?'All Categories':k}</button>);})}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {filtered.map(cat=>{const Icon=cat.icon;const used=pct(cat.actual,cat.budget);return(<div key={cat.key} className="bg-white dark:bg-slate-800 rounded-2xl border shadow-sm p-4 space-y-2" style={{borderTopColor:cat.color,borderTopWidth:3,borderColor:`${cat.color}33`}}><div className="flex items-center gap-1.5"><Icon size={14} style={{color:cat.color}}/><span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{cat.key}</span></div><p className="text-lg font-extrabold" style={{color:cat.color}}>{money(cat.actual)}</p><p className="text-xs text-slate-500 dark:text-slate-400">Budget: {money(cat.budget)}</p><div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all" style={{width:`${used}%`,background:cat.color}}/></div><div className="flex justify-between text-xs font-bold"><span style={{color:used>100?'#ef4444':used>80?'#f59e0b':'#22c55e'}}>{used}%</span><span className={cat.variance>0?'text-red-500':'text-emerald-500'}>{cat.variance>0?'▲':'▼'}{money(Math.abs(cat.variance))}</span></div></div>);})}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={panel}><div className="flex items-center gap-2 mb-4"><Receipt size={17} className="text-blue-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Expense Distribution</h2></div><ResponsiveContainer width="100%" height={270}><PieChart><Pie data={pieData.length?pieData:[{name:'No data',value:1,color:'#e2e8f0'}]} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={3}>{(pieData.length?pieData:[{color:'#e2e8f0'}]).map((item,i)=><Cell key={i} fill={item.color}/>)}</Pie><Tooltip formatter={v=>money(v)}/><Legend iconType="circle" iconSize={10}/></PieChart></ResponsiveContainer></div>
        <Speedometer value={totalActual} max={totalBudget||1} title="Spend vs Budget" subtitle={`${money(totalActual)} of ${money(totalBudget)}`}/>
      </div>
      <div className={panel}><div className="flex items-center gap-2 mb-1"><BarChart3 size={17} className="text-violet-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Department Budget vs Actual Spend</h2></div><p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Bubble size = claim count.</p><ResponsiveContainer width="100%" height={300}><ScatterChart margin={{top:20,right:30,bottom:30,left:30}}><CartesianGrid strokeDasharray="3 3" stroke={gridClr}/><XAxis dataKey="x" type="number" tick={{fill:axisClr,fontSize:11}} tickFormatter={v=>`₹${(v/1000).toFixed(0)}K`} label={{value:'Budget',position:'insideBottom',offset:-15,fill:axisClr,fontSize:11}}/><YAxis dataKey="y" type="number" tick={{fill:axisClr,fontSize:11}} tickFormatter={v=>`₹${(v/1000).toFixed(0)}K`} label={{value:'Actual Spend',angle:-90,position:'insideLeft',fill:axisClr,fontSize:11}}/><ZAxis dataKey="z" range={[60,400]}/><Tooltip content={<ScatterTip/>}/><Scatter data={scatterData} fill="#2563eb">{scatterData.map((_,i)=><Cell key={i} fill={SCATTER_COLORS[i%SCATTER_COLORS.length]}/>)}</Scatter></ScatterChart></ResponsiveContainer></div>
      <div className={panel}><div className="flex items-center justify-between flex-wrap gap-2 mb-3"><div className="flex items-center gap-2"><BarChart3 size={17} className="text-emerald-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Monthly Spend Volatility — Candlestick</h2></div><div className="flex gap-3 text-xs text-slate-500 dark:text-slate-400"><span><span className="inline-block w-3 h-3 rounded-sm bg-emerald-500 mr-1"/>Up</span><span><span className="inline-block w-3 h-3 rounded-sm bg-red-500 mr-1"/>Down</span></div></div><ResponsiveContainer width="100%" height={320}><BarChart data={candlestickData} barCategoryGap="18%" margin={{top:10,right:20,bottom:10,left:20}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridClr}/><XAxis dataKey="month" tick={{fill:axisClr,fontSize:11}} tickLine={false} axisLine={false}/><YAxis tick={{fill:axisClr,fontSize:11}} tickLine={false} axisLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}K`}/><Tooltip content={<CandleTooltip/>}/><Bar dataKey="lowBase" stackId="c" fill="transparent" shape={<InvisibleShape/>}/><Bar dataKey="bottomBuffer" stackId="c" fill="transparent" shape={<LowerWickShape/>}/><Bar dataKey="bodyHeight" stackId="c" fill="#22c55e" shape={<CandleBodyShape/>}/><Bar dataKey="upperWick" stackId="c" fill="transparent" shape={<UpperWickShape/>}/></BarChart></ResponsiveContainer></div>
      <div className={panel}><div className="flex items-center gap-2 mb-2"><TrendingUp size={17} className="text-amber-500"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Spending Trend &amp; Seasonal Spikes</h2></div><div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400 mb-4"><span><span className="inline-block w-4 h-0.5 bg-teal-600 mr-1 align-middle"/>Actual</span><span><span className="inline-block w-4 h-0.5 bg-slate-400 mr-1 align-middle"/>Budget</span><span><span className="inline-block w-4 h-0.5 bg-amber-400 mr-1 align-middle"/>Trend</span></div><ResponsiveContainer width="100%" height={320}><ComposedChart data={trendData} margin={{top:10,right:30,bottom:10,left:20}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridClr}/><XAxis dataKey="month" tick={{fill:axisClr,fontSize:11}} tickLine={false} axisLine={false}/><YAxis tick={{fill:axisClr,fontSize:11}} tickLine={false} axisLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}K`}/><Tooltip formatter={money}/><ReferenceArea x1="Apr" x2="Jun" fill="#fef3c7" fillOpacity={.5} label={{value:'Q2',position:'insideTop',fill:'#d97706',fontSize:11}}/><ReferenceArea x1="Oct" x2="Dec" fill="#fee2e2" fillOpacity={.5} label={{value:'Q4',position:'insideTop',fill:'#dc2626',fontSize:11}}/><Area type="monotone" dataKey="budget" name="Budget" stroke="#94a3b8" fill="#e2e8f0" strokeWidth={2} fillOpacity={.3}/><Area type="monotone" dataKey="total" name="Actual" stroke="#0f766e" fill="#99f6e4" strokeWidth={2.5} fillOpacity={.4}/><Line type="monotone" dataKey="trend" name="Trend" stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 3" dot={false}/><ReferenceLine y={totalBudget||280000} stroke="#2563eb" strokeDasharray="4 4" label={{value:'Budget',position:'right',fill:'#2563eb',fontSize:11}}/></ComposedChart></ResponsiveContainer></div>
      <div className={panel}><div className="flex items-center gap-2 mb-4"><BarChart3 size={17} className="text-blue-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Budget vs Actual by Category</h2></div><ResponsiveContainer width="100%" height={280}><BarChart data={filtered} margin={{top:10,right:20,bottom:10,left:20}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridClr}/><XAxis dataKey="key" tick={{fill:axisClr,fontSize:11}} tickLine={false} axisLine={false}/><YAxis tick={{fill:axisClr,fontSize:11}} tickLine={false} axisLine={false} tickFormatter={v=>`${(v/1000).toFixed(0)}K`}/><Tooltip formatter={v=>money(v)}/><Legend/><Bar dataKey="budget" name="Budget" fill="#cbd5e1" radius={[4,4,0,0]}/><Bar dataKey="actual" name="Actual" radius={[4,4,0,0]}>{filtered.map((c,i)=><Cell key={i} fill={c.color}/>)}</Bar></BarChart></ResponsiveContainer></div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════════ */
export default function App(){
  const [view,setView]           =useState('landing');
  const [dashView,setDashView]   =useState('overview');
  const [theme,setTheme]         =useState('light');
  const [activeRole,setRole]     =useState('employee');
  const [email,setEmail]         =useState('1019@company.com');
  const [password,setPassword]   =useState('password123');
  const [user,setUser]           =useState(null);
  const [dashboard,setDashboard] =useState(null);
  const [currencies,setCurrencies]=useState(['INR','USD','EUR','AED']);
  const [form,setForm]           =useState(initialForm);
  const [msg,setMsg]             =useState('');
  const [apiMode,setApiMode]     =useState('checking');
  const [loading,setLoading]     =useState(false);
  const [toasts,setToasts]       =useState([]);
  const [showMap,setShowMap]     =useState(false);
  const [showOCR,setShowOCR]     =useState(false);

  useEffect(()=>{document.documentElement.setAttribute('data-theme',theme);document.documentElement.classList.toggle('dark',theme==='dark');},[theme]);

  useEffect(()=>{
    axios.get(`${API}/meta/currencies`,{timeout:2000}).then(r=>{setCurrencies(r.data);setApiMode('live');}).catch(()=>setApiMode('fallback'));
  },[]);

  const addToast=useCallback((message,type='info')=>{const id=Date.now();setToasts(t=>[...t,{id,message,type}]);},[]);
  const removeToast=useCallback(id=>setToasts(t=>t.filter(x=>x.id!==id)),[]);

  function navigate(v){setView(v);window.scrollTo({top:0,behavior:'smooth'});}

  async function loadDashboard(nextUser){
    setLoading(true);
    try{
      let data;
      if(apiMode==='live'){
        const path=nextUser.role==='employee'?`${API}/dashboard/employee/${nextUser.employeeId}`:`${API}/dashboard/manager/${nextUser.employeeId}`;
        data=(await axios.get(path)).data;
      }else{data=buildDashboard(nextUser);}
      const mt=data.monthlyTrend?.length?data.monthlyTrend:DEMO_MONTHLY;
      setDashboard({...data,candlestickData:buildCandlestick(mt),trendData:computeTrend(mt),scatterData:DEMO_SCATTER});
      navigate('dashboard');
      if(nextUser.role==='manager'){const p=data.metrics?.pendingApprovals||data.queue?.filter(q=>q.status==='Pending_Manager').length||0;if(p>0)addToast(`${p} expense${p>1?'s':''} awaiting your approval.`,'warn');}
    }catch{setDashboard(buildDashboard(nextUser));navigate('dashboard');}
    finally{setLoading(false);}
  }

  async function handleLogin(e){
    e.preventDefault();setMsg('');
    const trimmed=email.trim().toLowerCase();
    if(apiMode==='live'){
      try{const res=await axios.post(`${API}/auth/login`,{email:trimmed,password},{timeout:5000});setUser(res.data.user);await loadDashboard(res.data.user);return;}
      catch(err){setMsg(err.response?.data?.message||'Invalid credentials. Please try again.');return;}
    }
    if(!isValidEmail(trimmed)){setMsg('Unrecognised credentials. Please check your email and try again.');return;}
    if(password!=='password123'){setMsg('Invalid password. Please try again.');return;}
    const u=buildDemoUser(trimmed);setUser(u);await loadDashboard(u);
  }

  async function submitExpense(e){
    e.preventDefault();setMsg('');if(!user)return;
    if(apiMode==='live'){try{await axios.post(`${API}/expenses`,{...form,email:user.email});setMsg('Expense submitted.');setForm(initialForm);setShowMap(false);setShowOCR(false);await loadDashboard(user);}catch{setMsg('Submission failed. Try again.');}return;}
    const next={id:`EXP-${Date.now()}`,title:form.title,expenseType:form.expenseType,totalAmount:Number(form.baseAmount)+Number(form.taxAmount),baseAmount:Number(form.baseAmount),taxAmount:Number(form.taxAmount),budgetAllocated:Number(form.budgetAllocated),currency:form.currency,status:'Pending_Manager',billVoucherNumber:form.billVoucherNumber,employeeId:user.employeeId,employeeName:user.name,managerId:user.managerId,month:Number(form.month),location:form.location};
    setLocalExpenses([next,...getLocalExpenses()]);setForm(initialForm);setShowMap(false);setShowOCR(false);setMsg('Expense submitted.');await loadDashboard(user);
  }

  async function updateDecision(expenseId,status){
    if(apiMode==='live'){await axios.patch(`${API}/expenses/${expenseId}/decision`,{status,managerEmail:user.email});addToast(`Expense ${status==='Pending_Finance'?'approved':'rejected'}. XGBoost forecast updated.`,'success');await loadDashboard(user);return;}
    setLocalExpenses(getLocalExpenses().map(x=>x.id===expenseId?{...x,status}:x));
    addToast(`Expense ${status==='Pending_Finance'?'approved':'rejected'}.`,'success');await loadDashboard(user);
  }

  const empExpenses=dashboard?.expenses||[];
  const managerQueue=dashboard?.queue||[];
  const topPrediction=dashboard?.forecast?.predictions?.[0];
  const notifCount=user?.role==='manager'?(dashboard?.metrics?.pendingApprovals??managerQueue.filter(q=>q.status==='Pending_Manager').length):0;

  const p=`bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5`;
  const btnPrimary=`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white font-bold text-sm hover:opacity-90 transition-opacity`;
  const btnGhost=`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 font-semibold text-sm transition-colors`;
  const inp=`w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`;
  const lbl=`block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5`;
  const sL=(active)=>`flex items-center gap-2 w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${active?'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300':'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`;

  const NAV_LINKS=[{id:'landing',label:'Home'},{id:'about',label:'About'},{id:'blog',label:'Blog'},{id:'faq',label:'FAQ'}];

  return(
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans">

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-sm:w-[calc(100vw-2rem)]">
        {toasts.map(t=><Toast key={t.id} message={t.message} type={t.type} onClose={()=>removeToast(t.id)}/>)}
      </div>

      {/* ── Topbar ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-5 py-3 bg-white/92 dark:bg-slate-900/92 backdrop-blur-lg border-b border-slate-200/70 dark:border-slate-700/70">
        <div className="flex items-center gap-5">
          <button className="flex items-center gap-2.5 font-extrabold text-lg text-slate-900 dark:text-white" onClick={()=>navigate('landing')}>
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-teal-600 text-white flex items-center justify-center shadow"><Layers3 size={17}/></span>
            ExpenseFlow <span className="gradient-text">AI</span>
          </button>
          <nav className="hidden md:flex gap-1">
            {NAV_LINKS.map(n=>(
              <button key={n.id} className={`${btnGhost} ${view===n.id?'!text-blue-600 dark:!text-blue-400 bg-blue-50 dark:bg-blue-900/20':''}`} onClick={()=>navigate(n.id)}>{n.label}</button>
            ))}
            {user&&<button className={`${btnGhost} ${view==='dashboard'?'!text-blue-600 dark:!text-blue-400 bg-blue-50 dark:bg-blue-900/20':''}`} onClick={()=>navigate('dashboard')}>Dashboard</button>}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <button className={btnGhost} onClick={()=>setTheme(theme==='light'?'dark':'light')} title="Toggle theme">
            {theme==='light'?<Moon size={16}/>:<Sun size={16}/>}
          </button>
          {user?(
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</span>
                <span className="text-xs text-slate-500 capitalize">{user.role}</span>
              </div>
              <button className={btnGhost} onClick={()=>{setUser(null);setDashboard(null);navigate('landing');}}><LogOut size={15}/></button>
            </div>
          ):(
            <button className={btnPrimary} onClick={()=>navigate('login')}>Sign In <ArrowRight size={14}/></button>
          )}
        </div>
      </header>

      {/* ── Lazy pages ── */}
      <Suspense fallback={<PageLoader/>}>
        {view==='landing' && <LandingPage onNavigate={navigate}/>}
        {view==='about'   && <AboutPage   onNavigate={navigate}/>}
        {view==='blog'    && <BlogPage/>}
        {view==='faq'     && <FAQPage/>}
      </Suspense>

      {/* ── Login ── */}
      {view==='login'&&(
        <main className="max-w-5xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-[0.9fr_1.1fr] gap-6">
            <div className={p}>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-teal-600 text-white flex items-center justify-center mb-5 shadow-lg"><Layers3 size={22}/></div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-3">Welcome back</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6">Sign in to access your expense dashboard, AI predictions, and cost optimisation tools.</p>
              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                {[['AI-powered spend forecasting','text-blue-500'],['Early booking savings alerts','text-teal-500'],['OCR receipt scanning','text-violet-500'],['India map expense location','text-emerald-500']].map(([f,c])=>(
                  <div key={f} className="flex items-center gap-2"><CheckCircle2 size={14} className={c}/><span>{f}</span></div>
                ))}
              </div>
            </div>
            <div className={p+' space-y-4'}>
              <div className="grid grid-cols-2 gap-3 mb-1">
                {[{role:'employee',label:'Employee',hint:'Submit & track',Icon:Wallet},{role:'manager',label:'Manager',hint:'Approve & analyse',Icon:Users}].map(({role,label,hint,Icon})=>(
                  <button key={role} className={`flex items-start gap-3 p-3.5 rounded-xl border font-medium text-left transition-all ${activeRole===role?'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300':'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'}`} onClick={()=>{setRole(role);setEmail(role==='employee'?'1019@company.com':'9007@company.com');setPassword('password123');}}>
                    <Icon size={16} className="mt-0.5 shrink-0"/><div><p className="font-bold text-sm">{label}</p><p className="text-xs mt-0.5 opacity-70">{hint}</p></div>
                  </button>
                ))}
              </div>
              <form onSubmit={handleLogin} className="space-y-4">
                <div><label className={lbl}>Email address</label><input className={inp} type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="your.id@company.com"/></div>
                <div><label className={lbl}>Password</label><input className={inp} type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="••••••••"/></div>
                {msg&&<div className="text-sm px-3 py-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400">{msg}</div>}
                <button className={btnPrimary+' w-full justify-center py-3'} type="submit">{loading?'Signing in…':'Sign In'}</button>
              </form>
            </div>
          </div>
        </main>
      )}

      {/* ── Dashboard ── */}
      {view==='dashboard'&&user&&dashboard&&(
        <main className="max-w-7xl mx-auto px-4 py-6 grid md:grid-cols-[210px_1fr] gap-5 items-start">
          {/* Sidebar */}
          <aside className="md:sticky md:top-20">
            <div className={p+' space-y-1'}>
              <div className="flex items-center gap-2.5 pb-3 mb-2 border-b border-slate-100 dark:border-slate-700">
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-teal-600 text-white flex items-center justify-center shrink-0"><Layers3 size={16}/></span>
                <div><p className="font-extrabold text-sm text-slate-900 dark:text-white">ExpenseFlow AI</p><p className="text-xs text-slate-400 capitalize">{user.role}</p></div>
              </div>
              {[
                {id:'overview',   label:'Overview',              Icon:FileSpreadsheet},
                {id:'analytics',  label:'Analytics',             Icon:BarChart3},
                {id:'ai',         label:'AI Predictions',        Icon:Brain},
                {id:'claims',     label:user.role==='manager'?'Approvals':'My Claims', Icon:user.role==='manager'?Users:Receipt},
              ].map(({id,label,Icon})=>(
                <button key={id} className={sL(dashView===id)+` ${id==='ai'?'!text-violet-600 dark:!text-violet-400':''}`} onClick={()=>setDashView(id)}>
                  <Icon size={15}/>{label}
                  {id==='claims'&&notifCount>0&&<span className="ml-auto bg-red-500 text-white text-xs font-extrabold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">{notifCount>9?'9+':notifCount}</span>}
                </button>
              ))}
            </div>
          </aside>

          {/* Main */}
          <div className="space-y-5 min-w-0">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="flex items-center gap-2">
                  {user.role==='employee'?<Briefcase size={18} className="text-blue-600"/>:<Users size={18} className="text-teal-600"/>}
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{user.role==='employee'?'Employee Dashboard':'Manager Dashboard'}</h2>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{user.name} · {user.department}</p>
              </div>
              {dashView!=='analytics'&&dashView!=='ai'&&(
                <button className={btnPrimary} onClick={()=>setDashView('ai')}><Brain size={15}/>AI Predictions</button>
              )}
            </div>

            {/* ─ OVERVIEW ─ */}
            {dashView==='overview'&&(
              <div className="space-y-5">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {user.role==='employee'?<>
                    <StatCard icon={FileSpreadsheet} label="Submitted" value={dashboard.analytics.submitted}/>
                    <StatCard icon={CheckCircle2} label="Reimbursed" value={dashboard.analytics.reimbursed} tone="green"/>
                    <StatCard icon={CreditCard} label="Pending" value={dashboard.analytics.pending} tone="amber"/>
                    <StatCard icon={Wallet} label="Historical Spend" value={money(dashboard.analytics.totalHistorical)} tone="slate"/>
                  </>:<>
                    <StatCard icon={FileSpreadsheet} label="Queue size" value={dashboard.metrics.submittedThisMonth}/>
                    <StatCard icon={Bell} label="Pending approvals" value={dashboard.metrics.pendingApprovals} tone="amber"/>
                    <StatCard icon={ShieldCheck} label="Policy flags" value={dashboard.metrics.policyFlags} tone="slate"/>
                    <StatCard icon={BarChart3} label="Spend score" value={`${dashboard.spendScore}/100`} tone="green"/>
                  </>}
                </div>
                <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-5 items-start">
                  {user.role==='employee'&&(
                    <div className={p+' space-y-4'}>
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2"><Upload size={17} className="text-blue-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Create Expense Report</h2></div>
                        <div className="flex gap-2">
                          <button type="button" className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${showOCR?'bg-blue-600 text-white border-blue-600':'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'}`} onClick={()=>setShowOCR(v=>!v)}>
                            <Upload size={12}/> OCR Receipt
                          </button>
                          <button type="button" className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${showMap?'bg-teal-600 text-white border-teal-600':'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-400'}`} onClick={()=>setShowMap(v=>!v)}>
                            <MapPin size={12}/> Map
                          </button>
                        </div>
                      </div>
                      {showOCR&&<OCRUpload onClose={()=>setShowOCR(false)} onExtracted={data=>{setForm(f=>({...f,baseAmount:data.amount||f.baseAmount,taxAmount:data.tax||f.taxAmount,vendorName:data.vendor&&data.vendor!=='Unknown'?data.vendor:f.vendorName}));}}/>}
                      <form onSubmit={submitExpense} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div><label className={lbl}>Title</label><input className={inp} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div>
                          <div><label className={lbl}>Voucher</label><input className={inp} value={form.billVoucherNumber} onChange={e=>setForm({...form,billVoucherNumber:e.target.value})} required/></div>
                          <div><label className={lbl}>Expense Type</label><select className={inp} value={form.expenseType} onChange={e=>setForm({...form,expenseType:e.target.value})}>{EXPENSE_TYPES.map(t=><option key={t.key}>{t.key}</option>)}</select></div>
                          <div><label className={lbl}>Category</label><select className={inp} value={form.expenseCategory} onChange={e=>setForm({...form,expenseCategory:e.target.value})}>{['Travel','Lodging','Operational','Software','Equipment','Learning','Others'].map(c=><option key={c}>{c}</option>)}</select></div>
                          <div><label className={lbl}>Base Amount</label><input className={inp} type="number" value={form.baseAmount} onChange={e=>setForm({...form,baseAmount:e.target.value})} required/></div>
                          <div><label className={lbl}>Tax Amount</label><input className={inp} type="number" value={form.taxAmount} onChange={e=>setForm({...form,taxAmount:e.target.value})} required/></div>
                          <div><label className={lbl}>Budget Allocated</label><input className={inp} type="number" value={form.budgetAllocated} onChange={e=>setForm({...form,budgetAllocated:e.target.value})} required/></div>
                          <div><label className={lbl}>Currency</label><select className={inp} value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})}>{currencies.map(c=><option key={c}>{c}</option>)}</select></div>
                          <div><label className={lbl}>Vendor Name</label><input className={inp} value={form.vendorName} onChange={e=>setForm({...form,vendorName:e.target.value})}/></div>
                          <div><label className={lbl}>Location</label><input className={inp} value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="City, State"/></div>
                        </div>
                        {showMap&&<LocationMap onLocationChange={({address})=>{setForm(f=>({...f,location:address}));addToast(`Location: ${address.slice(0,50)}…`,'success');}}/>}
                        {msg&&<div className="text-sm px-3 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-900/20 text-blue-700">{msg}</div>}
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <span className="px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-extrabold text-sm">{money(Number(form.baseAmount||0)+Number(form.taxAmount||0),form.currency)}</span>
                          <button className={btnPrimary} type="submit">Submit Expense</button>
                        </div>
                      </form>
                    </div>
                  )}
                  <div className="space-y-4">
                    <div className={p}>
                      <div className="flex items-center gap-2 mb-3"><BarChart3 size={17} className="text-blue-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Forecast Snapshot</h2></div>
                      {topPrediction?(<div className="space-y-3"><div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3 space-y-2">{[['Predicted annual',money(topPrediction.predictedAnnualSpend)],['Budget',money(topPrediction.budget)]].map(([l,v])=><div key={l} className="flex justify-between text-sm"><span className="text-slate-500">{l}</span><strong className="text-slate-900 dark:text-white">{v}</strong></div>)}<div className={`flex justify-between text-sm font-bold ${topPrediction.overshoot?'text-red-500':'text-emerald-500'}`}><span>Variance</span><span>{money(topPrediction.variance)}</span></div></div><p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{topPrediction.recommendation}</p></div>):<p className="text-sm text-slate-400">No forecast yet.</p>}
                    </div>
                    <GaugeCard score={dashboard.spendScore||70}/>
                  </div>
                </div>
              </div>
            )}

            {/* ─ ANALYTICS ─ */}
            {dashView==='analytics'&&<AnalyticsDashboard dashboard={dashboard} theme={theme}/>}

            {/* ─ AI PREDICTIONS ─ */}
            {dashView==='ai'&&<XGBoostPrediction dashboard={dashboard} theme={theme}/>}

            {/* ─ CLAIMS ─ */}
            {dashView==='claims'&&user.role==='employee'&&(
              <div className={p}>
                <div className="flex items-center gap-2 mb-4"><Receipt size={17} className="text-blue-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">My Claims</h2></div>
                {empExpenses.length===0&&<p className="text-slate-400 text-sm">No claims yet.</p>}
                <div className="space-y-2">
                  {empExpenses.map(e=>(
                    <div key={e.id} className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700 flex-wrap">
                      <div><p className="font-semibold text-slate-900 dark:text-white text-sm">{e.title}</p><p className="text-xs text-slate-500 mt-0.5">{e.expenseType} · {e.billVoucherNumber}{e.location?` · ${e.location}`:''}</p></div>
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold text-slate-900 dark:text-white">{money(e.totalAmount,e.currency)}</span>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${e.status==='Approved'?'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300':e.status?.includes('Pending')?'bg-amber-100 dark:bg-amber-900/30 text-amber-700':'bg-red-100 dark:bg-red-900/30 text-red-600'}`}>{(e.status||'').replace(/_/g,' ')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {dashView==='claims'&&user.role==='manager'&&(
              <div className={p}>
                <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                  <div className="flex items-center gap-2"><Users size={17} className="text-teal-600"/><h2 className="font-bold text-slate-800 dark:text-white text-base">Approval Queue</h2></div>
                  {notifCount>0&&<span className="text-xs font-bold bg-red-500 text-white px-2.5 py-1 rounded-full">{notifCount} pending</span>}
                </div>
                {managerQueue.length===0&&<p className="text-slate-400 text-sm">Queue is clear.</p>}
                <div className="space-y-2">
                  {managerQueue.map(item=>(
                    <div key={item.id} className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700 flex-wrap">
                      <div className="min-w-0"><p className="font-semibold text-slate-900 dark:text-white text-sm truncate">{item.employeeName}</p><p className="text-xs text-slate-500 mt-0.5 truncate">{item.title} · {item.expenseType}</p></div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-extrabold text-slate-900 dark:text-white">{money(item.totalAmount,item.currency)}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${item.status==='Approved'?'bg-emerald-100 text-emerald-700':item.status?.includes('Pending')?'bg-amber-100 text-amber-700':'bg-red-100 text-red-600'}`}>{(item.status||'').replace(/_/g,' ')}</span>
                        {item.status==='Pending_Manager'&&<div className="flex gap-2"><button className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors" onClick={()=>updateDecision(item.id,'Pending_Finance')}>Approve</button><button className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors" onClick={()=>updateDecision(item.id,'Rejected')}>Reject</button></div>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80">
        <div className="max-w-7xl mx-auto px-5 py-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-teal-600 text-white flex items-center justify-center"><Layers3 size={15}/></span>
            <div><p className="font-bold text-slate-900 dark:text-white text-sm">ExpenseFlow AI</p><p className="text-xs text-slate-500">ML-powered expense intelligence</p></div>
          </div>
          <div className="flex gap-5 text-xs text-slate-400">
            {NAV_LINKS.map(n=><button key={n.id} onClick={()=>navigate(n.id)} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">{n.label}</button>)}
          </div>
        </div>
      </footer>
    </div>
  );
}
