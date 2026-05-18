import { useState, useMemo } from "react";

// ── Data ────────────────────────────────────────────────────
const DISTRICTS_RAW = [
  { name:"南港區", city:"台北市", lat:25.055, lng:121.607, pop:120000, rent:55000, competition:2, lines:2, growth:82 },
  { name:"內湖區", city:"台北市", lat:25.079, lng:121.593, pop:284000, rent:65000, competition:4, lines:1, growth:78 },
  { name:"信義區", city:"台北市", lat:25.033, lng:121.565, pop:228000, rent:110000, competition:5, lines:2, growth:75 },
  { name:"大安區", city:"台北市", lat:25.026, lng:121.543, pop:307000, rent:120000, competition:8, lines:2, growth:72 },
  { name:"中山區", city:"台北市", lat:25.064, lng:121.524, pop:218000, rent:100000, competition:6, lines:2, growth:70 },
  { name:"松山區", city:"台北市", lat:25.050, lng:121.578, pop:210000, rent:95000,  competition:4, lines:2, growth:65 },
  { name:"中正區", city:"台北市", lat:25.032, lng:121.520, pop:156000, rent:85000,  competition:3, lines:2, growth:68 },
  { name:"士林區", city:"台北市", lat:25.094, lng:121.524, pop:289000, rent:60000,  competition:3, lines:1, growth:60 },
  { name:"三重區", city:"新北市", lat:25.064, lng:121.487, pop:384000, rent:38000,  competition:5, lines:1, growth:55 },
  { name:"新莊區", city:"新北市", lat:25.036, lng:121.450, pop:426000, rent:40000,  competition:6, lines:1, growth:63 },
  { name:"中和區", city:"新北市", lat:24.997, lng:121.502, pop:404000, rent:42000,  competition:7, lines:1, growth:57 },
  { name:"板橋區", city:"新北市", lat:25.013, lng:121.460, pop:551000, rent:50000,  competition:9, lines:2, growth:58 },
];

const CLINIC_TYPES = [
  { id:"general",   label:"一般牙科", icon:"🦷" },
  { id:"ortho",     label:"矯正專科", icon:"😁" },
  { id:"implant",   label:"植牙專科", icon:"🔬" },
  { id:"pedo",      label:"兒童牙科", icon:"👶" },
  { id:"aesthetic", label:"美容牙科", icon:"✨" },
];

function calcScore(d) {
  const pop  = Math.min(d.pop / 550000 * 100, 100);
  const rent = Math.max(100 - d.rent / 1200, 0);
  const comp = Math.max(100 - d.competition * 10, 0);
  const traf = Math.min(d.lines * 30, 100);
  const grow = d.growth;
  return {
    total: Math.round(pop*0.25 + rent*0.20 + comp*0.25 + traf*0.15 + grow*0.15),
    breakdown: {
      人口: Math.round(pop),
      租金: Math.round(rent),
      競爭: Math.round(comp),
      交通: Math.round(traf),
      成長: Math.round(grow),
    },
  };
}

const DISTRICTS = DISTRICTS_RAW.map(d => ({ ...d, score: calcScore(d) }));

// ── Local report generator ───────────────────────────────────
function makeReport(d, clinicType, budget) {
  const s = d.score;
  const level = s.total >= 70 ? "強烈推薦" : s.total >= 55 ? "推薦" : s.total >= 40 ? "謹慎評估" : "不建議";
  const rentRatio = Math.round(d.rent / budget * 100);
  const feePerVisit = clinicType === "implant" ? 8000 : clinicType === "ortho" ? 3000 : 1200;
  const bep = Math.round((d.rent * 2.5) / feePerVisit);
  const payback = Math.round(budget / (d.pop * 0.002 * feePerVisit * 0.15));

  const pros = [];
  if (d.competition <= 3) pros.push(`競爭密度低（僅 ${d.competition} 家），市場空間充足，易建立口碑`);
  if (d.pop >= 280000)    pros.push(`人口基數大（${(d.pop/10000).toFixed(0)} 萬人），潛在患者池廣`);
  if (d.rent <= 55000)    pros.push(`月租低廉（NT$${(d.rent/1000).toFixed(0)}K），大幅降低固定成本壓力`);
  if (d.lines >= 2)       pros.push(`多線捷運（${d.lines} 條），患者到達便利，商圈輻射半徑大`);
  if (d.growth >= 75)     pros.push(`成長潛力指數 ${d.growth}，區域持續發展，未來需求看漲`);
  if (d.city === "新北市") pros.push("新北市租金較台北市低 30-50%，同等人口吸引力，開業 CP 值高");
  if (pros.length === 0)  pros.push("區域穩定成熟，適合特定診所類型深耕長期客群");

  const risks = [];
  if (d.competition >= 7) risks.push(`競爭激烈（${d.competition} 家），差異化定位是存活關鍵，避免價格戰`);
  if (d.rent >= 95000)    risks.push(`月租偏高（NT$${(d.rent/1000).toFixed(0)}K / 預算 ${rentRatio}%），需嚴控其他成本`);
  if (d.pop < 160000)     risks.push("人口基數偏小，需要更廣服務半徑或強化轉介網絡補足患者來源");
  if (risks.length === 0) risks.push("整體風險低，仍建議開業前進行 2-3 個月商圈田野調查確認");

  const strategies = {
    implant:   ["以「高品質、透明收費」和「日式服務體驗」區隔低價競爭者", "鎖定 45-65 歲族群，設計全口植牙套餐方案", "與家庭醫師、牙周病專科建立雙向轉介合作機制"],
    ortho:     ["以「隱形矯正」為主打，吸引 20-35 歲都市上班族與大學生", "提供 12/24 期零利率分期，降低一次性付款門檻", "Instagram / YouTube 短影音展示矯正案例，強化社群口碑"],
    pedo:      ["打造「無恐懼就診」品牌，診所設計以親子友善為核心", "與周邊托兒所、小學合作定期口腔衛教，建立家長信任", "家庭綁定方案（爸媽＋孩子一起看），提升全家黏著度"],
    aesthetic: ["以「微笑設計」和「數位齒雕」建立高端美容牙科定位", "與醫美診所、皮膚科交叉行銷，觸及愛美族群", "Instagram Before/After 案例展示，建立視覺化品牌信任感"],
    general:   ["以「全家口腔健康管家」為核心定位，提供完整服務", "設計會員制度（年費方案），目標回診率提升至 60%", "強化線上預約系統與 LINE 官帳號，減少患者等候摩擦"],
  };

  return `## 🏥 執行摘要

${d.city}${d.name}綜合評分 **${s.total}/100**，評估等級：**${level}**。該區${d.pop >= 250000 ? "人口稠密" : "人口適中"}，競爭診所 ${d.competition} 家，月租約 NT$${(d.rent/1000).toFixed(0)}K。以 ${feePerVisit >= 3000 ? "高單價服務" : "一般診療"} 為核心，財務可行性${rentRatio <= 15 ? "佳" : rentRatio <= 25 ? "中等" : "需謹慎"}。

## 📊 地區優勢分析

${pros.map(p => `- ${p}`).join("\n")}

## ⚠️ 潛在風險

${risks.map(r => `- ${r}`).join("\n")}

## 💰 財務可行性評估

- **月租佔預算比**：${rentRatio}%（建議 ≤ 20%，${rentRatio <= 20 ? "✅ 符合" : "⚠️ 略高"}）
- **每月損益平衡人次**：約 ${bep} 診次
- **預估回本時間**：${payback} 個月（樂觀情境）
- **建議準備資金**：NT$${(budget * 1.3 / 10000).toFixed(0)} 萬（含 3 個月緩衝期）

## 🎯 ${CLINIC_TYPES.find(c=>c.id===clinicType)?.label} 開業策略

${(strategies[clinicType] || strategies.general).map(s => `- ${s}`).join("\n")}
- 開業 6 個月內密集投放 Google Maps 廣告，精準觸及 3 公里內居民

## ✅ 最終建議

**${level}** — ${s.total >= 70
  ? `${d.name}具備優質開業條件，建議積極尋找物件、把握進場時機。`
  : s.total >= 55
  ? `${d.name}條件不錯，搭配精準差異化策略，預計 ${payback} 個月內可損益平衡。`
  : `${d.name}條件有一定挑戰，建議先深入競品調查，確認利基市場後再決定。`}`;
}

// ── SVG Map ─────────────────────────────────────────────────
function SvgMap({ districts, selected, onSelect }) {
  const [hovered, setHovered] = useState(null);
  const PAD = 36, W = 500, H = 310;
  const lats = districts.map(d => d.lat);
  const lngs = districts.map(d => d.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const tx = lng => PAD + ((lng - minLng) / (maxLng - minLng)) * (W - PAD * 2);
  const ty = lat => H - PAD - ((lat - minLat) / (maxLat - minLat)) * (H - PAD * 2);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%"
      style={{ display:"block", background:"#0d1117", borderRadius:12, userSelect:"none", cursor:"default" }}>

      {/* grid */}
      {[1,2,3,4].map(i => (
        <g key={i}>
          <line x1={PAD} y1={PAD+(H-PAD*2)*i/5} x2={W-PAD} y2={PAD+(H-PAD*2)*i/5} stroke="#1a2030" strokeWidth="1"/>
          <line x1={PAD+(W-PAD*2)*i/5} y1={PAD} x2={PAD+(W-PAD*2)*i/5} y2={H-PAD} stroke="#1a2030" strokeWidth="1"/>
        </g>
      ))}

      {/* compass labels */}
      <text x={PAD+2} y={PAD+12} fontSize="8" fill="#2a3a4a" fontFamily="monospace">北</text>
      <text x={W-PAD-8} y={H-PAD-4} fontSize="8" fill="#2a3a4a" fontFamily="monospace">南</text>
      <text x={PAD+2} y={H-PAD-4} fontSize="8" fill="#2a3a4a" fontFamily="monospace">西</text>
      <text x={W-PAD-8} y={PAD+12} fontSize="8" fill="#2a3a4a" fontFamily="monospace">東</text>

      {districts.map(d => {
        const cx = tx(d.lng), cy = ty(d.lat);
        const isSel = selected?.name === d.name;
        const isHov = hovered === d.name;
        const sc = d.score.total;
        const color = sc >= 70 ? "#22c55e" : sc >= 55 ? "#f59e0b" : "#ef4444";
        const r = 9 + (sc / 100) * 11;

        return (
          <g key={d.name}
            onClick={() => onSelect(d)}
            onMouseEnter={() => setHovered(d.name)}
            onMouseLeave={() => setHovered(null)}
            style={{ cursor:"pointer" }}>
            {/* outer glow */}
            <circle cx={cx} cy={cy} r={r+8} fill={color} opacity={isHov || isSel ? 0.12 : 0.05}/>
            {/* main */}
            <circle cx={cx} cy={cy} r={r}
              fill={isSel ? color : isHov ? color+"aa" : color+"55"}
              stroke={color}
              strokeWidth={isSel ? 2.5 : isHov ? 1.5 : 1}/>
            {/* selected pulse ring */}
            {isSel && <circle cx={cx} cy={cy} r={r+5} fill="none" stroke={color} strokeWidth="1" opacity="0.4"/>}
            {/* score text */}
            <text x={cx} y={cy+1} textAnchor="middle" dominantBaseline="middle"
              fontSize="9" fontWeight="700" fill="#fff" style={{ pointerEvents:"none" }}>{sc}</text>
            {/* name */}
            <text x={cx} y={cy+r+11} textAnchor="middle"
              fontSize="8" fill={isSel ? "#fff" : isHov ? "#c8d8e8" : "#6a7a8a"}
              style={{ pointerEvents:"none" }}>{d.name}</text>
          </g>
        );
      })}

      {/* legend */}
      {[["#22c55e","≥70 優先"],["#f59e0b","55-69 可考慮"],["#ef4444","<55 謹慎"]].map(([c,l], i) => (
        <g key={l} transform={`translate(${W-82},${H-50+i*15})`}>
          <circle cx={5} cy={5} r={5} fill={c} opacity="0.8"/>
          <text x={14} y={9} fontSize="8" fill="#6a7a8a">{l}</text>
        </g>
      ))}
    </svg>
  );
}

// ── Radar Chart ──────────────────────────────────────────────
function Radar({ data }) {
  const keys = Object.keys(data);
  const n = keys.length;
  const CX = 90, CY = 90, R = 62;
  const angle = i => (i / n) * 2 * Math.PI - Math.PI / 2;
  const pt = (i, r) => [CX + r * Math.cos(angle(i)), CY + r * Math.sin(angle(i))];

  return (
    <svg width="180" height="180" viewBox="0 0 180 180">
      {[0.25, 0.5, 0.75, 1].map(t => (
        <polygon key={t}
          points={keys.map((_,i) => pt(i, R*t).join(",")).join(" ")}
          fill="none" stroke="#1e2d3d" strokeWidth="1"/>
      ))}
      {keys.map((_,i) => {
        const [x2,y2] = pt(i, R);
        return <line key={i} x1={CX} y1={CY} x2={x2} y2={y2} stroke="#1e2d3d" strokeWidth="1"/>;
      })}
      <polygon
        points={keys.map((k,i) => pt(i, (data[k]/100)*R).join(",")).join(" ")}
        fill="rgba(34,197,94,0.15)" stroke="#22c55e" strokeWidth="2"/>
      {keys.map((k,i) => {
        const [x,y] = pt(i, (data[k]/100)*R);
        return <circle key={k} cx={x} cy={y} r="3.5" fill="#22c55e"/>;
      })}
      {keys.map((k,i) => {
        const [lx,ly] = pt(i, R+20);
        return (
          <g key={k}>
            <text x={lx} y={ly-4} textAnchor="middle" fontSize="8" fill="#8b949e">{k}</text>
            <text x={lx} y={ly+7} textAnchor="middle" fontSize="9" fontWeight="700" fill="#58e0c0">{data[k]}</text>
          </g>
        );
      })}
    </svg>
  );
}

// ── Markdown renderer ────────────────────────────────────────
function Md({ text }) {
  return (
    <div>
      {text.split("\n").map((line, i) => {
        if (line.startsWith("## "))
          return <h3 key={i} style={{ color:"#58e0c0", fontSize:14, fontWeight:700, margin:"20px 0 8px", paddingBottom:6, borderBottom:"1px solid #1e2d3d" }}>
            {line.slice(3)}
          </h3>;
        if (line.startsWith("- "))
          return <div key={i} style={{ display:"flex", gap:8, margin:"5px 0", fontSize:13, color:"#c0c8d8", lineHeight:1.7 }}>
            <span style={{ color:"#58e0c0", flexShrink:0, marginTop:1 }}>→</span>
            <span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.+?)\*\*/g,'<strong style="color:#e8e8f0">$1</strong>') }}/>
          </div>;
        if (line.trim() === "") return <div key={i} style={{ height:5 }}/>;
        return <p key={i} style={{ fontSize:13, color:"#a0b0c0", lineHeight:1.8, margin:"3px 0" }}
          dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.+?)\*\*/g,'<strong style="color:#e8e8f0">$1</strong>') }}/>;
      })}
    </div>
  );
}

// ── App ──────────────────────────────────────────────────────
export default function DSOLocation() {
  const [selected, setSelected]     = useState(null);
  const [clinicType, setClinicType] = useState("general");
  const [budget, setBudget]         = useState(600000);
  const [tab, setTab]               = useState("map");
  const [report, setReport]         = useState("");
  const [generating, setGenerating] = useState(false);
  const [comparing, setComparing]   = useState([]);

  const ranked = useMemo(() => [...DISTRICTS].sort((a,b) => b.score.total - a.score.total), []);
  const ct = CLINIC_TYPES.find(c => c.id === clinicType);

  function handleGenerate(d) {
    const target = d || selected;
    if (!target) return;
    setSelected(target);
    setGenerating(true);
    setReport("");
    setTab("report");
    setTimeout(() => {
      setReport(makeReport(target, clinicType, budget));
      setGenerating(false);
    }, 900);
  }

  function toggleCompare(d) {
    setComparing(prev =>
      prev.find(x => x.name === d.name)
        ? prev.filter(x => x.name !== d.name)
        : prev.length < 3 ? [...prev, d] : prev
    );
  }

  const card = { background:"#161b22", border:"1px solid #21262d", borderRadius:12, padding:18 };

  return (
    <div style={{ minHeight:"100vh", background:"#0d1117", color:"#e8e8f0", fontFamily:"system-ui,sans-serif" }}>

      {/* HEADER */}
      <div style={{ background:"#161b22", borderBottom:"1px solid #21262d", padding:"13px 24px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ background:"linear-gradient(135deg,#58e0c0,#3a9e8a)", padding:"3px 10px", borderRadius:20, fontSize:9, fontWeight:800, color:"#000", letterSpacing:"0.1em" }}>
            LESSON 5 · 完整產品
          </div>
          <span style={{ fontWeight:700, fontSize:16 }}>DSO 診所選點評估工具</span>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          {[["map","🗺️ 地圖"],["rank","🏆 排名"],["report","📄 報告"]].map(([t,l]) => (
            <button key={t} onClick={() => setTab(t)} style={{
              background: tab===t ? "rgba(88,224,192,0.12)" : "transparent",
              border:`1px solid ${tab===t ? "rgba(88,224,192,0.35)" : "#21262d"}`,
              borderRadius:7, color: tab===t ? "#58e0c0" : "#8b949e",
              padding:"6px 14px", fontSize:12, cursor:"pointer", fontWeight:600,
            }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth:1060, margin:"0 auto", padding:"18px 18px" }}>

        {/* SETTINGS */}
        <div style={{ ...card, marginBottom:14, display:"grid", gridTemplateColumns:"auto 1fr auto", gap:14, alignItems:"center" }}>
          <div>
            <div style={{ fontSize:10, color:"#8b949e", fontFamily:"monospace", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:7 }}>診所類型</div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {CLINIC_TYPES.map(c => (
                <button key={c.id} onClick={() => setClinicType(c.id)} style={{
                  background: clinicType===c.id ? "rgba(88,224,192,0.12)" : "#0d1117",
                  border:`1px solid ${clinicType===c.id ? "rgba(88,224,192,0.4)" : "#21262d"}`,
                  borderRadius:20, color: clinicType===c.id ? "#58e0c0" : "#8b949e",
                  padding:"4px 11px", fontSize:11, cursor:"pointer", fontWeight:600,
                }}>{c.icon} {c.label}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize:10, color:"#8b949e", fontFamily:"monospace", letterSpacing:"0.1em", textTransform:"uppercase", marginBottom:7 }}>
              開業預算：NT${budget.toLocaleString()}
            </div>
            <input type="range" min={200000} max={2000000} step={50000} value={budget}
              onChange={e => setBudget(+e.target.value)}
              style={{ width:"100%", accentColor:"#58e0c0", cursor:"pointer" }}/>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:9, color:"#3a4a5a", marginTop:2 }}>
              <span>20萬</span><span>200萬</span>
            </div>
          </div>
          <button onClick={() => handleGenerate()} disabled={!selected}
            style={{
              background: selected ? "linear-gradient(135deg,#58e0c0,#3a9e8a)" : "#1a2030",
              border:"none", borderRadius:8, color: selected ? "#000" : "#3a4a5a",
              padding:"11px 18px", fontSize:12, fontWeight:800,
              cursor: selected ? "pointer" : "not-allowed", whiteSpace:"nowrap",
            }}>
            {selected ? `🤖 生成報告` : "📍 先選地區"}
          </button>
        </div>

        {/* MAP TAB */}
        {tab === "map" && (
          <div style={{ display:"grid", gridTemplateColumns:"1fr 310px", gap:12 }}>
            <div>
              <div style={{ fontSize:10, color:"#58e0c0", fontFamily:"monospace", letterSpacing:"0.1em", marginBottom:8 }}>
                // 點選圓圈 → 查看評分 → 生成 AI 報告
              </div>
              <SvgMap districts={DISTRICTS} selected={selected} onSelect={setSelected}/>
              {comparing.length > 0 && (
                <div style={{ marginTop:10, display:"flex", gap:6, flexWrap:"wrap", alignItems:"center" }}>
                  <span style={{ fontSize:10, color:"#8b949e" }}>比較中：</span>
                  {comparing.map(d => (
                    <span key={d.name} onClick={() => toggleCompare(d)}
                      style={{ background:"rgba(88,224,192,0.08)", border:"1px solid rgba(88,224,192,0.2)", borderRadius:20, padding:"3px 10px", fontSize:11, color:"#58e0c0", cursor:"pointer" }}>
                      {d.name} {d.score.total} ✕
                    </span>
                  ))}
                </div>
              )}
            </div>

            {selected ? (
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                <div style={card}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                    <div>
                      <div style={{ fontSize:10, color:"#8b949e" }}>{selected.city}</div>
                      <div style={{ fontSize:18, fontWeight:800, marginTop:1 }}>{selected.name}</div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontSize:28, fontWeight:900, lineHeight:1,
                        color: selected.score.total>=70?"#22c55e":selected.score.total>=55?"#f59e0b":"#ef4444" }}>
                        {selected.score.total}
                      </div>
                      <div style={{ fontSize:9, color:"#8b949e" }}>/100</div>
                    </div>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:7, marginBottom:10 }}>
                    {[
                      ["👥","人口",`${(selected.pop/10000).toFixed(0)}萬人`],
                      ["💰","月租",`NT$${(selected.rent/1000).toFixed(0)}K`],
                      ["🏥","競爭",`${selected.competition}家`],
                      ["🚇","捷運",`${selected.lines}條線`],
                    ].map(([ic,k,v]) => (
                      <div key={k} style={{ background:"#0d1117", borderRadius:7, padding:"8px 10px" }}>
                        <div style={{ fontSize:9, color:"#8b949e" }}>{ic} {k}</div>
                        <div style={{ fontSize:12, fontWeight:700, marginTop:2 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display:"flex", justifyContent:"center" }}>
                    <Radar data={selected.score.breakdown}/>
                  </div>
                </div>
                <div style={{ display:"flex", gap:7 }}>
                  <button onClick={() => toggleCompare(selected)} style={{
                    flex:1, background: comparing.find(x=>x.name===selected.name)?"rgba(88,224,192,0.1)":"#0d1117",
                    border:`1px solid ${comparing.find(x=>x.name===selected.name)?"rgba(88,224,192,0.35)":"#21262d"}`,
                    borderRadius:7, color: comparing.find(x=>x.name===selected.name)?"#58e0c0":"#8b949e",
                    padding:"8px 6px", fontSize:11, cursor:"pointer", fontWeight:600,
                  }}>{comparing.find(x=>x.name===selected.name)?"✓ 比較中":"+ 加入比較"}</button>
                  <button onClick={() => handleGenerate()} style={{
                    flex:2, background:"linear-gradient(135deg,#58e0c0,#3a9e8a)",
                    border:"none", borderRadius:7, color:"#000",
                    padding:"8px", fontSize:11, cursor:"pointer", fontWeight:800,
                  }}>🤖 生成 AI 報告</button>
                </div>
              </div>
            ) : (
              <div style={{ ...card, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:300, gap:10 }}>
                <div style={{ fontSize:34 }}>📍</div>
                <div style={{ fontWeight:600, color:"#8b949e" }}>點選地圖上的圓圈</div>
                <div style={{ fontSize:11, color:"#4a5568", textAlign:"center", lineHeight:1.8 }}>
                  查看地區詳細評分<br/>雷達圖分析<br/>生成 AI 開業報告
                </div>
              </div>
            )}
          </div>
        )}

        {/* RANK TAB */}
        {tab === "rank" && (
          <div style={card}>
            <div style={{ fontSize:10, color:"#58e0c0", fontFamily:"monospace", letterSpacing:"0.1em", marginBottom:14 }}>
              // 綜合評分排名 · 點列可選取地區，點「AI 報告」生成分析
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
              {ranked.map((d, i) => {
                const color = d.score.total>=70?"#22c55e":d.score.total>=55?"#f59e0b":"#ef4444";
                const isSel = selected?.name === d.name;
                return (
                  <div key={d.name}
                    onClick={() => { setSelected(d); setTab("map"); }}
                    style={{
                      background: isSel ? "rgba(88,224,192,0.06)" : "#0d1117",
                      border:`1px solid ${isSel ? "rgba(88,224,192,0.2)" : "#1e2530"}`,
                      borderRadius:9, padding:"10px 14px", cursor:"pointer",
                      display:"grid", gridTemplateColumns:"28px 1fr 52px 100px 76px",
                      gap:10, alignItems:"center",
                    }}>
                    <div style={{ fontSize:13, textAlign:"center", color:i<3?["#ffd700","#c0c0c0","#cd7f32"][i]:"#3a4a5a", fontWeight:800 }}>
                      {i<3?["🥇","🥈","🥉"][i]:`#${i+1}`}
                    </div>
                    <div>
                      <div style={{ fontSize:13, fontWeight:700 }}>{d.city} {d.name}</div>
                      <div style={{ fontSize:10, color:"#6a7a8a", marginTop:2 }}>
                        競爭 {d.competition}家 · 月租 NT${(d.rent/1000).toFixed(0)}K · 人口 {(d.pop/10000).toFixed(0)}萬
                      </div>
                    </div>
                    <div style={{ textAlign:"center" }}>
                      <div style={{ fontSize:20, fontWeight:900, color, lineHeight:1 }}>{d.score.total}</div>
                      <div style={{ fontSize:8, color:"#4a5568" }}>總分</div>
                    </div>
                    <div>
                      <div style={{ height:3, background:"#1e2530", borderRadius:2, overflow:"hidden", marginBottom:5 }}>
                        <div style={{ height:"100%", width:`${d.score.total}%`, background:color }}/>
                      </div>
                      <div style={{ display:"flex", gap:2 }}>
                        {Object.entries(d.score.breakdown).map(([k,v]) => (
                          <div key={k} style={{ textAlign:"center", flex:1 }}>
                            <div style={{ fontSize:8, color:v>=70?"#22c55e":v>=50?"#f59e0b":"#ef4444", fontWeight:700 }}>{v}</div>
                            <div style={{ fontSize:7, color:"#3a4a5a" }}>{k}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); handleGenerate(d); }}
                      style={{ background:"rgba(88,224,192,0.08)", border:"1px solid rgba(88,224,192,0.15)", borderRadius:6, color:"#58e0c0", padding:"5px 8px", fontSize:10, cursor:"pointer", fontWeight:700 }}>
                      AI 報告
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* REPORT TAB */}
        {tab === "report" && (
          <div style={card}>
            {generating ? (
              <div style={{ textAlign:"center", padding:"50px 20px" }}>
                <div style={{ fontSize:34, marginBottom:14, display:"inline-block", animation:"spin 1.5s linear infinite" }}>⚙️</div>
                <div style={{ fontSize:14, fontWeight:600, color:"#58e0c0", marginBottom:8 }}>
                  正在分析 {selected?.name} 選點條件…
                </div>
                <div style={{ fontSize:11, color:"#4a5568", lineHeight:2 }}>
                  整合人口、競爭、租金、交通資料<br/>
                  評估 {ct?.label} 市場機會<br/>
                  生成個人化開業策略建議
                </div>
              </div>
            ) : report ? (
              <div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16, paddingBottom:14, borderBottom:"1px solid #21262d" }}>
                  <div>
                    <div style={{ fontSize:10, color:"#58e0c0", fontFamily:"monospace", marginBottom:4 }}>// 選點評估報告 · 本地生成版</div>
                    <div style={{ fontSize:15, fontWeight:700 }}>{selected?.city} {selected?.name} · {ct?.icon} {ct?.label}</div>
                    <div style={{ fontSize:10, color:"#8b949e", marginTop:3 }}>
                      預算 NT${budget.toLocaleString()} · 評分 {selected?.score.total}/100
                    </div>
                  </div>
                  <button onClick={() => { setReport(""); }}
                    style={{ background:"#0d1117", border:"1px solid #21262d", borderRadius:7, color:"#8b949e", padding:"6px 12px", fontSize:11, cursor:"pointer" }}>
                    ✕ 清除
                  </button>
                </div>
                <Md text={report}/>
                <div style={{ marginTop:18, padding:"9px 14px", background:"#0d1117", borderRadius:8, display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ fontSize:10, color:"#58e0c0", fontFamily:"monospace" }}>✦ DSO_Location · Lesson 5</span>
                  <span style={{ marginLeft:"auto", fontSize:10, color:"#3a4a5a" }}>L2 前端 + L3 資料邏輯 + L4 AI = L5 完整產品</span>
                </div>
              </div>
            ) : (
              <div style={{ textAlign:"center", padding:"50px 20px", color:"#8b949e" }}>
                <div style={{ fontSize:34, marginBottom:12 }}>📄</div>
                <div style={{ fontWeight:600, marginBottom:6 }}>尚未生成報告</div>
                <div style={{ fontSize:12, color:"#4a5568" }}>在地圖或排名頁選擇地區，再點「生成 AI 報告」</div>
              </div>
            )}
          </div>
        )}

        {/* FOOTER */}
        <div style={{ marginTop:14, display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
          {[
            ["🗺️","純 SVG 地圖","自製地圖，零外部依賴，完全離線運作"],
            ["📊","五維評分","人口×租金×競爭×交通×成長潛力"],
            ["🤖","AI 報告","結合診所類型與預算的個人化分析"],
            ["🔗","完整整合","L2 UI + L3 資料邏輯 + L4 AI = L5 產品"],
          ].map(([ic,t,d]) => (
            <div key={t} style={{ background:"#161b22", border:"1px solid #21262d", borderRadius:9, padding:"12px 13px" }}>
              <div style={{ fontSize:16, marginBottom:5 }}>{ic}</div>
              <div style={{ fontSize:11, fontWeight:700, color:"#8b949e", marginBottom:3 }}>{t}</div>
              <div style={{ fontSize:10, color:"#3a4a5a", lineHeight:1.6 }}>{d}</div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}
