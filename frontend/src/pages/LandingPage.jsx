import React, { useEffect, useRef } from 'react';
import {
  ArrowRight, BarChart3, Bell, Brain, CheckCircle2, Clock,
  DollarSign, FileCheck, Globe, Layers3, LineChart,
  Shield, Sparkles, TrendingDown, Users, Zap,
} from 'lucide-react';
import { useScrollReveal, useAnimatedCounter } from '../hooks/useScrollReveal';

/* ── Canvas Particle Network ── */
function ParticleCanvas({ dark }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx   = canvas.getContext('2d');
    let animId, particles = [];

    const resize = () => {
      const dpr  = window.devicePixelRatio || 1;
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width  = rect.width  * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      canvas.style.width  = rect.width  + 'px';
      canvas.style.height = rect.height + 'px';
      const W = rect.width, H = rect.height;
      const n = Math.min(Math.floor((W * H) / 14000), 90);
      particles = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.55, vy: (Math.random() - 0.5) * 0.55,
        r: Math.random() * 1.6 + 0.4,
      }));
    };

    const draw = () => {
      const W = parseFloat(canvas.style.width), H = parseFloat(canvas.style.height);
      ctx.clearRect(0, 0, W, H);
      const c = dark ? '129,140,248' : '37,99,235';
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        for (let j = i + 1; j < particles.length; j++) {
          const q  = particles[j];
          const d  = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 140) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${c},${(1 - d / 140) * 0.22})`;
            ctx.lineWidth = 0.7; ctx.stroke();
          }
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c},0.45)`; ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    };

    resize(); draw();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    return () => { cancelAnimationFrame(animId); ro.disconnect(); };
  }, [dark]);
  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

/* ── Floating SVG Orbs ── */
function FloatingOrbs() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="animate-float absolute top-16 right-[10%] w-72 h-72 rounded-full bg-gradient-to-br from-blue-500/12 to-indigo-500/8 blur-3xl" />
      <div className="animate-float-alt absolute bottom-24 left-[8%] w-64 h-64 rounded-full bg-gradient-to-br from-teal-400/12 to-cyan-500/8 blur-3xl" />
      <div className="animate-float absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-gradient-to-br from-violet-500/6 to-purple-500/4 blur-3xl" />
      {/* Geometric SVG */}
      <svg className="absolute top-20 right-[15%] w-28 h-28 animate-spin-slow opacity-10" viewBox="0 0 100 100">
        <polygon points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5" fill="none" stroke="#2563eb" strokeWidth="2"/>
        <polygon points="50,20 80,35 80,65 50,80 20,65 20,35" fill="none" stroke="#0d9488" strokeWidth="1.5"/>
      </svg>
      <svg className="absolute bottom-32 left-[12%] w-20 h-20 animate-float opacity-15" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="35" fill="none" stroke="#6366f1" strokeWidth="1.5" strokeDasharray="8 4"/>
        <circle cx="40" cy="40" r="22" fill="none" stroke="#14b8a6" strokeWidth="1"/>
      </svg>
    </div>
  );
}

/* ── Stat item ── */
function Stat({ end, suffix = '', prefix = '', label, color = 'text-blue-600' }) {
  const [ref, count] = useAnimatedCounter(end);
  return (
    <div ref={ref} className="text-center reveal-scale">
      <p className={`text-4xl font-black ${color}`}>{prefix}{count.toLocaleString()}{suffix}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">{label}</p>
    </div>
  );
}

/* ── Feature card ── */
function FeatureCard({ icon: Icon, title, desc, color, delay }) {
  const [ref] = useScrollReveal();
  return (
    <div ref={ref} className={`reveal glow-card group bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-6 shadow-sm hover:shadow-xl transition-all ${delay}`}>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color}`}>
        <Icon size={22} />
      </div>
      <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">{title}</h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

/* ── Step item ── */
function Step({ n, title, desc, icon: Icon }) {
  const [ref] = useScrollReveal();
  return (
    <div ref={ref} className="reveal flex gap-5 items-start">
      <div className="shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-teal-600 text-white flex items-center justify-center font-extrabold text-lg shadow-lg">
        {n}
      </div>
      <div>
        <div className="flex items-center gap-2 mb-1"><Icon size={16} className="text-teal-600"/><h3 className="font-bold text-slate-900 dark:text-white text-base">{title}</h3></div>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

export default function LandingPage({ onNavigate }) {
  return (
    <div className="overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-slate-950 dark:bg-slate-950">
        <ParticleCanvas dark />
        <FloatingOrbs />
        {/* Grid overlay */}
        <div className="absolute inset-0"
          style={{backgroundImage:'linear-gradient(rgba(37,99,235,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,0.04) 1px,transparent 1px)',backgroundSize:'60px 60px'}}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-5 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <div className="animate-fade-up inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/25 text-blue-300 text-xs font-bold px-3.5 py-1.5 rounded-full mb-6">
              <Sparkles size={12} /> AI-Powered Expense Intelligence
            </div>
            <h1 className="animate-fade-up delay-100 text-5xl md:text-6xl font-black leading-[1.06] tracking-tight mb-5">
              <span className="gradient-text">Predict.</span><br/>
              <span className="text-white">Optimize.</span><br/>
              <span className="text-slate-400">Save.</span>
            </h1>
            <p className="animate-fade-up delay-200 text-slate-400 text-lg leading-relaxed mb-8 max-w-md">
              The only expense platform that uses XGBoost machine learning to forecast your spend <em>before</em> you submit — and tells you exactly how to save up to 35% on every trip.
            </p>
            <div className="animate-fade-up delay-300 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate('login')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white font-bold text-sm hover:opacity-90 transition-opacity shadow-lg hover:shadow-blue-500/30"
              >
                Get Started Free <ArrowRight size={16}/>
              </button>
              <button
                onClick={() => onNavigate('about')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-700 text-slate-300 font-semibold text-sm hover:border-slate-500 hover:text-white transition-colors"
              >
                How it works
              </button>
            </div>
          </div>

          {/* Dashboard mockup */}
          <div className="animate-scale-in delay-400 hidden md:block">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-teal-600/20 rounded-3xl blur-2xl scale-110"/>
              <div className="relative bg-slate-900 border border-slate-700 rounded-3xl p-5 shadow-2xl">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500"/>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"/>
                  <div className="w-3 h-3 rounded-full bg-green-500"/>
                  <span className="ml-2 text-slate-500 text-xs">ExpenseFlow AI — Dashboard</span>
                </div>
                {/* Mock charts */}
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[['₹2.84L','Predicted Spend','text-blue-400'],['₹3L','Annual Budget','text-emerald-400'],['−5.3%','Variance','text-teal-400']].map(([v,l,c])=>(
                    <div key={l} className="bg-slate-800 rounded-xl p-3">
                      <p className={`text-xl font-extrabold ${c}`}>{v}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{l}</p>
                    </div>
                  ))}
                </div>
                {/* Mini bar chart SVG */}
                <div className="bg-slate-800 rounded-xl p-3 mb-2">
                  <p className="text-slate-400 text-xs font-semibold mb-2">Monthly Spend vs Budget</p>
                  <svg viewBox="0 0 260 70" className="w-full">
                    {[20,28,22,35,30,40,25,28,32,48,55,62].map((h,i)=>(
                      <g key={i}>
                        <rect x={i*22+1} y={70-h*1.1} width={10} height={h*1.1} rx={3} fill="#1e3a5f" opacity={0.9}/>
                        <rect x={i*22+1} y={70-h*0.8} width={10} height={h*0.8} rx={3} fill={`url(#bg${i})`} opacity={0.9}/>
                        <defs><linearGradient id={`bg${i}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={i>9?"#ef4444":"#2563eb"} stopOpacity="0.9"/>
                          <stop offset="100%" stopColor={i>9?"#b91c1c":"#0d9488"} stopOpacity="0.7"/>
                        </linearGradient></defs>
                      </g>
                    ))}
                  </svg>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 bg-slate-800 rounded-xl p-3">
                    <p className="text-slate-400 text-xs font-semibold mb-1">AI Savings Alert</p>
                    <p className="text-emerald-400 text-sm font-bold">Book flight now → Save ₹8,400</p>
                  </div>
                  <div className="w-28 bg-slate-800 rounded-xl p-3">
                    <p className="text-slate-400 text-xs font-semibold mb-1">Efficiency</p>
                    <p className="text-blue-400 text-xl font-extrabold">78%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BELT ── */}
      <section className="bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800 py-12">
        <div className="max-w-4xl mx-auto px-5 grid grid-cols-2 md:grid-cols-4 gap-8">
          <Stat end={2400} suffix="+"  label="Employees managed"       color="text-blue-600 dark:text-blue-400" />
          <Stat end={98}   suffix="%"  label="Forecast accuracy"       color="text-teal-600 dark:text-teal-400" />
          <Stat end={32}   suffix="%"  label="Avg. cost saved on travel" color="text-violet-600 dark:text-violet-400" />
          <Stat end={6000} suffix="+"  label="Expenses analysed"        color="text-emerald-600 dark:text-emerald-400" />
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-24 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-14">
            <span className="reveal inline-block text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-full mb-4">Features</span>
            <h2 className="reveal delay-100 text-4xl font-black text-slate-900 dark:text-white">Everything you need.<br/><span className="gradient-text">Nothing you don't.</span></h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon:Brain,       title:'XGBoost Forecasting',   desc:'Trained on 6,000+ real enterprise expense records, our model predicts annual spend per employee with 98% accuracy.',             color:'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',   delay:'delay-100' },
              { icon:TrendingDown,title:'30% Travel Savings',    desc:'Early booking alerts fire 3 weeks before budget threshold is crossed — giving you time to get lower fares.',                    color:'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400', delay:'delay-200' },
              { icon:Bell,        title:'Proactive Alerts',      desc:'Real-time SMS and email notifications for policy violations, upcoming budget overruns, and approval queue updates.',            color:'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400', delay:'delay-300' },
              { icon:Zap,         title:'OCR Receipt Scanning',  desc:'Upload any receipt image. Our AI extracts vendor, amount, tax and date automatically — no manual entry.',                       color:'bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400', delay:'delay-100' },
              { icon:Globe,       title:'India Map Integration', desc:'Click anywhere on the India map to set expense location with OpenStreetMap reverse geocoding. Know exactly where money is spent.', color:'bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400',   delay:'delay-200' },
              { icon:Shield,      title:'Policy Compliance',     desc:'Automatic policy checks on every submission. GST validation, per-diem limits, and vendor whitelist enforcement.',               color:'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',   delay:'delay-300' },
            ].map(f=><FeatureCard key={f.title} {...f}/>)}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="py-24 bg-white dark:bg-slate-900">
        <div className="max-w-5xl mx-auto px-5 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <span className="reveal text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-3 py-1.5 rounded-full inline-block mb-4">How it works</span>
            <h2 className="reveal delay-100 text-4xl font-black text-slate-900 dark:text-white mb-10">Four steps to <span className="gradient-text">smarter expenses</span></h2>
            <div className="space-y-8">
              <Step n="1" icon={FileCheck}   title="Submit Expense"     desc="Employee submits via the dashboard — OCR auto-fills from receipt photos, and the India map pins the location."/>
              <Step n="2" icon={Brain}        title="AI Analyses"        desc="XGBoost model instantly predicts annual spend trajectory and flags any category approaching budget threshold."/>
              <Step n="3" icon={Bell}         title="Manager Notified"   desc="The assigned manager receives a real-time notification with full context. One-click approve or reject."/>
              <Step n="4" icon={TrendingDown} title="Cost Recommendations" desc="Post-approval, the AI generates personalised recommendations — book flights now, consolidate vendors, use preferred hotels."/>
            </div>
          </div>
          {/* Animated SVG diagram */}
          <div className="reveal-right flex justify-center">
            <svg viewBox="0 0 300 340" className="w-full max-w-xs">
              <defs>
                <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2563eb"/><stop offset="100%" stopColor="#0d9488"/>
                </linearGradient>
              </defs>
              {/* Connecting lines */}
              {[60,135,210].map((y,i)=>(
                <line key={i} x1="150" y1={y+35} x2="150" y2={y+70} stroke="#e2e8f0" strokeWidth="2" strokeDasharray="4 3"/>
              ))}
              {/* Step circles */}
              {[
                [60,  'Submit',   '#2563eb', FileCheck],
                [135, 'AI',       '#6366f1', Brain],
                [210, 'Approve',  '#0d9488', Bell],
                [285, 'Optimise', '#d97706', TrendingDown],
              ].map(([y,label,c])=>(
                <g key={label}>
                  <circle cx="150" cy={y} r="32" fill={c} opacity="0.12"/>
                  <circle cx="150" cy={y} r="24" fill={c} opacity="0.9"/>
                  <text x="150" y={y+5} textAnchor="middle" fill="white" fontSize="11" fontWeight="700">{label}</text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </section>

      {/* ── AI SECTION ── */}
      <section className="py-24 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30"><ParticleCanvas dark/></div>
        <div className="relative z-10 max-w-4xl mx-auto px-5 text-center">
          <span className="reveal inline-flex items-center gap-2 bg-blue-500/15 border border-blue-500/25 text-blue-300 text-xs font-bold px-4 py-2 rounded-full mb-6">
            <Brain size={13}/> Powered by XGBoost
          </span>
          <h2 className="reveal delay-100 text-4xl md:text-5xl font-black text-white mb-5">The only expense tool that <span className="gradient-text">predicts the future</span></h2>
          <p className="reveal delay-200 text-slate-400 text-lg leading-relaxed mb-10 max-w-2xl mx-auto">
            Traditional tools show you what happened. ExpenseFlow AI shows you what's <em>going to happen</em> — and exactly what to do about it before it costs you money.
          </p>
          <div className="reveal delay-300 grid sm:grid-cols-3 gap-4 mb-10">
            {[
              ['₹18,500','Average saved per employee per year'],
              ['3 weeks','Advance alert lead time before overshoot'],
              ['98%',    'XGBoost prediction accuracy on test data'],
            ].map(([v,l])=>(
              <div key={l} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <p className="text-3xl font-black gradient-text mb-1">{v}</p>
                <p className="text-slate-400 text-sm">{l}</p>
              </div>
            ))}
          </div>
          <button onClick={() => onNavigate('login')} className="reveal delay-400 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white font-bold hover:opacity-90 transition-opacity shadow-xl hover:shadow-blue-500/30">
            Start saving now <ArrowRight size={16}/>
          </button>
        </div>
      </section>

      {/* ── CTA FOOTER ── */}
      <section className="py-16 bg-white dark:bg-slate-900 text-center">
        <div className="max-w-2xl mx-auto px-5">
          <h2 className="reveal text-3xl font-black text-slate-900 dark:text-white mb-4">Ready to cut your travel spend by 30%?</h2>
          <p className="reveal delay-100 text-slate-500 dark:text-slate-400 mb-7">Join 2,400+ employees using AI-powered expense management.</p>
          <div className="reveal delay-200 flex flex-wrap gap-3 justify-center">
            <button onClick={() => onNavigate('login')} className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white font-bold text-sm hover:opacity-90 transition-opacity">Sign In Now</button>
            <button onClick={() => onNavigate('faq')}   className="px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Read FAQs</button>
          </div>
        </div>
      </section>

    </div>
  );
}
