import { useState, useEffect, useRef, useCallback } from "react";

const QUESTIONS = [
  {
    id: "q1",
    text: "請問小狗最喜歡吃什麼？",
    options: ["青椒", "麻糬", "豆腐", "潔牙棒棒"],
    answer: "D",
  },
  {
    id: "q2",
    text: "請問小狗最喜歡做什麼事情？",
    options: ["睡覺", "跟主人玩", "吃好吃的", "追劇"],
    answer: "B",
  },
  {
    id: "q3",
    text: "請問這隻小狗最喜歡主人怎麼叫她？",
    options: ["狗狗", "小狗狗", "我的可愛狗狗", "笨狗"],
    answer: "C",
  },
  {
    id: "q4",
    text: "請問小狗平常在想什麼？",
    options: ["想要被打屁屁", "想要主人陪她玩", "討厭主人", "覺得主人是超級無敵霹靂臭八七"],
    answer: "B",
  },
  {
    id: "q5",
    text: "請問狗狗最討厭什麼事情？",
    options: ["主人不見", "主人一天只講兩句話", "主人昏迷", "以上皆是😠"],
    answer: "D",
  },
  {
    id: "q6",
    text: "請問您認為小狗要怎麼跟忙碌主人相處比較好？",
    options: [
      "當一隻熱情小狗每天聊天分享日常（但狗狗不想自言自語）",
      "當一隻平靜小狗 維持現狀",
      "當一隻無言小狗一個月聯絡一次（平常不說話）",
      "不要聯絡了",
    ],
    answer: "D",
    isBonus: true,
  },
];

const OPTS = ["A", "B", "C", "D"];
const SHEET_URL = "https://script.google.com/macros/s/AKfycbwB1ovMAKo1CC9uGgS-ChkUIDIlLEp_M5XHILLNE5arPtBP3YdUTeGYtAsBI3q6M9iX/exec";

function getPlayerId() {
  try {
    const e = localStorage.getItem("dogquiz_player");
    if (e) return e;
  } catch {}
  const id = "P-" + Math.random().toString(36).slice(2, 8).toUpperCase();
  try { localStorage.setItem("dogquiz_player", id); } catch {}
  return id;
}

async function sendToSheets(payload) {
  try {
    await fetch(SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {}
}

function Particle({ emoji, x, y, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div style={{
      position: "fixed", left: x, top: y,
      fontSize: "2rem", pointerEvents: "none", zIndex: 9999,
      animation: "floatUp 1.2s ease-out forwards", userSelect: "none",
    }}>{emoji}</div>
  );
}

function ProgressBar({ target }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(target), 100);
    return () => clearTimeout(t);
  }, [target]);
  return (
    <div style={{ margin: "0 auto", maxWidth: 320 }}>
      <div style={{
        height: 28, background: "#fce4ec", borderRadius: 99,
        overflow: "hidden", border: "2px solid #f8bbd9",
      }}>
        <div style={{
          height: "100%", width: `${width}%`,
          background: "linear-gradient(90deg, #f48fb1, #e91e8c)",
          borderRadius: 99, transition: "width 2s cubic-bezier(0.22,1,0.36,1)",
          position: "relative", display: "flex", alignItems: "center",
        }}>
          {width > 10 && (
            <span style={{
              position: "absolute", right: 10,
              color: "#fff", fontWeight: 800, fontSize: "0.85rem",
            }}>{Math.round(width)}%</span>
          )}
        </div>
      </div>
    </div>
  );
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&family=Quicksand:wght@600;700&display=swap');

  @keyframes floatUp {
    0%   { opacity: 1; transform: translateY(0) scale(1); }
    100% { opacity: 0; transform: translateY(-120px) scale(1.6); }
  }
  @keyframes fadeSlideIn {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pop {
    0%   { transform: scale(1); }
    40%  { transform: scale(1.08); }
    100% { transform: scale(1); }
  }
  @keyframes shakeNo {
    0%,100% { transform: translateX(0); }
    20% { transform: translateX(-6px); }
    40% { transform: translateX(6px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
  @keyframes pawBounce {
    0%,100% { transform: translateY(0) rotate(-10deg); }
    50%     { transform: translateY(-8px) rotate(10deg); }
  }
  @keyframes pulse {
    0%,100% { transform: scale(1); }
    50%     { transform: scale(1.12); }
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Noto Sans TC', sans-serif;
    background: #fff5f8;
    min-height: 100vh;
    color: #4a2040;
  }
  .app {
    max-width: 600px;
    margin: 0 auto;
    padding: 28px 16px 48px;
    min-height: 100vh;
    position: relative;
  }
  .game-header { text-align: center; margin-bottom: 28px; animation: fadeSlideIn 0.6s ease both; }
  .paw-icon { font-size: 2.8rem; animation: pawBounce 2s ease-in-out infinite; display: inline-block; }
  .game-title {
    font-family: 'Quicksand', sans-serif; font-weight: 700; font-size: 1.7rem;
    color: #e91e8c; margin: 6px 0 4px; letter-spacing: -0.01em;
  }
  .game-desc { font-size: 0.85rem; color: #b06080; line-height: 1.55; max-width: 400px; margin: 0 auto; }
  .progress-wrap { margin-bottom: 24px; }
  .progress-meta { display: flex; justify-content: space-between; font-size: 0.72rem; color: #c06090; margin-bottom: 6px; }
  .progress-track { height: 6px; background: #fce4ec; border-radius: 99px; overflow: hidden; }
  .progress-fill {
    height: 100%; background: linear-gradient(90deg, #f48fb1, #e91e8c);
    border-radius: 99px; transition: width 0.5s ease;
  }
  .q-card {
    background: #fff; border-radius: 20px; padding: 24px 22px 20px;
    box-shadow: 0 4px 24px rgba(233,30,140,0.10);
    animation: fadeSlideIn 0.45s ease both; border: 1.5px solid #fce4ec;
  }
  .q-bonus-badge {
    display: inline-block; background: #fce4ec; color: #e91e8c;
    font-size: 0.68rem; font-weight: 700; padding: 3px 10px;
    border-radius: 99px; margin-bottom: 8px; letter-spacing: 0.05em;
  }
  .q-text { font-size: 1.08rem; font-weight: 700; color: #4a2040; line-height: 1.5; margin-bottom: 18px; }
  .options { display: grid; gap: 10px; }
  .opt-btn {
    display: flex; align-items: flex-start; gap: 12px;
    background: #fff0f5; border: 2px solid #f8bbd9; border-radius: 14px;
    padding: 13px 16px; text-align: left; cursor: pointer;
    font-family: 'Noto Sans TC', sans-serif; font-size: 0.88rem;
    color: #5a2045; transition: border-color 0.2s, background 0.2s, transform 0.15s;
    line-height: 1.45; width: 100%;
  }
  .opt-btn:hover:not(:disabled) { border-color: #e91e8c; background: #fce4ec; transform: translateY(-2px); }
  .opt-btn:disabled { cursor: default; }
  .opt-btn.correct { border-color: #e91e8c; background: #fce4ec; animation: pop 0.4s ease; }
  .opt-btn.wrong { border-color: #ffb3c1; background: #fff0f5; animation: shakeNo 0.4s ease; opacity: 0.7; }
  .opt-btn.reveal { border-color: #e91e8c; background: linear-gradient(135deg,#fce4ec,#fff0f5); }
  .opt-key {
    min-width: 26px; height: 26px; border-radius: 50%; background: #f8bbd9;
    color: #e91e8c; font-weight: 800; font-size: 0.78rem;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; margin-top: 1px;
  }
  .opt-btn.correct .opt-key, .opt-btn.reveal .opt-key { background: #e91e8c; color: #fff; }
  .feedback {
    display: flex; align-items: center; gap: 8px;
    margin-top: 16px; padding: 10px 14px; border-radius: 10px;
    font-size: 0.85rem; font-weight: 700; animation: fadeSlideIn 0.3s ease;
  }
  .feedback.correct { background: #fce4ec; color: #e91e8c; }
  .feedback.wrong   { background: #fff3f5; color: #c0607a; }
  .feedback.bonus   { background: #fff8e1; color: #c07a20; }
  .next-btn {
    margin-top: 18px; width: 100%;
    background: linear-gradient(135deg, #f48fb1, #e91e8c);
    color: #fff; border: none; border-radius: 12px; padding: 13px;
    font-family: 'Quicksand', sans-serif; font-weight: 700; font-size: 1rem;
    cursor: pointer; transition: opacity 0.2s, transform 0.2s;
    box-shadow: 0 4px 14px rgba(233,30,140,0.25);
  }
  .next-btn:hover { opacity: 0.9; transform: translateY(-2px); }
  .result-card {
    background: #fff; border-radius: 24px; padding: 36px 24px 32px;
    text-align: center; box-shadow: 0 6px 32px rgba(233,30,140,0.12);
    border: 1.5px solid #fce4ec; animation: fadeSlideIn 0.6s ease both;
  }
  .result-dog { font-size: 4rem; margin-bottom: 4px; animation: pulse 2s infinite; display: inline-block; }
  .result-pct-label { font-family: 'Quicksand',sans-serif; font-size: 0.85rem; color: #c06090; margin-bottom: 10px; }
  .result-pct-num { font-family: 'Quicksand',sans-serif; font-weight: 700; font-size: 3.2rem; color: #e91e8c; line-height: 1; margin-bottom: 14px; }
  .result-bar-wrap { margin-bottom: 22px; }
  .result-verdict { font-size: 1.1rem; font-weight: 700; color: #4a2040; margin-bottom: 6px; }
  .result-sub { font-size: 0.82rem; color: #b06080; margin-bottom: 24px; line-height: 1.6; }
  .result-bonus {
    background: #fff8e1; border-radius: 12px; padding: 14px 16px;
    margin-bottom: 20px; font-size: 0.82rem; color: #7a5020;
    text-align: left; border: 1px solid #ffe082;
  }
  .result-bonus strong { color: #c07a20; display: block; margin-bottom: 4px; }
  .retry-btn {
    background: #fff0f5; border: 2px solid #f8bbd9; color: #e91e8c;
    border-radius: 10px; padding: 10px 28px;
    font-family: 'Quicksand', sans-serif; font-weight: 700; font-size: 0.9rem;
    cursor: pointer; transition: all 0.2s;
  }
  .retry-btn:hover { background: #fce4ec; border-color: #e91e8c; }
  .screenshot-hint {
    margin-top: 20px; font-size: 0.78rem; color: #b06080;
    text-align: center; line-height: 1.6; padding: 10px 16px;
    background: #fff0f5; border-radius: 10px; border: 1px dashed #f8bbd9;
  }
`;

function useParticles() {
  const [particles, setParticles] = useState([]);
  const spawn = useCallback((emoji, x, y) => {
    const id = Math.random();
    setParticles(p => [...p, { id, emoji, x, y }]);
  }, []);
  const remove = useCallback((id) => setParticles(p => p.filter(x => x.id !== id)), []);
  return { particles, spawn, remove };
}

function PlayerView() {
  const [qIdx, setQIdx] = useState(0);
  const [answered, setAnswered] = useState({});
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [bonusChoice, setBonusChoice] = useState(null);
  const { particles, spawn, remove } = useParticles();
  const optRefs = useRef({});

  const mainQs = QUESTIONS.filter(q => !q.isBonus);
  const bonusQ = QUESTIONS.find(q => q.isBonus);
  const allQs = QUESTIONS;
  const q = allQs[qIdx];
  const chosen = answered[q?.id];
  const isAnswered = chosen !== undefined;
  const isBonus = q?.isBonus;

  async function submitAnswer(optKey, btnEl) {
    if (isAnswered) return;
    const correct = optKey === q.answer;
    setAnswered(a => ({ ...a, [q.id]: optKey }));
    if (!isBonus && correct) setScore(s => s + 1);

    sendToSheets({
      playerId: getPlayerId(),
      questionId: q.id,
      questionText: q.text,
      choice: `${optKey}. ${q.options[OPTS.indexOf(optKey)]}`,
      correct: isBonus ? null : correct,
    });

    const rect = btnEl?.getBoundingClientRect();
    if (rect) {
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const emoji = isBonus ? "💭" : (correct ? "❤️" : "💔");
      for (let i = 0; i < 5; i++) {
        setTimeout(() => spawn(emoji, cx + (Math.random()-0.5)*60, cy + (Math.random()-0.5)*30), i * 80);
      }
    }
    if (isBonus) setBonusChoice(optKey);
  }

  function next() {
    if (qIdx + 1 >= allQs.length) setDone(true);
    else setQIdx(i => i + 1);
  }

  function restart() {
    setQIdx(0); setAnswered({}); setScore(0); setDone(false); setBonusChoice(null);
  }

  const mainTotal = mainQs.length;
  const pct = Math.round((score / mainTotal) * 100);
  const verdict =
    pct === 100 ? "這一定是真正的主人！🐾" :
    pct >= 80   ? "很有可能是主人呢！🐕" :
    pct >= 60   ? "可能認識這隻狗狗？🤔" :
    pct >= 40   ? "嗯⋯⋯可能是路人？😅" :
                  "抱歉，你不是小狗的主人 😢";

  const bonusAnswerText = bonusChoice ? bonusQ.options[OPTS.indexOf(bonusChoice)] : null;

  if (done) {
    return (
      <>
        {particles.map(p => <Particle key={p.id} emoji={p.emoji} x={p.x} y={p.y} onDone={() => remove(p.id)} />)}
        <div className="result-card">
          <div className="result-dog">🐶</div>
          <div className="result-pct-label">小狗主人機率</div>
          <div className="result-pct-num">{pct}%</div>
          <div className="result-bar-wrap"><ProgressBar target={pct} /></div>
          <div className="result-verdict">{verdict}</div>
          <div className="result-sub">你答對了 {score} / {mainTotal} 題基本題</div>
          {bonusAnswerText && (
            <div className="result-bonus">
              <strong>💬 你的進階題回答：</strong>
              {bonusAnswerText}
            </div>
          )}
          <button className="retry-btn" onClick={restart}>🔁 再測一次</button>
          <div className="screenshot-hint">
            📸 請截圖此畫面出示給小狗<br />以評鑑您是否為小狗主人
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {particles.map(p => <Particle key={p.id} emoji={p.emoji} x={p.x} y={p.y} onDone={() => remove(p.id)} />)}
      <div className="progress-wrap">
        <div className="progress-meta">
          <span>第 {qIdx + 1} 題 / 共 {allQs.length} 題{isBonus ? "（進階題）" : ""}</span>
          <span>已答對 {score} 題</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${(qIdx / allQs.length) * 100}%` }} />
        </div>
      </div>
      <div className="q-card" key={q.id}>
        {isBonus && <div className="q-bonus-badge">✨ 進階題（不計分）</div>}
        <div className="q-text">{q.text}</div>
        <div className="options">
          {q.options.map((opt, i) => {
            const key = OPTS[i];
            let cls = "opt-btn";
            if (isAnswered) {
              if (key === chosen && (isBonus || chosen === q.answer)) cls += " correct";
              else if (key === chosen && !isBonus) cls += " wrong";
              else if (!isBonus && key === q.answer) cls += " reveal";
            }
            return (
              <button
                key={key}
                ref={el => optRefs.current[key] = el}
                className={cls}
                disabled={isAnswered}
                onClick={() => submitAnswer(key, optRefs.current[key])}
              >
                <span className="opt-key">{key}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
        {isAnswered && (
          <>
            <div className={`feedback ${isBonus ? "bonus" : (chosen === q.answer ? "correct" : "wrong")}`}>
              {isBonus
                ? "💭 已記錄你的想法，謝謝！"
                : chosen === q.answer
                  ? "❤️ 答對了！小狗好開心！"
                  : `💔 答錯了，正確答案是 ${q.answer}：${q.options[OPTS.indexOf(q.answer)]}`}
            </div>
            <button className="next-btn" onClick={next}>
              {qIdx + 1 >= allQs.length ? "查看結果 🐾" : "下一題 →"}
            </button>
          </>
        )}
      </div>
    </>
  );
}

export default function App() {
  return (
    <>
      <style>{css}</style>
      <div className="app">
        <div className="game-header">
          <div className="paw-icon">🐾</div>
          <div className="game-title">小狗主人在哪裡？</div>
          <div className="game-desc">
            尋獲一隻走丟小狗，如有人想認領，<br />
            請回答以下問題以確認您是否真的是小狗主人。
          </div>
        </div>
        <PlayerView />
      </div>
    </>
  );
}
