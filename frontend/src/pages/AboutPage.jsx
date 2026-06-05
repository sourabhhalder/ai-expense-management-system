import React from 'react';
import {
  AlertCircle, ArrowRight, Bell, Brain, BarChart3, CheckCircle2,
  Clock, DollarSign, FileCheck, Globe, Layers3, Shield,
  Sparkles, TrendingDown, TrendingUp, Users, Zap,
} from 'lucide-react';
import { useScrollReveal } from '../hooks/useScrollReveal';

function Section({ children, className = '' }) {
  return <section className={`py-20 px-5 ${className}`}>{children}</section>;
}
function Reveal({ children, className = '', dir = '' }) {
  const [ref] = useScrollReveal();
  return <div ref={ref} className={`reveal${dir?'-'+dir:''} ${className}`}>{children}</div>;
}
function Tag({ children }) {
  return <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-full mb-4">{children}</span>;
}
function DiffCard({ icon: Icon, title, desc, color }) {
  const [ref] = useScrollReveal();
  return (
    <div ref={ref} className="reveal glow-card bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}><Icon size={22}/></div>
      <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">{title}</h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

export default function AboutPage({ onNavigate }) {
  return (
    <div className="bg-white dark:bg-slate-950 overflow-x-hidden">

      {/* ── HERO ── */}
      <section className="relative bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 py-24 px-5 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(circle at 30% 60%,rgba(37,99,235,0.3),transparent 50%),radial-gradient(circle at 70% 30%,rgba(13,148,136,0.3),transparent 50%)'}}/>
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="animate-fade-up inline-flex items-center gap-2 bg-blue-500/15 border border-blue-400/30 text-blue-300 text-xs font-bold px-4 py-2 rounded-full mb-6">
            <Layers3 size={13}/> About ExpenseFlow AI
          </div>
          <h1 className="animate-fade-up delay-100 text-5xl font-black text-white mb-5 leading-tight">
            Built to make your expenses<br/><span className="gradient-text">work for you</span>
          </h1>
          <p className="animate-fade-up delay-200 text-slate-400 text-lg leading-relaxed max-w-2xl mx-auto">
            ExpenseFlow AI is an enterprise expense management platform that goes beyond tracking — it <em>predicts</em> what you'll spend, tells you <em>how to spend less</em>, and automates everything in between.
          </p>
        </div>
      </section>

      {/* ── MISSION ── */}
      <Section className="bg-white dark:bg-slate-900 max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <Reveal dir="left">
            <Tag>Our Mission</Tag>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-5">Stop reacting to expenses. <span className="gradient-text">Start predicting them.</span></h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
              Every company we spoke to had the same problem: finance teams found out about budget overruns <em>after</em> they happened. Reports were filed, rebates were lost, and nothing changed for next quarter.
            </p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              We built ExpenseFlow AI to invert this model. Our XGBoost engine — trained on real-world SAP Concur data — scores every expense submission in milliseconds and projects the full-year impact. You get a heads-up when action still makes a difference.
            </p>
          </Reveal>
          <Reveal dir="right">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['#ef4444','Before','Expenses tracked after the fact. Budget overruns discovered at month-end.'],
                ['#22c55e','After', 'AI predicts overrun 3 weeks early. Manager books flights in advance. Saves 28%.'],
              ].map(([c,t,d])=>(
                <div key={t} className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl p-4">
                  <span className="inline-block text-xs font-extrabold px-2.5 py-1 rounded-full mb-3 text-white" style={{background:c}}>{t}</span>
                  <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{d}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ── HOW IT'S DIFFERENT ── */}
      <Section className="bg-slate-50 dark:bg-slate-950 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <Reveal><Tag>Why ExpenseFlow AI is different</Tag></Reveal>
          <Reveal className="delay-100"><h2 className="text-4xl font-black text-slate-900 dark:text-white">Not another expense tracker.<br/><span className="gradient-text">A cost reduction engine.</span></h2></Reveal>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <DiffCard icon={Brain}       title="ML-Driven, Not Rule-Driven"       color="bg-blue-50 dark:bg-blue-900/30 text-blue-600"    desc="Most tools apply static policy rules. We use a trained XGBoost gradient-boosted regressor that learns from your actual spend patterns and improves over time." />
          <DiffCard icon={TrendingDown}title="Proactive Cost Reduction"          color="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600" desc="When the model detects you're on course for an overshoot, it fires early-action alerts with specific recommendations: book now, use a preferred vendor, cap daily meals." />
          <DiffCard icon={Bell}        title="3-Week Early Warning System"       color="bg-amber-50 dark:bg-amber-900/30 text-amber-600"  desc="Our system calculates the advance lead time needed for each saving action (flights need 21 days, hotels need 14) and alerts you precisely that far ahead." />
          <DiffCard icon={Zap}         title="OCR + Zero-Touch Entry"            color="bg-violet-50 dark:bg-violet-900/30 text-violet-600" desc="Point your phone at a receipt. Tesseract OCR extracts vendor, amount, tax, and date. The form fills itself. Zero manual entry for 90% of submissions." />
          <DiffCard icon={Globe}       title="Location-Aware Spend"             color="bg-teal-50 dark:bg-teal-900/30 text-teal-600"    desc="Expense location is pinned on an India map. Finance teams see regional spend concentration and flag unusual patterns (e.g., hotel claimed in City A, submitted from City B)." />
          <DiffCard icon={Shield}      title="Real-Time Policy Enforcement"      color="bg-rose-50 dark:bg-rose-900/30 text-rose-600"    desc="Every submission is scored against your policy before it reaches the manager. Per-diem violations, missing receipts, and duplicate submissions are caught instantly." />
        </div>
      </Section>

      {/* ── EARLY BOOKING DEEP-DIVE ── */}
      <Section className="bg-white dark:bg-slate-900 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <Reveal><Tag>Early Booking Savings</Tag></Reveal>
          <Reveal className="delay-100"><h2 className="text-4xl font-black text-slate-900 dark:text-white">How we save you up to<br/><span className="gradient-text-warm">35% on travel</span></h2></Reveal>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mb-12">
          {[
            { lead:'21 days early', pct:'28%', cat:'Flights',           icon:TrendingDown, color:'#2563eb', desc:'Airlines use dynamic pricing. Booking 3 weeks out locks in base fares before seats fill up, avoiding last-minute premium.' },
            { lead:'14 days early', pct:'22%', cat:'Hotels',            icon:TrendingDown, color:'#0d9488', desc:'Hotels release pre-pay discounts for bookings 2+ weeks ahead. Business hotels in metro cities see the steepest drops.' },
            { lead:'7 days early',  pct:'15%', cat:'Ground Transport',  icon:TrendingDown, color:'#7c3aed', desc:'Pre-booking corporate cab accounts vs walk-in rates. Quarterly volume contracts negotiated based on predicted usage.' },
          ].map(({ lead, pct, cat, icon: Icon, color, desc }) => {
            const [ref] = useScrollReveal();
            return (
              <div ref={ref} key={cat} className="reveal bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-6 text-center">
                <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{background:`${color}18`}}>
                  <Icon size={22} style={{color}}/>
                </div>
                <p className="text-4xl font-black mb-1" style={{color}}>−{pct}</p>
                <p className="font-bold text-slate-900 dark:text-white mb-1">{cat}</p>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full inline-block mb-3">{lead}</p>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            );
          })}
        </div>
        <Reveal>
          <div className="bg-gradient-to-r from-blue-50 to-teal-50 dark:from-blue-900/20 dark:to-teal-900/20 border border-blue-100 dark:border-blue-800 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0"><AlertCircle size={20}/></div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-base">How the early-alert engine works</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  Every 24 hours the XGBoost model re-runs on the latest approved expenses. When a department's projected annual spend crosses 80% of budget, <strong>and</strong> the next trip hasn't been booked yet, the system calculates the optimal booking window for each category (flights=21 days, hotels=14 days, cabs=7 days). If the current date falls within that window, a high-priority alert fires to both the employee and their manager — including the specific amount they stand to save by booking today vs. waiting.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ── TECH STACK ── */}
      <Section className="bg-slate-950 max-w-5xl mx-auto text-center">
        <Reveal><Tag>Technology</Tag></Reveal>
        <Reveal className="delay-100"><h2 className="text-4xl font-black text-white mb-10">Built on enterprise-grade tech</h2></Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            ['⚛️','React 19','Vite 8 · Tailwind v4'],
            ['🧠','XGBoost','Gradient-boosted ML'],
            ['🐍','FastAPI','Python AI service'],
            ['🟩','Express 5','Node.js API gateway'],
            ['🗺️','react-leaflet','OpenStreetMap · Nominatim'],
            ['📊','Recharts','Charts & visualisations'],
            ['🔐','JWT','Secure token auth'],
            ['🔍','Tesseract OCR','Receipt extraction'],
          ].map(([e,n,s])=>{
            const [ref] = useScrollReveal();
            return (
              <div ref={ref} key={n} className="reveal bg-white/5 border border-white/10 rounded-xl p-4 text-left hover:bg-white/8 transition-colors">
                <p className="text-2xl mb-1">{e}</p>
                <p className="font-bold text-white text-sm">{n}</p>
                <p className="text-slate-400 text-xs">{s}</p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* ── CTA ── */}
      <Section className="bg-white dark:bg-slate-900 text-center max-w-2xl mx-auto">
        <Reveal><h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4">Try ExpenseFlow AI today</h2></Reveal>
        <Reveal className="delay-100"><p className="text-slate-500 dark:text-slate-400 mb-6">Sign in and see your first AI-powered forecast in under 60 seconds.</p></Reveal>
        <Reveal className="delay-200">
          <button onClick={()=>onNavigate('login')} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-teal-600 text-white font-bold hover:opacity-90 transition-opacity shadow-lg">
            Get Started <ArrowRight size={16}/>
          </button>
        </Reveal>
      </Section>

    </div>
  );
}
