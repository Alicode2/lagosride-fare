import { useState, useEffect, useRef } from "react";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ─────────────────────────────────────────────
// 🔧 PASTE YOUR SUPABASE CREDENTIALS HERE
// ─────────────────────────────────────────────
const SUPABASE_URL = "https://lvqogogqserlrqksrrpb.supabase.co";

const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2cW9nb2dxc2VybHJxa3NycnBiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0NTUxMDQsImV4cCI6MjA5MjAzMTEwNH0.qhbdqp3BbPX69-acvFUXixNh8rd1kTnaNJTp9bU-7Vs";
// ─────────────────────────────────────────────

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const TRANSPORT_TYPES = [
  { key: "danfo",  label: "Danfo",        emoji: "🚌", color: "#f5a623", desc: "Yellow bus"       },
  { key: "brt",    label: "BRT",          emoji: "🚍", color: "#2ecc71", desc: "Bus Rapid Transit" },
  { key: "keke",   label: "Keke",         emoji: "🛺", color: "#e74c3c", desc: "NAPEP tricycle"    },
  { key: "korope", label: "Korope",       emoji: "🚐", color: "#9b59b6", desc: "Green minibus"     },
  { key: "uber",   label: "Ride-hailing", emoji: "🚗", color: "#3498db", desc: "Uber / Bolt"       },
];

const SEED_ROUTES = [
  { from: "Ikeja",     to: "Lagos Island",   danfo: 500, brt: 300, keke: null, korope: 400, uber: 2800 },
  { from: "Lekki",     to: "Victoria Island",danfo: 200, brt: null,keke: 300,  korope: 250, uber: 1200 },
  { from: "Surulere",  to: "CMS",            danfo: 300, brt: 250, keke: 400,  korope: 280, uber: 1800 },
  { from: "Oshodi",    to: "Apapa",          danfo: 400, brt: 350, keke: null, korope: 380, uber: 2200 },
  { from: "Yaba",      to: "Obalende",       danfo: 250, brt: 200, keke: 350,  korope: 220, uber: 1500 },
  { from: "Ajah",      to: "Lekki Phase 1",  danfo: 300, brt: null,keke: 400,  korope: 280, uber: 1600 },
  { from: "Ikorodu",   to: "Mile 12",        danfo: 600, brt: 450, keke: null, korope: 550, uber: 3500 },
  { from: "Festac",    to: "Marina",         danfo: 450, brt: 350, keke: null, korope: 400, uber: 2500 },
  { from: "Agege",     to: "Ojota",          danfo: 350, brt: 300, keke: 450,  korope: 320, uber: 2000 },
  { from: "Badagry",   to: "Mile 2",         danfo: 700, brt: 500, keke: null, korope: 650, uber: 4000 },
  { from: "Mushin",    to: "Oshodi",         danfo: 200, brt: null,keke: 250,  korope: 180, uber: 1100 },
  { from: "Isale Eko", to: "Idumota",        danfo: 150, brt: null,keke: 200,  korope: 150, uber: 900  },
];

const ALL_AREAS = [...new Set(SEED_ROUTES.flatMap(r => [r.from, r.to]))].sort();

const formatNaira = n => n ? `₦${Number(n).toLocaleString()}` : "N/A";
const timeAgo = ts => {
  const s = Math.floor((Date.now() - new Date(ts)) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  return `${Math.floor(s/3600)}h ago`;
};

function PulsingDot({ color="#2ecc71" }) {
  return <span style={{width:8,height:8,borderRadius:"50%",background:color,display:"inline-block",animation:"pulse 1.8s ease-in-out infinite"}} />;
}
function Spinner({ color="#f5a623", size=16 }) {
  return <span style={{display:"inline-block",width:size,height:size,border:`2px solid ${color}33`,borderTopColor:color,borderRadius:"50%",animation:"spin 0.7s linear infinite"}} />;
}

function FareCard({ type, fare, votes, isLowest, onReport }) {
  const t = TRANSPORT_TYPES.find(t=>t.key===type);
  const [hover,setHover] = useState(false);
  return (
    <div
      onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
      style={{background:fare?`${t.color}10`:"#1a1a2e",border:`1.5px solid ${isLowest&&fare?t.color:"#2a2a4a"}`,borderRadius:14,padding:"14px 16px",display:"flex",flexDirection:"column",gap:6,position:"relative",opacity:fare?1:0.4,transform:hover&&fare?"translateY(-3px)":"none",boxShadow:hover&&fare?`0 8px 24px ${t.color}33`:"none",transition:"all 0.2s",cursor:fare?"default":"not-allowed"}}
    >
      {isLowest&&fare&&<span style={{position:"absolute",top:-10,right:10,background:t.color,color:"#fff",fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:20,fontFamily:"'Space Mono',monospace",letterSpacing:0.5}}>CHEAPEST</span>}
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{fontSize:20}}>{t.emoji}</span>
        <div>
          <div style={{color:"#ccc",fontSize:12,fontFamily:"'Space Mono',monospace"}}>{t.label}</div>
          <div style={{color:"#555",fontSize:10}}>{t.desc}</div>
        </div>
      </div>
      <div style={{fontSize:22,fontWeight:800,color:fare?t.color:"#333",fontFamily:"'Space Mono',monospace"}}>{formatNaira(fare)}</div>
      {fare&&(
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:4}}>
          <span style={{fontSize:10,color:"#555"}}>{votes>0?`✓ ${votes} report${votes>1?"s":""}`:"No reports yet"}</span>
          <button onClick={()=>onReport(type)} style={{background:"#1a1a30",border:`1px solid ${t.color}55`,borderRadius:6,padding:"3px 8px",color:t.color,cursor:"pointer",fontSize:10,fontFamily:"'Space Mono',monospace"}}>Report</button>
        </div>
      )}
    </div>
  );
}

function LiveTicker({ updates }) {
  const [idx,setIdx] = useState(0);
  const msgs = updates.length>0 ? updates : [
    "🟡 Monitoring fares across Lagos — be the first to report!",
    "🚐 Korope now tracked on all routes",
    "🔵 Tap 'Report' on any fare to confirm or update it",
  ];
  useEffect(()=>{const t=setInterval(()=>setIdx(i=>(i+1)%msgs.length),3500);return()=>clearInterval(t);},[msgs.length]);
  return (
    <div style={{background:"#0d0d1a",border:"1px solid #1e1e3a",borderRadius:10,padding:"10px 16px",display:"flex",alignItems:"center",gap:10}}>
      <PulsingDot color="#f5a623" />
      <span style={{color:"#bbb",fontSize:12,fontFamily:"'Space Mono',monospace",letterSpacing:0.3}}>{msgs[idx]}</span>
    </div>
  );
}

function ReportModal({ route, transportType, onClose, onSubmit }) {
  const t = TRANSPORT_TYPES.find(t=>t.key===transportType);
  const [amount,setAmount] = useState("");
  const [action,setAction] = useState("confirm");
  const [submitting,setSubmitting] = useState(false);
  const [done,setDone] = useState(false);

  async function handleSubmit() {
    if (action==="update"&&!amount) return;
    setSubmitting(true);
    await onSubmit({transportType,amount:action==="update"?Number(amount):null,action});
    setSubmitting(false);
    setDone(true);
    setTimeout(onClose,1600);
  }

  return (
    <div style={{position:"fixed",inset:0,background:"#000000cc",zIndex:100,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#111128",border:"1px solid #2a2a4a",borderRadius:"20px 20px 0 0",padding:24,width:"100%",maxWidth:520,animation:"slideUp 0.3s ease"}}>
        {done ? (
          <div style={{textAlign:"center",padding:"20px 0"}}>
            <div style={{fontSize:36}}>✅</div>
            <div style={{color:"#2ecc71",fontWeight:700,marginTop:8}}>Thanks for the report!</div>
            <div style={{color:"#666",fontSize:12,marginTop:4}}>Helping Lagos commuters save money 🙌</div>
          </div>
        ):(
          <>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <div>
                <div style={{fontWeight:700,fontSize:16}}>{t.emoji} Report {t.label} Fare</div>
                <div style={{color:"#666",fontSize:12,marginTop:2}}>{route.from} → {route.to}</div>
              </div>
              <button onClick={onClose} style={{background:"#1a1a30",border:"1px solid #2a2a4a",borderRadius:8,padding:"5px 10px",color:"#888",cursor:"pointer",fontSize:14}}>✕</button>
            </div>
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              {["confirm","update"].map(a=>(
                <button key={a} onClick={()=>setAction(a)} style={{flex:1,padding:"10px",borderRadius:10,border:`1.5px solid ${action===a?t.color:"#2a2a4a"}`,background:action===a?`${t.color}18`:"#1a1a30",color:action===a?t.color:"#666",fontWeight:action===a?700:400,cursor:"pointer",fontSize:13,fontFamily:"'Outfit',sans-serif"}}>
                  {a==="confirm"?"✓ Confirm fare":"✏️ Update fare"}
                </button>
              ))}
            </div>
            {action==="update"&&(
              <div style={{marginBottom:16}}>
                <label style={{fontSize:11,color:"#888",fontFamily:"'Space Mono',monospace",display:"block",marginBottom:6}}>NEW FARE (₦)</label>
                <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 350" style={{width:"100%",padding:"13px 16px",background:"#1a1a30",border:"1.5px solid #2a2a4a",borderRadius:10,color:"#e8e8f0",fontSize:16,fontFamily:"'Outfit',sans-serif",boxSizing:"border-box"}} />
              </div>
            )}
            <button onClick={handleSubmit} disabled={submitting||(action==="update"&&!amount)} style={{width:"100%",padding:14,borderRadius:12,background:(submitting||(action==="update"&&!amount))?"#1a1a30":`linear-gradient(135deg,${t.color},${t.color}bb)`,border:"none",color:"#fff",fontWeight:700,fontSize:15,cursor:"pointer",fontFamily:"'Outfit',sans-serif",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
              {submitting?<Spinner color="#fff" />:"Submit Report"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ReportsFeed({ reports }) {
  if (!reports.length) return null;
  return (
    <div style={{background:"#111128",border:"1px solid #1e1e3a",borderRadius:14,overflow:"hidden",marginTop:12}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid #1e1e3a",fontSize:11,color:"#888",fontFamily:"'Space Mono',monospace",letterSpacing:0.5}}>RECENT REPORTS ON THIS ROUTE</div>
      {reports.slice(0,5).map((r,i)=>{
        const t=TRANSPORT_TYPES.find(t=>t.key===r.transport_type);
        return (
          <div key={i} style={{padding:"10px 16px",borderBottom:i<Math.min(reports.length,5)-1?"1px solid #0f0f20":"none",display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:15}}>{t?.emoji}</span>
            <div style={{flex:1}}>
              <span style={{color:"#ccc",fontSize:13}}>{r.route_from} → {r.route_to}</span>
              <span style={{marginLeft:8,color:t?.color,fontFamily:"'Space Mono',monospace",fontSize:11}}>
                {r.action==="confirm"?"✓ confirmed":`updated → ${formatNaira(r.reported_fare)}`}
              </span>
            </div>
            <span style={{fontSize:10,color:"#444"}}>{timeAgo(r.created_at)}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function App() {
  const [from,setFrom] = useState("");
  const [to,setTo]     = useState("");
  const [results,setResults]       = useState(null);
  const [loading,setLoading]       = useState(false);
  const [aiTip,setAiTip]           = useState("");
  const [loadingTip,setLoadingTip] = useState(false);
  const [reportModal,setReportModal] = useState(null);
  const [recentReports,setRecentReports] = useState([]);
  const [tickerUpdates,setTickerUpdates] = useState([]);
  const [supabaseReady,setSupabaseReady] = useState(false);
  const [dbError,setDbError]             = useState(false);
  const resultsRef = useRef(null);

  const isConfigured = SUPABASE_URL !== "https://YOUR_PROJECT_ID.supabase.co";

  useEffect(()=>{
    if (!isConfigured) return;
    (async()=>{
      const {error} = await supabase.from("fare_reports").select("id").limit(1);
      if (error){setDbError(true);return;}
      setSupabaseReady(true);
      fetchRecentReports();
    })();

    const channel = supabase
      .channel("fare_reports_realtime")
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"fare_reports"},payload=>{
        const r=payload.new;
        const t=TRANSPORT_TYPES.find(t=>t.key===r.transport_type);
        setTickerUpdates(prev=>[`${t?.emoji} ${r.route_from}→${r.route_to}: ${r.action==="confirm"?"fare confirmed":`updated to ${formatNaira(r.reported_fare)}`}`,...prev.slice(0,9)]);
        fetchRecentReports();
        setResults(prev=>{
          if (!prev||prev.from!==r.route_from||prev.to!==r.route_to) return prev;
          if (r.action==="update"&&r.reported_fare) return {...prev,[r.transport_type]:r.reported_fare};
          return {...prev,[`${r.transport_type}_votes`]:(prev[`${r.transport_type}_votes`]||0)+1};
        });
      })
      .subscribe();
    return ()=>supabase.removeChannel(channel);
  },[isConfigured]);

  async function fetchRecentReports(){
    const {data}=await supabase.from("fare_reports").select("*").order("created_at",{ascending:false}).limit(10);
    if (data) setRecentReports(data);
  }

  async function fetchRouteFares(fromArea,toArea){
    const seed=SEED_ROUTES.find(r=>(r.from===fromArea&&r.to===toArea)||(r.from===toArea&&r.to===fromArea));
    if (!seed) return null;
    let fares={...seed,from:fromArea,to:toArea};
    TRANSPORT_TYPES.forEach(t=>{fares[`${t.key}_votes`]=0;});

    if (isConfigured&&supabaseReady){
      const {data}=await supabase.from("fare_reports").select("*")
        .or(`and(route_from.eq.${fromArea},route_to.eq.${toArea}),and(route_from.eq.${toArea},route_to.eq.${fromArea})`)
        .order("created_at",{ascending:false});
      if (data){
        const seen=new Set();
        data.forEach(r=>{
          if (!seen.has(r.transport_type)){seen.add(r.transport_type);if(r.action==="update"&&r.reported_fare)fares[r.transport_type]=r.reported_fare;}
          fares[`${r.transport_type}_votes`]=(fares[`${r.transport_type}_votes`]||0)+1;
        });
      }
    }
    fares.updatedAt=new Date().toLocaleTimeString("en-NG",{hour:"2-digit",minute:"2-digit"});
    return fares;
  }

  async function handleSearch(){
    if (!from||!to) return;
    setLoading(true);setAiTip("");
    const fares=await fetchRouteFares(from,to);
    setResults(fares);setLoading(false);
    setTimeout(()=>resultsRef.current?.scrollIntoView({behavior:"smooth"}),100);
  }

  async function handleReport({transportType,amount,action}){
    if (!results) return;
    const report={route_from:results.from,route_to:results.to,transport_type:transportType,reported_fare:action==="update"?amount:null,action};
    if (isConfigured&&supabaseReady){
      await supabase.from("fare_reports").insert([report]);
    } else {
      const fake={...report,created_at:new Date().toISOString()};
      setRecentReports(prev=>[fake,...prev.slice(0,9)]);
      setResults(prev=>{if(!prev)return prev;if(action==="update")return{...prev,[transportType]:amount};return{...prev,[`${transportType}_votes`]:(prev[`${transportType}_votes`]||0)+1};});
    }
  }

  async function getAiTip(route){
    setLoadingTip(true);
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:`You are a Lagos transport expert. Give a practical 2-sentence commuter tip for traveling from ${route.from} to ${route.to} in Lagos, Nigeria. Mention traffic patterns, best time to travel, or which option gives best value. Be specific.`}]})});
      const data=await res.json();
      setAiTip(data.content?.[0]?.text||"");
    }catch{setAiTip("Tip unavailable right now.");}
    setLoadingTip(false);
  }

  const activeFares=results?TRANSPORT_TYPES.filter(t=>results[t.key]):[];
  const lowestKey=activeFares.length?activeFares.reduce((a,b)=>results[a.key]<results[b.key]?a:b).key:null;
  const availableDests=from?SEED_ROUTES.filter(r=>r.from===from||r.to===from).map(r=>r.from===from?r.to:r.from):ALL_AREAS;

  return (
    <div style={{minHeight:"100vh",background:"#0a0a18",color:"#e8e8f0",fontFamily:"'Outfit',sans-serif",paddingBottom:60}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;800&family=Space+Mono:wght@400;700&display=swap');
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeSlide{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
        select{appearance:none} select:focus,input:focus{outline:none}
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#0a0a18} ::-webkit-scrollbar-thumb{background:#2a2a4a;border-radius:4px}
      `}</style>

      {/* Header */}
      <div style={{background:"linear-gradient(135deg,#0f0f2a,#12122e,#0a1628)",borderBottom:"1px solid #1e1e3a",padding:"22px 24px 18px"}}>
        <div style={{maxWidth:520,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:26}}>🚦</span>
            <div>
              <h1 style={{margin:0,fontSize:20,fontWeight:800,background:"linear-gradient(90deg,#f5a623,#f7d26e)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>LagosRide Fare</h1>
              <p style={{margin:0,fontSize:10,color:"#666",fontFamily:"'Space Mono',monospace",letterSpacing:1}}>COMMUNITY FARE TRACKER</p>
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <PulsingDot color={isConfigured&&supabaseReady?"#2ecc71":"#f5a623"} />
              <span style={{fontSize:10,color:isConfigured&&supabaseReady?"#2ecc71":"#f5a623",fontFamily:"'Space Mono',monospace"}}>
                {isConfigured&&supabaseReady?"LIVE":isConfigured?"CONNECTING…":"DEMO MODE"}
              </span>
            </div>
            {!isConfigured&&<span style={{fontSize:9,color:"#555",fontFamily:"'Space Mono',monospace"}}>See setup guide ↓</span>}
          </div>
        </div>
      </div>

      <div style={{maxWidth:520,margin:"0 auto",padding:"0 16px"}}>

        {!isConfigured&&(
          <div style={{marginTop:14,background:"#1a1200",border:"1px solid #f5a62344",borderRadius:12,padding:"12px 16px"}}>
            <div style={{fontSize:12,color:"#f5a623",fontWeight:700,marginBottom:4}}>⚙️ Demo mode — Supabase not connected</div>
            <div style={{fontSize:11,color:"#888",lineHeight:1.6}}>Reports are stored locally only. Scroll down for the Supabase setup guide to enable real-time community data.</div>
          </div>
        )}
        {dbError&&(
          <div style={{marginTop:14,background:"#1a0a0a",border:"1px solid #e74c3c44",borderRadius:12,padding:"12px 16px"}}>
            <div style={{fontSize:12,color:"#e74c3c",fontWeight:700}}>⚠️ Supabase connection failed — check your URL and Anon Key</div>
          </div>
        )}

        <div style={{marginTop:14}}><LiveTicker updates={tickerUpdates} /></div>

        {/* Search Panel */}
        <div style={{background:"#111128",border:"1px solid #1e1e3a",borderRadius:18,padding:20,marginTop:14}}>
          <div style={{fontSize:11,color:"#888",fontFamily:"'Space Mono',monospace",letterSpacing:0.5,marginBottom:14}}>SEARCH ROUTE</div>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{position:"relative"}}>
              <span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:13,zIndex:1}}>🟢</span>
              <select value={from} onChange={e=>{setFrom(e.target.value);setTo("");setResults(null);}} style={{width:"100%",padding:"13px 14px 13px 40px",background:"#1a1a30",border:"1.5px solid #2a2a4a",borderRadius:12,color:from?"#e8e8f0":"#555",fontSize:15,fontFamily:"'Outfit',sans-serif",cursor:"pointer",boxSizing:"border-box"}}>
                <option value="">From — Select area</option>
                {ALL_AREAS.map(a=><option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{flex:1,height:1,background:"#1e1e3a"}} />
              <button onClick={()=>{setFrom(to);setTo(from);setResults(null);}} style={{background:"#1a1a30",border:"1px solid #2a2a4a",borderRadius:8,padding:"5px 12px",color:"#888",cursor:"pointer",fontSize:13}}>⇅</button>
              <div style={{flex:1,height:1,background:"#1e1e3a"}} />
            </div>
            <div style={{position:"relative"}}>
              <span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:13,zIndex:1}}>🔴</span>
              <select value={to} onChange={e=>{setTo(e.target.value);setResults(null);}} style={{width:"100%",padding:"13px 14px 13px 40px",background:"#1a1a30",border:"1.5px solid #2a2a4a",borderRadius:12,color:to?"#e8e8f0":"#555",fontSize:15,fontFamily:"'Outfit',sans-serif",cursor:"pointer",boxSizing:"border-box"}}>
                <option value="">To — Select destination</option>
                {availableDests.map(a=><option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <button onClick={handleSearch} disabled={!from||!to||loading} style={{background:from&&to?"linear-gradient(135deg,#f5a623,#e8830a)":"#1a1a30",border:"none",borderRadius:12,padding:15,color:from&&to?"#fff":"#444",fontSize:15,fontWeight:700,cursor:from&&to?"pointer":"not-allowed",fontFamily:"'Outfit',sans-serif",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
              {loading?<Spinner color="#fff" size={18} />:"🔍 Check Fares"}
            </button>
          </div>
        </div>

        {/* Results */}
        {results&&(
          <div ref={resultsRef} style={{marginTop:16,animation:"fadeSlide 0.4s ease"}}>
            <div style={{background:"#111128",border:"1px solid #1e1e3a",borderRadius:18,padding:"14px 18px",marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:17,fontWeight:700}}>{results.from} → {results.to}</div>
                <div style={{fontSize:10,color:"#666",fontFamily:"'Space Mono',monospace",marginTop:2}}>
                  {isConfigured&&supabaseReady?"🔴 LIVE":"📦 SEED DATA"} · Updated {results.updatedAt}
                </div>
              </div>
              <div style={{background:"#f5a62322",border:"1px solid #f5a62344",borderRadius:8,padding:"5px 10px",fontSize:10,color:"#f5a623",fontFamily:"'Space Mono',monospace"}}>{activeFares.length} modes</div>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {TRANSPORT_TYPES.map(t=>(
                <FareCard key={t.key} type={t.key} fare={results[t.key]} votes={results[`${t.key}_votes`]||0} isLowest={t.key===lowestKey} onReport={type=>setReportModal({transportType:type})} />
              ))}
            </div>

            {/* AI Tip */}
            <div style={{background:"#111128",border:"1px solid #1e1e3a",borderRadius:14,padding:16,marginTop:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <span style={{fontSize:11,color:"#888",fontFamily:"'Space Mono',monospace"}}>🤖 AI COMMUTER TIP</span>
                {!aiTip&&!loadingTip&&<button onClick={()=>getAiTip(results)} style={{background:"#1a1a30",border:"1px solid #2a2a4a",borderRadius:8,padding:"4px 10px",color:"#f5a623",cursor:"pointer",fontSize:11,fontFamily:"'Space Mono',monospace"}}>Get tip →</button>}
              </div>
              {loadingTip&&<div style={{display:"flex",gap:8,alignItems:"center",color:"#555",fontSize:13}}><Spinner size={14}/> Thinking...</div>}
              {aiTip&&<p style={{margin:0,fontSize:14,color:"#ccc",lineHeight:1.6}}>{aiTip}</p>}
              {!aiTip&&!loadingTip&&<p style={{margin:0,fontSize:13,color:"#444"}}>Tap "Get tip" for smart advice on this route.</p>}
            </div>

            <ReportsFeed reports={recentReports.filter(r=>r.route_from===results.from||r.route_to===results.to)} />
          </div>
        )}

        {results===null&&from&&to&&!loading&&(
          <div style={{marginTop:16,textAlign:"center",padding:28,background:"#111128",border:"1px solid #1e1e3a",borderRadius:18}}>
            <div style={{fontSize:32}}>🗺️</div>
            <div style={{color:"#888",marginTop:8}}>No route data found</div>
            <div style={{color:"#555",fontSize:12,marginTop:4}}>Try a different origin or destination</div>
          </div>
        )}

        {/* All Routes */}
        <div style={{marginTop:24,background:"#111128",border:"1px solid #1e1e3a",borderRadius:18,overflow:"hidden"}}>
          <div style={{padding:"12px 18px",borderBottom:"1px solid #1e1e3a",fontSize:11,color:"#888",fontFamily:"'Space Mono',monospace"}}>ALL ROUTES · TAP TO SEARCH</div>
          <div style={{maxHeight:300,overflowY:"auto"}}>
            {SEED_ROUTES.map((r,i)=>(
              <div key={i} onClick={()=>{setFrom(r.from);setTo(r.to);}} style={{padding:"11px 18px",borderBottom:"1px solid #0f0f20",display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer"}}
                onMouseEnter={e=>e.currentTarget.style.background="#1a1a2e"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <div>
                  <div style={{fontSize:13,fontWeight:600}}>{r.from} → {r.to}</div>
                  <div style={{fontSize:10,color:"#555",marginTop:2}}>
                    {[r.danfo&&`🚌₦${r.danfo}`,r.brt&&`🚍₦${r.brt}`,r.keke&&`🛺₦${r.keke}`,r.korope&&`🚐₦${r.korope}`,r.uber&&`🚗₦${r.uber}`].filter(Boolean).join("  ")}
                  </div>
                </div>
                <span style={{color:"#2a2a4a"}}>›</span>
              </div>
            ))}
          </div>
        </div>

        {/* Supabase Setup Guide */}
        <div style={{marginTop:28,background:"#0d1117",border:"1px solid #1e2a3a",borderRadius:18,overflow:"hidden"}}>
          <div style={{padding:"14px 18px",borderBottom:"1px solid #1e2a3a",display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:16}}>⚡</span>
            <span style={{fontSize:13,fontWeight:700,color:"#3498db"}}>Supabase Setup Guide</span>
            <span style={{fontSize:10,color:"#555",marginLeft:"auto",fontFamily:"'Space Mono',monospace"}}>~5 min</span>
          </div>
          <div style={{padding:"16px 18px",display:"flex",flexDirection:"column",gap:16}}>
            {[
              {step:"1",color:"#f5a623",title:"Create a free Supabase project",body:"Go to supabase.com → New Project → pick a name and password."},
              {step:"2",color:"#2ecc71",title:"Run this SQL in the SQL Editor",sql:`create table fare_reports (\n  id uuid default gen_random_uuid() primary key,\n  route_from text not null,\n  route_to text not null,\n  transport_type text not null,\n  reported_fare integer,\n  action text not null,\n  created_at timestamptz default now()\n);\n\nalter table fare_reports enable row level security;\n\ncreate policy "Anyone can insert"\n  on fare_reports for insert to anon\n  with check (true);\n\ncreate policy "Anyone can read"\n  on fare_reports for select to anon\n  using (true);`},
              {step:"3",color:"#9b59b6",title:"Enable Realtime on the table",body:"Supabase Dashboard → Table Editor → fare_reports → toggle Realtime ON."},
              {step:"4",color:"#3498db",title:"Add your credentials to the app",body:"Project Settings → API → copy Project URL and anon/public key → paste into SUPABASE_URL and SUPABASE_ANON_KEY at the top of this file."},
            ].map(s=>(
              <div key={s.step} style={{display:"flex",gap:12}}>
                <div style={{width:26,height:26,borderRadius:"50%",background:`${s.color}22`,border:`1px solid ${s.color}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:s.color,fontWeight:700,flexShrink:0,marginTop:1}}>{s.step}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:600,color:"#ccc",marginBottom:s.body||s.sql?4:0}}>{s.title}</div>
                  {s.body&&<div style={{fontSize:12,color:"#666",lineHeight:1.6}}>{s.body}</div>}
                  {s.sql&&<pre style={{margin:0,background:"#0a0a18",border:"1px solid #1e1e3a",borderRadius:8,padding:"10px 12px",fontSize:10,color:"#7fba00",overflowX:"auto",lineHeight:1.7,fontFamily:"'Space Mono',monospace"}}>{s.sql}</pre>}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{textAlign:"center",marginTop:20,color:"#333",fontSize:10,fontFamily:"'Space Mono',monospace"}}>
          Community-reported fares · Always confirm with your driver
        </div>
      </div>

      {reportModal&&results&&(
        <ReportModal route={results} transportType={reportModal.transportType} onClose={()=>setReportModal(null)} onSubmit={async data=>{await handleReport(data);}} />
      )}
    </div>
  );
}
