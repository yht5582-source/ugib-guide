import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import GBS from './GBS.jsx';
import Transfusion from './Transfusion.jsx';
import { NonVariceal, Variceal } from './Pathways.jsx';
import { Cases, Quiz, MindMap } from './Teach.jsx';
import { sources, Intro } from './components.jsx';
import './styles.css';

const CHECKED = '2026-12-28';

function References() {
  return <>
    <Intro title="參考來源與適用範圍" subtitle="依指定版本整理，並非即時更新的指南服務" />
    <p>供醫療專業人員用於成人 UGIB 臨床決策輔助；摘要不能取代原文、院內流程或專科會診。內容核對日：{CHECKED}。指南年份與核對日期不同，不代表已納入該日所有最新指引。</p>
    <ol className="references">{sources.map(([name, title, url, scope]) => (
      <li key={name}><h3><a href={url} target="_blank" rel="noreferrer">{name}</a></h3><p>{title}</p><p className="muted">{scope}</p></li>
    ))}</ol>
    <h3>解讀上的差異</h3>
    <ul>
      <li>ACG 2021 對內視鏡前 PPI 無法提出贊成或反對建議；ESGE 2026 可考慮使用，但不延誤內視鏡。</li>
      <li>Erythromycin：ACG 2021 建議內視鏡前使用；ESGE 2021 限嚴重或持續出血。</li>
      <li>輸血以一般限制性策略為起點；心血管疾病、ACS、休克與持續失血不應僅依 Hb。</li>
      <li>AASLD 2024 ceftriaxone 最多 5 天；Baveno VIII 2026 依感染風險及 Child–Pugh 嚴重度個別化。</li>
      <li>Baveno VIII 5.31 食道/GOV1，HVPG ≥20 mmHg，72 h 內、理想 &lt;24 h；AASLD statement 32 明定自首次上消化道內視鏡起算。GOV2/IGV1 另循專屬 definitive 治療流程。</li>
    </ul>
    <h3>資料與隱私</h3>
    <p>無病人識別欄位、帳號、後端資料庫或分析追蹤。計算資料不寫入網址、localStorage 或伺服器；網址只記錄目前分頁。重新整理或關閉頁面即清除輸入。GitHub Pages 仍可能保留一般網站連線紀錄。請勿在 GitHub issue 提供病人資訊。</p>
  </>;
}

function SpecialSituations() {
  return <>
    <Intro title="腎病／透析與消化道出血" subtitle="2026-12-28 更新；非自動醫囑" />
    <div className="subhead">CKD／AKI／ESRD（含血液透析）</div><ul className="plain"><li>BUN/Cr 升高僅提示 UGIB，非確診；2026 統合分析 &gt;30 的敏感度 38.8%、特異度 89.3%。腎功能不良時更不可靠（Russ 2025 UCR 研究，CKD/AKI AUROC 0.56/0.54；UCR 與 BUN/Cr 單位不同）。不自行校正 GBS。</li><li>對照平時 Hb 與透析前後採檢、抗栓藥；尿毒性血小板功能異常可與正常血小板數共存。復甦不延誤，動態評估灌流、液體負荷、血鉀。活動出血應與腎臟科討論減少/暫停全身性透析抗凝，必要時無肝素策略並監測管路凝血（UKKA 1C）；輸血注意容量負荷。</li></ul><div className="subhead">Baveno VIII 2026（Panel 5）</div><ul className="plain"><li>疑似時開始血管活性藥（2–5 天或至 TIPS）；選擇性成功止血後縮短需專科評估且接續 NSBB。到院預防性抗生素一般適用，Child A 可依感染風險個別縮短或免用；不自行停藥。復甦後自到院 12 小時內胃鏡，持續不穩定則安全可行時儘速。</li><li>食道／GOV1：EVL；C10–13、B8–9 且初次內視鏡活動出血、或已測 HVPG ≥20 mmHg，任一項及早轉介 pTIPS（72 小時內，理想 &lt;24 小時）。GOV2／IGV1 不套用此門檻：組織黏著劑或 EUS 止血，及早多專科評估 definitive TIPS ± 栓塞或其他介入。難控制出血評估救援 TIPS。</li><li>肝硬化急性靜脈曲張出血不常規補 FFP、血小板或 fibrinogen；難控制時個別化。TXA／rFVIIa 不建議。無另外適應症，確認門脈高壓出血後停 PPI。</li></ul><div className="subhead">疑下消化道出血（ACG 2023）</div><ul className="plain"><li>血便伴休克仍應考慮 UGIB。持續血流動力顯著血便：同步復甦，優先 CTA；陽性儘速轉介血管攝影／栓塞；高危出血不因 CKD 單獨延誤可能救命的定位與止血，個別評估風險。</li><li>多數住院 LGIB 應於穩定及腸道準備後作非緊急大腸鏡，不常規要求到院 24 小時內。Oakland 可輔助低風險分流，非自動出院；勿用 GBS 代替。</li></ul><div className="alert info"><b>TXA 不常規用於 GI 出血</b>HALT-IT 12,009 人：出血死亡未降低，靜脈血栓及癲癇增加。急性失血初期 Hb 可能未下降；不因等待評分或 Hb 閾值延遲復甦。</div>
    <p className="citations">詳細來源見「參考來源」。</p>
  </>;
}
const tabs = [
  ['gbs', 'GBS 計算器', GBS],
  ['transfusion', '輸血策略', Transfusion],
  ['nonvariceal', '非靜脈曲張', NonVariceal],
  ['variceal', '靜脈曲張', Variceal],
  ['special', '腎病／下消化道', SpecialSituations],
  ['cases', '示範病例', Cases],
  ['quiz', '考題', Quiz],
  ['map', '心智圖', MindMap],
  ['references', '參考來源', References],
];

const teachTabs = ['cases', 'quiz', 'map'];

const tabFromHash = () => Math.max(0, tabs.findIndex(([id]) => `#${id}` === location.hash));

function App() {
  const [tab, setTab] = useState(tabFromHash);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  // On phones the tab row scrolls sideways; keep the current tab in view.
  useEffect(() => {
    document.querySelector('nav button[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [tab]);

  const select = i => {
    setTab(i);
    history.replaceState(null, '', `#${tabs[i][0]}`);
  };

  const go = id => {
    select(tabs.findIndex(([t]) => t === id));
    scrollTo(0, 0);
  };

  return <div className="app">
    <a className="skip" href="#content" onClick={e => { e.preventDefault(); document.getElementById('content').focus(); }}>跳到主要內容</a>
    <header className="site-header">
      <div className="brand"><h1>上消化道出血</h1><span>臨床決策輔助</span></div>
      <p>ACG 2021 · ESGE 2026 · Baveno VIII 2026 · AASLD 2024</p>
    </header>
    <div className="disclaimer"><span aria-hidden="true">!</span><strong>臨床決策輔助，不能取代醫師判斷。</strong></div>
    <nav aria-label="臨床工具分頁">
      {tabs.map(([id, label], i) => (
        <button type="button" key={id} aria-current={tab === i ? 'page' : undefined} onClick={() => select(i)}>
          <span className="tab-num">{i + 1}</span>{label}
        </button>
      ))}
    </nav>
    <main id="content" tabIndex="-1">
      {/* Keep every tab mounted so inputs survive tab switches. */}
      {tabs.map(([id, , Panel], i) => <div key={id} hidden={tab !== i} className={teachTabs.includes(id) ? 'teach-tab' : undefined}><Panel go={go} /></div>)}
    </main>
    <p className="privacy">僅在此瀏覽器計算，不儲存病人資料。</p>
    <footer>
      <strong>上消化道出血</strong>
      <span>ACG 2021 · ESGE 2026 · Baveno VIII 2026 · AASLD 2024</span>
      <span>臨床決策輔助 · 內容核對 {CHECKED}</span>
    </footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
