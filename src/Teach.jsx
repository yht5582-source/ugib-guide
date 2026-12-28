import React, { useState } from 'react';
import { calculateGBS, childPugh, tipsAdvice, transfusionAdvice, forrestGuidance } from './clinical.js';
import { Intro, Notice, Citations } from './components.jsx';
import { sendDemo, isDirty } from './demo.js';
import { cases, quiz, mindmap } from './teach-content.js';
import './teach.css';

const toolInfo = {
  gbs: ['帶入 GBS', 'gbs'],
  tx: ['帶入輸血', 'transfusion'],
  forrest: ['帶入 Forrest', 'nonvariceal'],
  tips: ['帶入 TIPS 檢核', 'variceal'],
};

const tipsLabel = { fundal: '胃底靜脈曲張：專屬 definitive 治療評估', eligible: '符合高風險條件，轉介評估', special: '另需個別評估', 'not-met': '已填資料未符合', incomplete: '資料不足', invalid: '輸入無效' };
const forrestLabel = { active: 'Ia／Ib', nbvv: 'IIa', clot: 'IIb', low: 'IIc／III' };

function CaseResults({ c }) {
  const { gbs, tx, forrest, tips } = c.tools;
  const score = calculateGBS(gbs).total;
  const advice = transfusionAdvice(tx.hb, tx.context);
  const cp = tips && childPugh(tips.cp);
  return (
    <dl className="case-results">
      <div><dt>GBS</dt><dd>{score} / 23</dd></div>
      <div><dt>輸血工具（Hb {tx.hb}）</dt><dd>{advice.title}</dd></div>
      {forrest && <div className="wide"><dt>Forrest {forrestLabel[forrest.forrest]}</dt><dd className="plain">{forrestGuidance[forrest.forrest]}</dd></div>}
      {cp && <div><dt>Child–Pugh</dt><dd>{cp.total} 分（{cp.cls} 級）</dd></div>}
      {tips && <div><dt>Pre-emptive TIPS 檢核</dt><dd>{tipsLabel[tipsAdvice(tips.child, tips.active, tips.hvpg, tips.source).kind]}</dd></div>}
    </dl>
  );
}

export function Cases({ go }) {
  const [cur, setCur] = useState(0);
  const [open, setOpen] = useState({});
  const [pending, setPending] = useState('');
  const c = cases[cur];
  const allOpen = c.steps.every((_, i) => open[`${c.id}-${i}`]);

  const toggleAll = () => setOpen(p => {
    const next = { ...p };
    c.steps.forEach((_, i) => { next[`${c.id}-${i}`] = !allOpen; });
    return next;
  });

  const load = tool => {
    if (isDirty(tool) && pending !== `${c.id}-${tool}`) { setPending(`${c.id}-${tool}`); return; }
    setPending('');
    sendDemo(tool, c.tools[tool], `示範病例 ${cur + 1}`);
    go(toolInfo[tool][1]);
  };

  return <>
    <Intro title="示範病例" subtitle="6 個虛構病例，分數由本站工具即時算出">先自己想答案，再展開解析。「帶入」會把數值填進對應工具，並標示為示範資料。</Intro>
    <div className="case-pick" role="group" aria-label="選擇病例">
      {cases.map((x, i) => (
        <button type="button" key={x.id} aria-pressed={cur === i} onClick={() => { setCur(i); setPending(''); }}>
          <b>{i + 1}</b>{x.tag}
        </button>
      ))}
    </div>
    <article className="case-card">
      <h3>病例 {cur + 1}：{c.title}</h3>
      <p className="case-stem">{c.stem}</p>
      <CaseResults c={c} />
      <div className="case-load">
        {Object.keys(c.tools).map(tool => (
          <button type="button" className="outline small" key={tool} onClick={() => load(tool)}>
            {pending === `${c.id}-${tool}` ? '工具內已有資料，再按一次覆蓋' : toolInfo[tool][0]}
          </button>
        ))}
      </div>
      <div className="case-steps-head">
        <h4>逐步思考</h4>
        <button type="button" className="link-button" onClick={toggleAll}>{allOpen ? '全部收合' : '全部展開'}</button>
      </div>
      <ol className="case-steps">
        {c.steps.map((s, i) => {
          const key = `${c.id}-${i}`;
          return (
            <li key={key}>
              <button type="button" className="case-q" aria-expanded={!!open[key]} onClick={() => setOpen(p => ({ ...p, [key]: !p[key] }))}>
                <span>{s.q}</span><span className="case-chev" aria-hidden="true">{open[key] ? '−' : '+'}</span>
              </button>
              {open[key] && <p className="case-a">{s.a}</p>}
            </li>
          );
        })}
      </ol>
      <Notice tone="warning"><strong>易錯點：</strong>{c.pitfall}</Notice>
      <p className="citations">依據：{c.src}</p>
    </article>
  </>;
}

const letters = ['A', 'B', 'C', 'D'];
const levels = [['all', '全部 20 題'], ['basic', '基礎 10 題'], ['adv', '高階 10 題']];

export function Quiz() {
  const [level, setLevel] = useState('all');
  const [picked, setPicked] = useState({});
  const shown = quiz.map((q, i) => ({ q, i })).filter(({ q }) => level === 'all' || q.level === level);
  const done = shown.filter(({ i }) => picked[i] !== undefined);
  const right = done.filter(({ q, i }) => picked[i] === q.a).length;

  return <>
    <Intro title="考題" subtitle="基礎 10 題、高階 10 題，單選，答完立即解析">作答只留在當次頁面，不記錄、不上傳。</Intro>
    <div className="quiz-bar">
      <div className="case-pick" role="group" aria-label="選擇程度">
        {levels.map(([id, label]) => <button type="button" key={id} aria-pressed={level === id} onClick={() => setLevel(id)}>{label}</button>)}
      </div>
      <p className="quiz-score" aria-live="polite">已答 {done.length} / {shown.length}，答對 {right}</p>
      <button type="button" className="outline small" onClick={() => setPicked({})}>清除作答</button>
    </div>
    <ol className="quiz-list">
      {shown.map(({ q, i }) => {
        const answered = picked[i] !== undefined;
        return (
          <li key={i} className="quiz-item">
            <p className="quiz-q"><span className={`quiz-level ${q.level}`}>{q.level === 'adv' ? '高階' : '基礎'}</span>第 {i + 1} 題　{q.q}</p>
            <div className="quiz-options">
              {q.o.map((text, n) => {
                const state = !answered ? '' : n === q.a ? ' correct' : n === picked[i] ? ' wrong' : '';
                return (
                  <button type="button" key={n} className={`quiz-option${state}`} disabled={answered} onClick={() => setPicked(p => ({ ...p, [i]: n }))}>
                    <b>{letters[n]}</b><span>{text}</span>
                    {answered && n === q.a && <em>正確答案</em>}
                    {answered && n === picked[i] && n !== q.a && <em>你的答案</em>}
                  </button>
                );
              })}
            </div>
            {answered && <div className="quiz-x"><p><strong>{picked[i] === q.a ? '答對。' : `答錯，正確答案是 ${letters[q.a]}。`}</strong>{q.x}</p><p className="citations">依據：{q.s}</p></div>}
          </li>
        );
      })}
    </ol>
  </>;
}

export function MindMap({ go }) {
  const [closed, setClosed] = useState({});
  const keys = mindmap.flatMap(t => t.branches.map(b => `${t.id}-${b.t}`));
  const anyClosed = keys.some(k => closed[k]);
  return <>
    <Intro title="心智圖" subtitle="從到院到出院的整體流程，點主題可收合" />
    <div className="map-bar">
      <button type="button" className="outline small" onClick={() => setClosed(anyClosed ? {} : Object.fromEntries(keys.map(k => [k, true])))}>{anyClosed ? '全部展開' : '全部收合'}</button>
    </div>
    <p className="map-root"><strong>上消化道出血</strong><span>第一個問題：像不像靜脈曲張？</span></p>
    <div className="map-grid">
      {mindmap.map(t => (
        <section key={t.id} className={`map-trunk ${t.id}`}>
          <header>
            <h3>{t.title}</h3>
            <p>{t.sub}</p>
            <button type="button" className="link-button" onClick={() => go(t.tab)}>開啟工具</button>
          </header>
          {t.branches.map(b => {
            const key = `${t.id}-${b.t}`;
            return (
              <div className="map-branch" key={key}>
                <button type="button" aria-expanded={!closed[key]} onClick={() => setClosed(p => ({ ...p, [key]: !p[key] }))}>
                  <span>{b.t}</span><span className="case-chev" aria-hidden="true">{closed[key] ? '+' : '−'}</span>
                </button>
                {!closed[key] && <dl>{b.l.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
              </div>
            );
          })}
        </section>
      ))}
    </div>
    <Citations ids={[0, 1, 2, 3, 5, 6]} />
  </>;
}
