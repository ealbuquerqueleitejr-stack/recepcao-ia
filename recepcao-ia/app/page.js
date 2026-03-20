'use client';
// app/page.js  –  Main app (auth-protected)
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';

// ─── CSS ──────────────────────────────────────────────────────────────────────
const styles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0b0d12; --surface: #111318; --surface2: #181b22; --surface3: #1e222c;
    --border: #252932; --border2: #2e3340;
    --accent: #c8f55a; --accent-dim: #aad445; --accent-glow: rgba(200,245,90,0.12);
    --red: #ff5e5e; --blue: #5eb8ff;
    --text: #eef0f4; --text2: #7f8899; --text3: #444c5c;
    --r: 16px; --r-sm: 10px; --font: 'Poppins', sans-serif; --mono: 'DM Mono', monospace;
  }
  html, body, #root { height: 100%; background: var(--bg); color: var(--text); font-family: var(--font); -webkit-font-smoothing: antialiased; }
  ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 99px; }
  .app { display: flex; flex-direction: column; height: 100vh; max-width: 480px; margin: 0 auto; overflow: hidden; }
  .topbar { display: flex; align-items: center; justify-content: space-between; padding: 12px 18px; border-bottom: 1px solid var(--border); background: var(--bg); flex-shrink: 0; }
  .logo { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 700; }
  .logo-mark { width: 28px; height: 28px; border-radius: 8px; background: var(--accent); display: flex; align-items: center; justify-content: center; font-size: 13px; }
  .topbar-right { display: flex; align-items: center; gap: 8px; }
  .user-pill { display: flex; align-items: center; gap: 7px; padding: 4px 10px 4px 6px; background: var(--surface2); border: 1px solid var(--border); border-radius: 99px; cursor: pointer; transition: all 0.15s; }
  .user-pill:hover { border-color: var(--border2); }
  .user-avatar { width: 22px; height: 22px; border-radius: 50%; background: var(--accent); display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: #0b0d12; overflow: hidden; }
  .user-name { font-size: 11px; font-weight: 600; color: var(--text2); }
  .btn-icon { width: 30px; height: 30px; border-radius: var(--r-sm); border: 1px solid var(--border2); background: var(--surface2); color: var(--text2); font-size: 14px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.15s; }
  .btn-icon:hover { border-color: var(--accent); color: var(--accent); }
  .screen { flex: 1; overflow-y: auto; overflow-x: hidden; }
  .nav { display: flex; border-top: 1px solid var(--border); background: var(--bg); flex-shrink: 0; }
  .nav-btn { flex: 1; padding: 9px 0 12px; display: flex; flex-direction: column; align-items: center; gap: 3px; cursor: pointer; border: none; background: none; color: var(--text3); font-family: var(--font); font-size: 9px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; transition: color 0.15s; }
  .nav-btn.active { color: var(--accent); }
  .nav-icon { font-size: 17px; }
  .list-header { padding: 18px 18px 12px; display: flex; align-items: center; justify-content: space-between; }
  .sec-lbl { font-size: 12px; font-weight: 600; color: var(--text3); text-transform: uppercase; letter-spacing: 0.7px; }
  .btn-new { background: var(--accent); color: #0b0d12; border: none; cursor: pointer; font-family: var(--font); font-size: 12px; font-weight: 700; padding: 7px 15px; border-radius: 99px; transition: all 0.15s; }
  .btn-new:hover { background: var(--accent-dim); }
  .client-card { margin: 0 14px 9px; padding: 13px 15px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); cursor: pointer; display: flex; align-items: center; gap: 11px; transition: all 0.15s; }
  .client-card:hover { border-color: var(--border2); background: var(--surface2); }
  .avatar { width: 40px; height: 40px; border-radius: 50%; flex-shrink: 0; background: var(--surface3); border: 1px solid var(--border2); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: var(--accent); }
  .c-info { flex: 1; min-width: 0; } .c-name { font-size: 13px; font-weight: 600; margin-bottom: 2px; } .c-prev { font-size: 11px; color: var(--text2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .c-right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
  .t-lbl { font-size: 10px; color: var(--text3); font-family: var(--mono); }
  .pill { font-size: 9px; font-weight: 600; padding: 2px 7px; border-radius: 99px; background: var(--accent-glow); color: var(--accent); border: 1px solid rgba(200,245,90,0.25); }
  .pill.r { background: rgba(255,94,94,0.1); color: var(--red); border-color: rgba(255,94,94,0.25); }
  .empty { text-align: center; padding: 56px 22px; color: var(--text3); } .empty-icon { font-size: 36px; margin-bottom: 11px; } .empty p { font-size: 13px; line-height: 1.65; }
  .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.65); backdrop-filter: blur(6px); z-index: 100; display: flex; align-items: flex-end; justify-content: center; }
  .sheet { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r) var(--r) 0 0; padding: 20px 18px 28px; width: 100%; max-width: 480px; animation: up 0.22s ease; }
  @keyframes up { from { transform: translateY(100%); opacity: 0; } to { transform: none; opacity: 1; } }
  .sheet-title { font-size: 15px; font-weight: 700; margin-bottom: 16px; }
  .field { margin-bottom: 13px; } .f-lbl { font-size: 11px; color: var(--text2); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; }
  .inp { width: 100%; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--r-sm); color: var(--text); font-family: var(--font); font-size: 13px; padding: 10px 12px; outline: none; transition: border-color 0.15s; }
  .inp:focus { border-color: var(--accent); } .inp::placeholder { color: var(--text3); } select.inp { cursor: pointer; }
  .row-btns { display: flex; gap: 8px; margin-top: 6px; }
  .btn-cancel { flex: 1; padding: 11px; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--r-sm); color: var(--text2); font-family: var(--font); font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.15s; }
  .btn-cancel:hover { color: var(--text); }
  .btn-ok { flex: 2; padding: 11px; background: var(--accent); border: none; border-radius: var(--r-sm); color: #0b0d12; font-family: var(--font); font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.15s; }
  .btn-ok:hover { background: var(--accent-dim); } .btn-ok:disabled { opacity: 0.4; cursor: not-allowed; }
  .chat-wrap { display: flex; flex-direction: column; height: 100%; }
  .chat-hdr { padding: 12px 14px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 9px; background: var(--bg); flex-shrink: 0; }
  .sq-btn { width: 32px; height: 32px; border-radius: var(--r-sm); flex-shrink: 0; background: var(--surface2); border: 1px solid var(--border); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 14px; color: var(--text2); transition: all 0.15s; }
  .sq-btn:hover { border-color: var(--accent); color: var(--accent); }
  .ch-name { font-size: 14px; font-weight: 700; } .ch-sub { font-size: 10px; color: var(--text3); margin-top: 1px; }
  .chat-body { flex: 1; overflow-y: auto; padding: 14px 14px 8px; display: flex; flex-direction: column; gap: 9px; }
  .bubble { max-width: 87%; padding: 10px 13px; font-size: 13px; line-height: 1.55; border-radius: 14px; }
  .b-lbl { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 4px; opacity: 0.55; }
  .b-client { background: var(--surface2); border: 1px solid var(--border); align-self: flex-start; border-radius: 4px 14px 14px 14px; }
  .b-ai { background: var(--accent); color: #0b0d12; align-self: flex-end; border-radius: 14px 4px 14px 14px; font-weight: 500; }
  .b-copy { display: flex; justify-content: flex-end; margin-top: 6px; }
  .btn-cp { background: rgba(0,0,0,0.18); border: none; cursor: pointer; font-family: var(--mono); font-size: 10px; color: #0b0d12; padding: 3px 8px; border-radius: 99px; }
  .btn-cp:hover { background: rgba(0,0,0,0.3); }
  .gen-pill { align-self: flex-end; display: flex; align-items: center; gap: 7px; background: var(--accent-glow); border: 1px solid rgba(200,245,90,0.25); border-radius: var(--r-sm); padding: 6px 11px; font-size: 11px; color: var(--accent); font-weight: 500; }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); animation: pulse 1s infinite; }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.7)} }
  .chat-foot { flex-shrink: 0; padding: 9px 13px 11px; border-top: 1px solid var(--border); background: var(--bg); display: flex; flex-direction: column; gap: 7px; }
  .qrow { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 1px; } .qrow::-webkit-scrollbar { display: none; }
  .qbtn { white-space: nowrap; flex-shrink: 0; padding: 5px 11px; border-radius: 99px; background: var(--surface2); border: 1px solid var(--border2); color: var(--text2); font-family: var(--font); font-size: 11px; font-weight: 500; cursor: pointer; transition: all 0.15s; }
  .qbtn:hover { border-color: var(--accent); color: var(--accent); }
  .inp-row { display: flex; gap: 7px; align-items: flex-end; }
  .txta { flex: 1; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--r-sm); color: var(--text); font-family: var(--font); font-size: 13px; line-height: 1.5; padding: 9px 11px; outline: none; resize: none; min-height: 42px; max-height: 100px; transition: border-color 0.15s; }
  .txta:focus { border-color: var(--accent); } .txta::placeholder { color: var(--text3); }
  .btn-send { width: 42px; height: 42px; border-radius: var(--r-sm); flex-shrink: 0; background: var(--accent); border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; transition: all 0.15s; }
  .btn-send:hover:not(:disabled) { background: var(--accent-dim); } .btn-send:disabled { opacity: 0.35; cursor: not-allowed; }
  .panel { position: fixed; inset: 0; max-width: 480px; margin: 0 auto; background: var(--bg); z-index: 60; overflow-y: auto; animation: up 0.2s ease; }
  .panel-hdr { padding: 13px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; position: sticky; top: 0; background: var(--bg); z-index: 1; }
  .panel-body { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); padding: 13px; }
  .card-ttl { font-size: 11px; color: var(--text3); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px; }
  .s-row { display: flex; justify-content: space-between; align-items: center; padding: 5px 0; border-bottom: 1px solid var(--border); } .s-row:last-child { border: none; }
  .s-lbl { font-size: 12px; color: var(--text2); } .s-val { font-size: 12px; font-weight: 600; font-family: var(--mono); color: var(--accent); }
  .tags { display: flex; flex-wrap: wrap; gap: 5px; }
  .tag { font-size: 11px; font-weight: 500; padding: 3px 9px; border-radius: 99px; background: var(--surface2); border: 1px solid var(--border2); color: var(--text2); }
  .tag.g { background: var(--accent-glow); color: var(--accent); border-color: rgba(200,245,90,0.25); }
  .tag.r { background: rgba(255,94,94,0.08); color: var(--red); border-color: rgba(255,94,94,0.25); }
  .txta-n { width: 100%; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--r-sm); color: var(--text); font-family: var(--font); font-size: 13px; padding: 9px 11px; outline: none; resize: none; min-height: 75px; }
  .txta-n:focus { border-color: var(--accent); }
  .btn-full { width: 100%; padding: 10px; background: var(--accent); border: none; border-radius: var(--r-sm); color: #0b0d12; font-family: var(--font); font-size: 13px; font-weight: 700; cursor: pointer; margin-top: 7px; }
  .btn-full:hover { background: var(--accent-dim); }
  .an-body { padding: 16px; display: flex; flex-direction: column; gap: 11px; }
  .big-stat { display: flex; align-items: center; gap: 13px; } .b-emoji { font-size: 24px; width: 42px; text-align: center; }
  .b-num { font-size: 26px; font-weight: 700; font-family: var(--mono); color: var(--accent); line-height: 1; } .b-sub { font-size: 11px; color: var(--text2); margin-top: 2px; }
  .obj-list { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; width: 100%; }
  .obj-row { display: flex; align-items: center; gap: 7px; } .obj-lbl { font-size: 11px; color: var(--text2); flex: 1; }
  .obj-track { flex: 2; height: 4px; background: var(--surface3); border-radius: 99px; overflow: hidden; } .obj-fill { height: 100%; border-radius: 99px; background: var(--accent); }
  .obj-n { font-size: 11px; font-family: var(--mono); color: var(--text3); width: 18px; text-align: right; }
  .set-body { padding: 16px; display: flex; flex-direction: column; gap: 14px; padding-bottom: 28px; }
  .set-intro { font-size: 12px; color: var(--text2); line-height: 1.6; padding: 12px; background: var(--surface2); border: 1px solid var(--border); border-radius: var(--r); }
  .set-intro b { color: var(--accent); }
  .cat-sec { } .cat-lbl { font-size: 11px; font-weight: 700; color: var(--text3); text-transform: uppercase; letter-spacing: 0.7px; margin-bottom: 8px; display: flex; align-items: center; gap: 5px; }
  .chip-grid { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { padding: 6px 12px; border-radius: 99px; font-size: 11px; font-weight: 500; border: 1px solid var(--border2); background: var(--surface2); color: var(--text2); cursor: pointer; font-family: var(--font); transition: all 0.15s; }
  .chip:hover { border-color: var(--border); color: var(--text); }
  .chip.on { background: var(--accent-glow); border-color: rgba(200,245,90,0.4); color: var(--accent); font-weight: 600; }
  .sel-list { display: flex; flex-direction: column; gap: 9px; }
  .proc-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); padding: 13px; }
  .proc-top { font-size: 13px; font-weight: 700; margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between; }
  .proc-fields { display: flex; flex-direction: column; gap: 8px; } .proc-fields .inp { font-size: 12px; padding: 8px 10px; }
  .btn-rm { background: rgba(255,94,94,0.1); border: 1px solid rgba(255,94,94,0.2); color: var(--red); font-size: 10px; font-weight: 600; font-family: var(--font); padding: 3px 8px; border-radius: 99px; cursor: pointer; }
  .pay-row { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 2px; }
  .pay-chip { padding: 4px 10px; border-radius: 99px; font-size: 10px; font-weight: 500; border: 1px solid var(--border2); background: var(--surface2); color: var(--text2); cursor: pointer; font-family: var(--font); transition: all 0.15s; }
  .pay-chip.on { background: rgba(94,184,255,0.1); border-color: rgba(94,184,255,0.3); color: var(--blue); }
  .custom-row { display: flex; gap: 7px; } .custom-row .inp { flex: 1; font-size: 12px; padding: 8px 10px; }
  .btn-add { padding: 8px 13px; background: var(--surface3); border: 1px solid var(--border2); border-radius: var(--r-sm); color: var(--text2); font-family: var(--font); font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
  .btn-add:hover { border-color: var(--accent); color: var(--accent); }
  .btn-save { width: 100%; padding: 13px; background: var(--accent); border: none; border-radius: var(--r); color: #0b0d12; font-family: var(--font); font-size: 14px; font-weight: 700; cursor: pointer; }
  .btn-save:hover { background: var(--accent-dim); }
  .toast { position: fixed; bottom: 68px; left: 50%; transform: translateX(-50%); background: var(--surface3); border: 1px solid var(--border2); color: var(--text); font-size: 12px; font-weight: 500; padding: 9px 16px; border-radius: 99px; z-index: 300; animation: tup 0.2s ease, taway 0.3s ease 1.5s forwards; white-space: nowrap; }
  @keyframes tup { from{opacity:0;transform:translateX(-50%) translateY(6px)} to{opacity:1;transform:translateX(-50%)} }
  @keyframes taway { to{opacity:0;transform:translateX(-50%) translateY(6px)} }
  .skeleton { background: var(--surface2); border-radius: 8px; animation: shimmer 1.4s infinite; }
  @keyframes shimmer { 0%{opacity:0.5} 50%{opacity:1} 100%{opacity:0.5} }
  .logout-menu { position: fixed; top: 54px; right: calc((100vw - 480px)/2 + 14px); background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); padding: 6px; z-index: 200; min-width: 150px; box-shadow: 0 8px 32px rgba(0,0,0,0.5); animation: fadeIn 0.15s ease; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(-4px)} to{opacity:1;transform:none} }
  .logout-item { padding: 9px 14px; border-radius: 8px; font-size: 13px; cursor: pointer; color: var(--text2); display: flex; align-items: center; gap: 8px; }
  .logout-item:hover { background: var(--surface2); color: var(--text); }
  .logout-item.danger { color: var(--red); }
  .loading-screen { display: flex; align-items: center; justify-content: center; height: 100vh; flex-direction: column; gap: 12px; background: var(--bg); color: var(--text2); font-size: 13px; }
`;

// ─── Constants ────────────────────────────────────────────────────────────────
const CATALOGUE = [
  { cat: "Rosto", emoji: "✨", items: ["Botox", "Preenchimento Facial", "Bioestimulador", "Skinbooster", "Peeling", "Microagulhamento", "Limpeza de Pele"] },
  { cat: "Corpo", emoji: "💪", items: ["Endolaser", "Lipocavitação", "Criolipólise", "Radiofrequência", "Preenchimento Corporal"] },
  { cat: "Laser & Depilação", emoji: "💡", items: ["Depilação a Laser", "Tratamento de Pele com Laser"] },
  { cat: "Outros", emoji: "📋", items: ["Consulta / Avaliação"] },
];
const PAYMENT_OPTS = ["Dinheiro", "PIX", "Débito", "Crédito à vista", "Parcelado 3x", "Parcelado 6x", "Parcelado 12x"];

// ─── API Helpers ──────────────────────────────────────────────────────────────
const api = {
  get:    (url)       => fetch(url).then(r => r.json()),
  post:   (url, body) => fetch(url, { method: 'POST',   headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  patch:  (url, body) => fetch(url, { method: 'PATCH',  headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  put:    (url, body) => fetch(url, { method: 'PUT',    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()),
  del:    (url)       => fetch(url, { method: 'DELETE' }).then(r => r.json()),
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const ago = ts => { if (!ts) return ''; const d = Date.now() - new Date(ts).getTime(); if (d < 60000) return 'agora'; if (d < 3600000) return `${Math.floor(d/60000)}m`; if (d < 86400000) return `${Math.floor(d/3600000)}h`; return `${Math.floor(d/86400000)}d`; };
const initials = n => n?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';
const detectObj = t => { const s = t.toLowerCase(); const r = []; if (/car[ao]|preç|valor|dinheiro/.test(s)) r.push('preço'); if (/pensar|depois|ligar|ver|talvez/.test(s)) r.push('vai pensar'); if (/dói|doi|dor|doer|machuca/.test(s)) r.push('medo de dor'); if (/dura|duração|tempo/.test(s)) r.push('durabilidade'); return r; };
const detectInt = (t, procs) => { const s = t.toLowerCase(); return procs.filter(p => s.includes(p.name.toLowerCase().split(' ')[0])).map(p => p.name); };

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [clients, setClients]       = useState([]);
  const [procs, setProcs]           = useState([]);
  const [analytics, setAnalytics]   = useState({ total: 0, objs: {} });
  const [screen, setScreen]         = useState('list');
  const [activeClient, setActive]   = useState(null);
  const [showNew, setShowNew]       = useState(false);
  const [showInfo, setShowInfo]     = useState(false);
  const [showUserMenu, setUserMenu] = useState(false);
  const [newName, setNewName]       = useState('');
  const [newInt, setNewInt]         = useState('');
  const [input, setInput]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [toast, setToast]           = useState(null);
  const [notes, setNotes]           = useState('');
  const chatEnd = useRef(null);

  // ── Auth guard
  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/login');
  }, [status, router]);

  // ── Load data on mount
  useEffect(() => {
    if (status !== 'authenticated') return;
    (async () => {
      setDataLoading(true);
      try {
        const [c, p] = await Promise.all([api.get('/api/clients'), api.get('/api/procedures')]);
        setClients(Array.isArray(c) ? c : []);
        setProcs(Array.isArray(p) ? p : []);
        // Compute analytics from clients
        const objs = {};
        (Array.isArray(c) ? c : []).forEach(cl => (cl.objections || []).forEach(o => { objs[o] = (objs[o] || 0) + 1; }));
        const totalResps = (Array.isArray(c) ? c : []).reduce((s, cl) => s + (cl.messageCount || 0), 0);
        setAnalytics({ total: totalResps, objs });
      } catch (err) { console.error(err); }
      setDataLoading(false);
    })();
  }, [status]);

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: 'smooth' }); }, [activeClient?.messages, loading]);

  const msg = m => { setToast(m); setTimeout(() => setToast(null), 1800); };

  const openClient = async (c) => {
    setActive({ ...c, messages: [] }); setNotes(c.notes || ''); setScreen('chat');
    // Load full client with messages
    try {
      const full = await api.get(`/api/clients/${c.id}`);
      setActive(full); setNotes(full.notes || '');
    } catch {}
  };

  const createClient = async () => {
    if (!newName.trim()) return;
    try {
      const { id } = await api.post('/api/clients', { name: newName.trim(), interests: newInt ? [newInt] : [] });
      const newClient = { id, name: newName.trim(), interests: newInt ? [newInt] : [], objections: [], notes: '', messages: [], updatedAt: new Date().toISOString(), createdAt: new Date().toISOString() };
      setClients(prev => [newClient, ...prev]);
      setShowNew(false); setNewName(''); setNewInt('');
      setActive(newClient); setScreen('chat');
    } catch { msg('Erro ao criar cliente.'); }
  };

  const generate = async (text) => {
    if (!text.trim() || loading || !activeClient) return;
    const newO = detectObj(text), newI = detectInt(text, procs);

    // Optimistic update
    const clientMsg = { id: Date.now().toString(), role: 'client', content: text.trim(), userMessage: text.trim(), ts: new Date().toISOString() };
    const updClient = {
      ...activeClient,
      messages: [...(activeClient.messages || []), clientMsg],
      objections: [...new Set([...(activeClient.objections || []), ...newO])],
      interests: [...new Set([...(activeClient.interests || []), ...newI])],
      updatedAt: new Date().toISOString(),
    };
    setActive(updClient); setInput(''); setLoading(true);

    try {
      // Call server-side AI endpoint (API key is safe)
      const { response: aiText, error } = await api.post('/api/generate', {
        client: updClient,
        procedures: procs,
        message: text.trim(),
      });

      if (error) throw new Error(error);

      const aiMsg = { id: (Date.now() + 1).toString(), role: 'ai', content: aiText, ts: new Date().toISOString() };
      const fin = { ...updClient, messages: [...updClient.messages, aiMsg] };
      setActive(fin);

      // Save to DB
      await Promise.all([
        api.post('/api/messages', { clientId: activeClient.id, userMessage: text.trim(), aiResponse: aiText }),
        api.patch(`/api/clients/${activeClient.id}`, { objections: fin.objections, interests: fin.interests }),
      ]);

      // Update client list preview
      setClients(prev => prev.map(c => c.id === fin.id ? { ...c, updatedAt: fin.updatedAt, interests: fin.interests, objections: fin.objections } : c));
      setAnalytics(prev => {
        const objs = { ...prev.objs }; newO.forEach(o => { objs[o] = (objs[o] || 0) + 1; });
        return { total: prev.total + 1, objs };
      });
    } catch (err) {
      console.error(err);
      msg('Erro ao gerar resposta. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const quick = type => generate({ price: 'Está caro, não tenho dinheiro pra isso agora.', close: 'Tudo bem, quero agendar uma consulta.', reengage: 'Oi! Queria saber mais sobre os procedimentos.' }[type]);
  const copy = t => navigator.clipboard.writeText(t).then(() => msg('✓ Copiado!'));

  const saveNotes = async () => {
    if (!activeClient) return;
    await api.patch(`/api/clients/${activeClient.id}`, { notes });
    setActive(prev => ({ ...prev, notes }));
    msg('Notas salvas!');
  };

  const saveProcs = async (list) => {
    await api.put('/api/procedures', list);
    setProcs(list);
    msg('✓ Procedimentos salvos!');
    setScreen('list');
  };

  if (status === 'loading' || (status === 'authenticated' && dataLoading)) {
    return (
      <>
        <style>{styles}</style>
        <div className="loading-screen">
          <div style={{ fontSize: 28 }}>✦</div>
          <span>Carregando...</span>
        </div>
      </>
    );
  }
  if (status === 'unauthenticated') return null;

  const userName = session?.user?.name?.split(' ')[0] || 'Você';
  const userImage = session?.user?.image;

  return (
    <>
      <style>{styles}</style>
      <div className="app" onClick={() => setUserMenu(false)}>
        {/* TOP BAR */}
        <div className="topbar">
          <div className="logo"><div className="logo-mark">✦</div>Recepção IA</div>
          <div className="topbar-right">
            <div className="user-pill" onClick={e => { e.stopPropagation(); setUserMenu(m => !m); }}>
              <div className="user-avatar">
                {userImage ? <img src={userImage} width={22} height={22} style={{ borderRadius: '50%' }} alt="" /> : initials(session?.user?.name)}
              </div>
              <span className="user-name">{userName}</span>
              <span style={{ fontSize: 9, color: 'var(--text3)' }}>▾</span>
            </div>
            <button className="btn-icon" onClick={() => setScreen('settings')} title="Procedimentos">⚙️</button>
          </div>
        </div>

        {/* USER MENU */}
        {showUserMenu && (
          <div className="logout-menu" onClick={e => e.stopPropagation()}>
            <div className="logout-item" style={{ fontSize: 12, color: 'var(--text3)', paddingBottom: 6 }}>{session?.user?.email}</div>
            <div className="logout-item danger" onClick={() => signOut({ callbackUrl: '/login' })}>
              <span>🚪</span> Sair da conta
            </div>
          </div>
        )}

        {/* SCREENS */}
        <div className="screen">
          {screen === 'list'      && <ClientList clients={clients} procs={procs} onOpen={openClient} onNew={() => setShowNew(true)} />}
          {screen === 'chat'      && activeClient && <ChatScreen client={activeClient} input={input} setInput={setInput} loading={loading} onGen={generate} onQuick={quick} onBack={() => setScreen('list')} onInfo={() => setShowInfo(true)} onCopy={copy} chatEnd={chatEnd} />}
          {screen === 'analytics' && <AnalyticsScreen analytics={analytics} clients={clients} />}
          {screen === 'settings'  && <SettingsScreen savedProcs={procs} onSave={saveProcs} onBack={() => setScreen('list')} />}
        </div>

        {/* NAV */}
        {screen !== 'settings' && (
          <nav className="nav">
            <button className={`nav-btn ${screen === 'list' ? 'active' : ''}`} onClick={() => setScreen('list')}><span className="nav-icon">👥</span>Clientes</button>
            <button className={`nav-btn ${screen === 'chat' ? 'active' : ''}`} onClick={() => activeClient ? setScreen('chat') : setShowNew(true)}><span className="nav-icon">💬</span>Chat</button>
            <button className={`nav-btn ${screen === 'analytics' ? 'active' : ''}`} onClick={() => setScreen('analytics')}><span className="nav-icon">📊</span>Métricas</button>
          </nav>
        )}

        {/* NEW CLIENT MODAL */}
        {showNew && (
          <div className="overlay" onClick={() => setShowNew(false)}>
            <div className="sheet" onClick={e => e.stopPropagation()}>
              <div className="sheet-title">Novo Cliente</div>
              <div className="field"><div className="f-lbl">Nome</div><input className="inp" placeholder="Ex: Ana Lima" value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && createClient()} autoFocus /></div>
              <div className="field"><div className="f-lbl">Interesse principal (opcional)</div>
                <select className="inp" value={newInt} onChange={e => setNewInt(e.target.value)}>
                  <option value="">Selecionar...</option>
                  {(procs.length ? procs : CATALOGUE.flatMap(c => c.items.map(i => ({ name: i })))).map(p => <option key={p.name}>{p.name}</option>)}
                </select>
              </div>
              <div className="row-btns">
                <button className="btn-cancel" onClick={() => setShowNew(false)}>Cancelar</button>
                <button className="btn-ok" onClick={createClient} disabled={!newName.trim()}>Criar</button>
              </div>
            </div>
          </div>
        )}

        {/* INFO PANEL */}
        {showInfo && activeClient && <InfoPanel client={activeClient} notes={notes} setNotes={setNotes} onClose={() => setShowInfo(false)} onSave={saveNotes} />}

        {toast && <div className="toast">{toast}</div>}
      </div>
    </>
  );
}

// ─── Screens ──────────────────────────────────────────────────────────────────
function ClientList({ clients, procs, onOpen, onNew }) {
  return (
    <>
      <div className="list-header"><span className="sec-lbl">Clientes ({clients.length})</span><button className="btn-new" onClick={onNew}>+ Novo</button></div>
      {clients.length === 0
        ? <div className="empty"><div className="empty-icon">💬</div><p>Nenhum cliente ainda.<br />Crie um novo para começar.</p></div>
        : [...clients].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).map(c => {
            const lastMsg = c.lastMessage || '';
            return (
              <div key={c.id} className="client-card" onClick={() => onOpen(c)}>
                <div className="avatar">{initials(c.name)}</div>
                <div className="c-info"><div className="c-name">{c.name}</div><div className="c-prev">{lastMsg || 'Toque para iniciar conversa'}</div></div>
                <div className="c-right">
                  <span className="t-lbl">{ago(c.updatedAt)}</span>
                  {c.interests?.[0] && <span className="pill">{c.interests[0]}</span>}
                  {c.objections?.length > 0 && <span className="pill r">objeção</span>}
                </div>
              </div>
            );
          })}
    </>
  );
}

function ChatScreen({ client, input, setInput, loading, onGen, onQuick, onBack, onInfo, onCopy, chatEnd }) {
  const ref = useRef(null);
  const resize = () => { const t = ref.current; if (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; } };
  const messages = client.messages || [];

  return (
    <div className="chat-wrap">
      <div className="chat-hdr">
        <button className="sq-btn" onClick={onBack}>←</button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="ch-name">{client.name}</div>
          <div className="ch-sub">{client.interests?.length ? client.interests.join(', ') : 'Interesse não identificado'}</div>
        </div>
        <button className="sq-btn" onClick={onInfo}>☰</button>
      </div>
      <div className="chat-body">
        {messages.length === 0 && !loading && <div className="empty" style={{ paddingTop: 28 }}><div className="empty-icon">📋</div><p>Cole uma mensagem do cliente<br />e gere uma resposta de alta conversão.</p></div>}
        {messages.map(m => {
          const isClient = m.role === 'client';
          const text = m.content || m.userMessage || m.aiResponse || '';
          return (
            <div key={m.id}>
              {isClient
                ? <div className="bubble b-client"><div className="b-lbl">Cliente</div>{m.userMessage || text}</div>
                : <div className="bubble b-ai"><div className="b-lbl" style={{ color: 'rgba(0,0,0,0.45)' }}>Sofia · IA</div>{m.aiResponse || text}<div className="b-copy"><button className="btn-cp" onClick={() => onCopy(m.aiResponse || text)}>📋 Copiar</button></div></div>}
            </div>
          );
        })}
        {loading && <div className="gen-pill"><div className="dot" />Gerando...</div>}
        <div ref={chatEnd} />
      </div>
      <div className="chat-foot">
        <div className="qrow">
          <button className="qbtn" onClick={() => onQuick('price')}>💰 Objeção de preço</button>
          <button className="qbtn" onClick={() => onQuick('close')}>✅ Fechar venda</button>
          <button className="qbtn" onClick={() => onQuick('reengage')}>🔄 Reengajar</button>
        </div>
        <div className="inp-row">
          <textarea ref={ref} className="txta" rows={1} placeholder="Cole a mensagem do cliente..." value={input} onChange={e => { setInput(e.target.value); resize(); }} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onGen(input); } }} />
          <button className="btn-send" onClick={() => onGen(input)} disabled={!input.trim() || loading}>{loading ? '⏳' : '⚡'}</button>
        </div>
      </div>
    </div>
  );
}

function InfoPanel({ client, notes, setNotes, onClose, onSave }) {
  const messages = client.messages || [];
  return (
    <div className="panel">
      <div className="panel-hdr"><button className="sq-btn" onClick={onClose}>←</button><div><div style={{ fontWeight: 700, fontSize: 14 }}>{client.name}</div><div style={{ fontSize: 10, color: 'var(--text3)' }}>Perfil do cliente</div></div></div>
      <div className="panel-body">
        <div className="card">
          <div className="card-ttl">Estatísticas</div>
          <div className="s-row"><span className="s-lbl">Mensagens</span><span className="s-val">{messages.length}</span></div>
          <div className="s-row"><span className="s-lbl">Respostas IA</span><span className="s-val">{messages.filter(m => m.role === 'ai' || m.aiResponse).length}</span></div>
          <div className="s-row"><span className="s-lbl">Cliente desde</span><span className="s-val">{client.createdAt ? new Date(client.createdAt).toLocaleDateString('pt-BR') : '—'}</span></div>
        </div>
        {client.interests?.length > 0 && <div className="card"><div className="card-ttl">Interesses</div><div className="tags">{client.interests.map(i => <span key={i} className="tag g">{i}</span>)}</div></div>}
        {client.objections?.length > 0 && <div className="card"><div className="card-ttl">Objeções levantadas</div><div className="tags">{client.objections.map(o => <span key={o} className="tag r">⚠ {o}</span>)}</div></div>}
        <div className="card"><div className="card-ttl">Notas internas</div><textarea className="txta-n" placeholder="Observações sobre este cliente..." value={notes} onChange={e => setNotes(e.target.value)} /><button className="btn-full" onClick={onSave}>Salvar Notas</button></div>
      </div>
    </div>
  );
}

function AnalyticsScreen({ analytics, clients }) {
  const totalMsgs = clients.reduce((s, c) => s + (c.messageCount || 0), 0);
  const objs = Object.entries(analytics.objs || {}).sort((a, b) => b[1] - a[1]);
  const mx = objs[0]?.[1] || 1;
  const ic = {}; clients.forEach(c => (c.interests || []).forEach(i => { ic[i] = (ic[i] || 0) + 1; }));
  return (
    <div className="an-body">
      <div className="sec-lbl" style={{ marginBottom: 4 }}>Métricas</div>
      {[{ e: '⚡', n: analytics.total, l: 'Respostas geradas' }, { e: '👥', n: clients.length, l: 'Clientes ativos' }, { e: '💬', n: totalMsgs, l: 'Mensagens total' }].map(s => (
        <div key={s.l} className="card"><div className="big-stat"><span className="b-emoji">{s.e}</span><div><div className="b-num">{s.n}</div><div className="b-sub">{s.l}</div></div></div></div>
      ))}
      {objs.length > 0 && <div className="card"><div className="card-ttl">Objeções frequentes</div><div className="obj-list">{objs.map(([o, n]) => <div key={o} className="obj-row"><span className="obj-lbl">{o}</span><div className="obj-track"><div className="obj-fill" style={{ width: `${(n / mx) * 100}%` }} /></div><span className="obj-n">{n}</span></div>)}</div></div>}
      {Object.keys(ic).length > 0 && <div className="card"><div className="card-ttl">Interesses</div><div className="tags" style={{ marginTop: 4 }}>{Object.entries(ic).sort((a, b) => b[1] - a[1]).map(([i, n]) => <span key={i} className="tag g">{i} ({n})</span>)}</div></div>}
    </div>
  );
}

function SettingsScreen({ savedProcs, onSave, onBack }) {
  const [sel, setSel] = useState(savedProcs.length ? savedProcs.map(p => ({ ...p, payment: p.paymentOptions || p.payment || [] })) : []);
  const [custom, setCustom] = useState('');
  const has = name => sel.some(p => p.name === name);
  const toggle = name => has(name) ? setSel(s => s.filter(p => p.name !== name)) : setSel(s => [...s, { id: Date.now() + name, name, price: '', payment: [], notes: '' }]);
  const upd = (id, f, v) => setSel(s => s.map(p => p.id === id ? { ...p, [f]: v } : p));
  const togglePay = (id, opt) => setSel(s => s.map(p => p.id !== id ? p : { ...p, payment: p.payment.includes(opt) ? p.payment.filter(x => x !== opt) : [...p.payment, opt] }));
  const addCustom = () => { const n = custom.trim(); if (!n || has(n)) return; setSel(s => [...s, { id: Date.now().toString(), name: n, price: '', payment: [], notes: '' }]); setCustom(''); };
  return (
    <div className="panel">
      <div className="panel-hdr"><button className="sq-btn" onClick={onBack}>←</button><div><div style={{ fontWeight: 700, fontSize: 14 }}>Configurar Procedimentos</div><div style={{ fontSize: 10, color: 'var(--text3)' }}>O que sua clínica oferece</div></div></div>
      <div className="set-body">
        <div className="set-intro">Selecione os procedimentos e adicione <b>preço</b> e <b>pagamento</b>. A IA usará essas informações ao responder clientes.</div>
        {CATALOGUE.map(cat => (
          <div key={cat.cat} className="cat-sec">
            <div className="cat-lbl"><span>{cat.emoji}</span>{cat.cat}</div>
            <div className="chip-grid">{cat.items.map(item => <button key={item} className={`chip ${has(item) ? 'on' : ''}`} onClick={() => toggle(item)}>{has(item) ? '✓ ' : ''}{item}</button>)}</div>
          </div>
        ))}
        <div className="cat-sec">
          <div className="cat-lbl">➕ Personalizado</div>
          <div className="custom-row"><input className="inp" placeholder="Nome do procedimento..." value={custom} onChange={e => setCustom(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCustom()} /><button className="btn-add" onClick={addCustom}>Adicionar</button></div>
        </div>
        {sel.length > 0 && (
          <div>
            <div className="cat-lbl" style={{ marginBottom: 9 }}>⚙️ Configurar ({sel.length})</div>
            <div className="sel-list">
              {sel.map(p => (
                <div key={p.id} className="proc-card">
                  <div className="proc-top"><span>{p.name}</span><button className="btn-rm" onClick={() => setSel(s => s.filter(x => x.id !== p.id))}>Remover</button></div>
                  <div className="proc-fields">
                    <input className="inp" placeholder="Preço (ex: 900,00)" value={p.price} onChange={e => upd(p.id, 'price', e.target.value)} />
                    <div><div className="f-lbl" style={{ marginBottom: 5 }}>Formas de pagamento</div><div className="pay-row">{PAYMENT_OPTS.map(o => <button key={o} className={`pay-chip ${p.payment.includes(o) ? 'on' : ''}`} onClick={() => togglePay(p.id, o)}>{o}</button>)}</div></div>
                    <input className="inp" placeholder="Observações (opcional)..." value={p.notes} onChange={e => upd(p.id, 'notes', e.target.value)} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <button className="btn-save" onClick={() => onSave(sel)}>✓ Salvar Procedimentos ({sel.length})</button>
      </div>
    </div>
  );
}
