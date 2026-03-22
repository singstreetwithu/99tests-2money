import { useEffect, useMemo, useState } from "react";
import HeroIcon from "./components/HeroIcon";
import RadarChart from "./components/RadarChart";
import ScoreCounter from "./components/ScoreCounter";
import { questions } from "./data/questions";
import {
  buildWealthReport,
  getAnsweredCount,
} from "./lib/quizEngine";

const STORAGE_KEY = "wealth-dna-quota-v1";
const defaultQuota = {
  remainingAttempts: 3,
};

const loadingMessages = [
  "正在链接纳斯达克数据...",
  "正在扫描认知盲区...",
  "财富模型构建中...",
  "正在匹配你的隐形搞钱路径...",
];

function loadQuota() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultQuota;
    return { ...defaultQuota, ...JSON.parse(stored) };
  } catch {
    return defaultQuota;
  }
}

function saveQuota(quota) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quota));
}

function App() {
  const [phase, setPhase] = useState("home");
  const [quota, setQuota] = useState(() => loadQuota());
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerLocked, setAnswerLocked] = useState(false);
  const [result, setResult] = useState(null);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const [toast, setToast] = useState("");

  useEffect(() => {
    saveQuota(quota);
  }, [quota]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (phase !== "loading") return undefined;

    setLoadingIndex(0);
    const timers = loadingMessages.map((_, index) =>
      window.setTimeout(() => setLoadingIndex(index), index * 900),
    );

    const finishTimer = window.setTimeout(() => {
      const report = buildWealthReport(answers);
      setResult(report);
      setPhase("result");
    }, loadingMessages.length * 900 + 500);

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(finishTimer);
    };
  }, [answers, phase]);

  const answeredCount = getAnsweredCount(answers);
  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentQuestion?.id];

  const progress = useMemo(
    () => Math.round((Math.max(answeredCount, currentIndex) / questions.length) * 100),
    [answeredCount, currentIndex],
  );

  const showToast = (message) => setToast(message);

  const updateQuota = (updater) => {
    setQuota((current) => {
      const next = typeof updater === "function" ? updater(current) : updater;
      return next;
    });
  };

  const startQuiz = () => {
    if (quota.remainingAttempts <= 0) {
      showToast("额度已用完，分享一次即可 +1 次测算机会");
      return;
    }

    updateQuota((current) => ({
      ...current,
      remainingAttempts: current.remainingAttempts - 1,
    }));
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setPhase("quiz");
  };

  const handleSelect = (optionKey) => {
    if (answerLocked) return;

    setAnswerLocked(true);
    setAnswers((current) => ({ ...current, [currentQuestion.id]: optionKey }));

    window.setTimeout(() => {
      if (currentIndex === questions.length - 1) {
        setPhase("loading");
      } else {
        setCurrentIndex((index) => Math.min(questions.length - 1, index + 1));
      }
      setAnswerLocked(false);
    }, 220);
  };

  const goPrev = () => {
    setCurrentIndex((index) => Math.max(0, index - 1));
  };

  const goNext = () => {
    if (!currentAnswer) return;
    if (currentIndex === questions.length - 1) {
      setPhase("loading");
      return;
    }
    setCurrentIndex((index) => Math.min(questions.length - 1, index + 1));
  };

  const resetToHome = () => {
    setPhase("home");
    setCurrentIndex(0);
    setAnswers({});
    setResult(null);
  };

  const renderHome = () => (
    <div className="relative overflow-hidden">
      <div className="absolute inset-0 grid-overlay opacity-30" />
      <div className="absolute left-[-8%] top-12 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(50,255,157,0.14),transparent_70%)] blur-3xl" />
      <div className="absolute right-[-6%] top-6 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.14),transparent_68%)] blur-3xl" />

      <main className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-5 pb-14 pt-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <HeroIcon />
            <div>
              <p className="font-display text-2xl tracking-[0.22em] text-[#f8f6ed]">搞钱DNA</p>
              <p className="text-xs uppercase tracking-[0.35em] text-[rgba(255,255,255,0.52)]">
                Wealth Potential Audit
              </p>
            </div>
          </div>

          <div className="glass-card rounded-full px-4 py-2 text-right text-sm text-[rgba(255,255,255,0.78)]">
            剩余测算额度
            <span className="ml-2 text-lg font-semibold text-[#32ff9d]">{quota.remainingAttempts}</span>
          </div>
        </header>

        <section className="mt-8 grid flex-1 items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(212,175,55,0.3)] bg-[rgba(255,255,255,0.04)] px-4 py-2 text-xs tracking-[0.32em] text-[#d4af37]">
              50 道沉浸式商业 / 人性场景
            </div>

            <div className="space-y-5">
              <h1 className="max-w-3xl font-display text-5xl leading-[1.04] text-[#f8f6ed] sm:text-6xl">
                你离人生的第一个 100 万，
                <span className="block text-[#d4af37]">还差几次认知觉醒？</span>
              </h1>
              <p className="max-w-2xl text-base leading-8 text-[rgba(255,255,255,0.72)] sm:text-lg">
                这不是普通性格测试。它更像一场 VC 尽调，把你在风险、执行、杠杆、人性博弈里的真实搞钱底牌一层层扒出来。
                50 道极限商业场景会直接输出完整报告，适合做一次彻底、沉浸、没有废话的财富人格复盘。
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["金融轻奢视觉", "暗夜绿 + 香槟金 + 磨砂玻璃"],
                ["完整报告直出", "雷区、建议、配对全部一次性看完"],
                ["高完测节奏", "点击即切题，50 题也不拖沓"],
              ].map(([title, desc]) => (
                <div key={title} className="glass-card rounded-3xl p-4">
                  <p className="text-sm font-semibold text-[#f8f6ed]">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-[rgba(255,255,255,0.6)]">{desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={startQuiz}
                className="metal-button rounded-[28px] border border-[rgba(212,175,55,0.44)] bg-[linear-gradient(135deg,rgba(212,175,55,0.22),rgba(12,21,18,0.88))] px-7 py-5 text-left shadow-gold"
              >
                <span className="block text-xs uppercase tracking-[0.3em] text-[#d4af37]">
                  深度尽调版
                </span>
                <span className="mt-2 block text-2xl font-semibold text-[#f8f6ed]">
                  50 道沉浸式情景题
                </span>
                <span className="mt-2 block max-w-xl text-sm leading-6 text-[rgba(255,255,255,0.68)]">
                  本测试包含 50 个极限商业 / 人性场景，像 VC 尽调一样彻底剖析你的搞钱底牌。极度精准，请预留 5 分钟沉浸作答。
                </span>
              </button>
            </div>
          </div>

          <aside className="glass-card relative overflow-hidden rounded-[34px] p-6 sm:p-8">
            <div className="absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(212,175,55,0.65),transparent)]" />
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.32em] text-[#32ff9d]">Sample Output</p>
                <h2 className="mt-4 font-display text-4xl text-[#f8f6ed]">嗜血风投狂人</h2>
                <p className="mt-1 text-sm tracking-[0.22em] text-[rgba(255,255,255,0.55)]">APEX HUNTER</p>
              </div>
              <div className="relative h-16 w-16">
                <div className="pulse-ring absolute inset-0 rounded-full border border-[rgba(50,255,157,0.45)]" />
                <div className="absolute inset-2 rounded-full border border-[rgba(212,175,55,0.55)] bg-[rgba(255,255,255,0.04)]" />
              </div>
            </div>

            <div className="mt-8 rounded-[28px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-6">
              <div className="text-sm text-[rgba(255,255,255,0.58)]">财富爆发潜力值</div>
              <div className="mt-3 flex items-end gap-3">
                <span className="font-display text-7xl text-[#d4af37]">92</span>
                <span className="pb-3 text-sm text-[#32ff9d]">+ 急速拉升</span>
              </div>
              <p className="mt-4 text-base leading-7 text-[rgba(255,255,255,0.74)]">
                别人在追风口，而你，会在风口刚有味道的时候就冲进去圈地。
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              {[
                ["风险偏好", "94"],
                ["执行力", "83"],
                ["商业嗅觉", "88"],
                ["情绪稳定", "51"],
                ["资源杠杆", "71"],
                ["搞钱野心", "95"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-4">
                  <div className="text-[rgba(255,255,255,0.58)]">{label}</div>
                  <div className="mt-2 text-xl font-semibold text-[#f8f6ed]">{value}</div>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );

  const renderQuiz = () => (
    <main className="mx-auto min-h-screen max-w-4xl px-5 py-6 sm:px-8">
      <div className="glass-card rounded-[30px] p-5 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-[#32ff9d]">Wealth Data Loading</p>
            <h2 className="mt-2 text-xl font-semibold text-[#f8f6ed]">
              财富数据加载中 {currentIndex + 1}/{questions.length}
            </h2>
          </div>
          <div className="text-sm text-[rgba(255,255,255,0.62)]">
            已作答 {answeredCount} 题
          </div>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-[rgba(255,255,255,0.08)]">
          <div
            className="h-full rounded-full bg-[linear-gradient(90deg,#d4af37,#32ff9d)] transition-all duration-500"
            style={{ width: `${Math.max(progress, 2)}%` }}
          />
        </div>

        <div key={currentQuestion.id} className="card-enter mt-8">
          <div className="rounded-[32px] border border-[rgba(212,175,55,0.18)] bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-6 sm:p-8">
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.34em] text-[#d4af37]">
              <span>Case {String(currentIndex + 1).padStart(2, "0")}</span>
              <span className="h-px flex-1 bg-[rgba(255,255,255,0.08)]" />
            </div>
            <h3 className="mt-6 text-2xl font-semibold leading-10 text-[#f8f6ed] sm:text-[2rem]">
              {currentQuestion.prompt}
            </h3>

            <div className="mt-8 grid gap-4">
              {currentQuestion.options.map((option) => {
                const selected = currentAnswer === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => handleSelect(option.key)}
                    className={`metal-button rounded-[26px] border p-5 text-left transition-all duration-200 ${
                      selected
                        ? "border-[rgba(212,175,55,0.65)] bg-[linear-gradient(135deg,rgba(212,175,55,0.16),rgba(50,255,157,0.08))] shadow-gold"
                        : "border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(212,175,55,0.3)]"
                    }`}
                  >
                    <div className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.04)] text-sm font-semibold text-[#d4af37]">
                        {option.key}
                      </div>
                      <p className="text-base leading-8 text-[rgba(255,255,255,0.78)]">{option.text}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="metal-button rounded-full border border-[rgba(255,255,255,0.12)] px-5 py-3 text-sm text-[rgba(255,255,255,0.8)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            返回上一题
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={!currentAnswer}
            className="metal-button rounded-full border border-[rgba(212,175,55,0.38)] bg-[rgba(212,175,55,0.12)] px-5 py-3 text-sm text-[#f8f6ed] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {currentIndex === questions.length - 1 ? "立即生成报告" : "下一题"}
          </button>
        </div>
      </div>
    </main>
  );

  const renderLoading = () => (
    <main className="mx-auto flex min-h-screen max-w-4xl items-center px-5 py-8 sm:px-8">
      <div className="glass-card relative w-full overflow-hidden rounded-[34px] p-8 sm:p-12">
        <div className="scan-line absolute inset-x-0 top-0 h-20 bg-[linear-gradient(180deg,transparent,rgba(50,255,157,0.1),transparent)]" />
        <div className="text-xs uppercase tracking-[0.36em] text-[#32ff9d]">Quant Scan</div>
        <h2 className="mt-4 font-display text-5xl text-[#f8f6ed]">财富模型构建中</h2>
        <p className="mt-4 max-w-2xl text-base leading-8 text-[rgba(255,255,255,0.68)]">
          50 道题已经喂给财富引擎。现在开始从你的风险偏好、资源杠杆、情绪回撤和执行倾向里，拼出真正的搞钱底牌。
        </p>

        <div className="mt-10 grid gap-4">
          {loadingMessages.map((message, index) => (
            <div
              key={message}
              className={`rounded-[24px] border px-5 py-4 text-sm transition-all duration-500 ${
                loadingIndex >= index
                  ? "border-[rgba(50,255,157,0.28)] bg-[rgba(50,255,157,0.08)] text-[#f8f6ed]"
                  : "border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] text-[rgba(255,255,255,0.46)]"
              }`}
            >
              <span className="mr-3 font-mono text-[#d4af37]">
                [{String(index + 1).padStart(2, "0")}]
              </span>
              {message}
            </div>
          ))}
        </div>
      </div>
    </main>
  );

  const renderResult = () => {
    if (!result) return null;

    return (
      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <section className="glass-card overflow-hidden rounded-[34px] p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs uppercase tracking-[0.32em] text-[#32ff9d]">Final Wealth Profile</p>
              <h1 className="mt-4 font-display text-5xl text-[#f8f6ed] sm:text-6xl">
                {result.archetype.name}
              </h1>
              <p className="mt-2 text-sm tracking-[0.28em] text-[#d4af37]">{result.archetype.code}</p>
              <p className="mt-6 text-lg leading-8 text-[rgba(255,255,255,0.75)]">
                {result.archetype.verdict}
              </p>
            </div>

            <div className="rounded-[30px] border border-[rgba(212,175,55,0.22)] bg-[rgba(255,255,255,0.03)] px-7 py-6 text-center shadow-gold">
              <div className="text-sm text-[rgba(255,255,255,0.55)]">财富爆发潜力值</div>
              <div className="mt-2 font-display text-7xl text-[#d4af37]">
                <ScoreCounter value={result.potentialScore} />
              </div>
              <div className="mt-2 text-sm text-[#32ff9d]">动态拉升中</div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={resetToHome}
              className="metal-button rounded-full border border-[rgba(255,255,255,0.12)] px-5 py-3 text-sm text-[rgba(255,255,255,0.82)]"
            >
              返回首页
            </button>
          </div>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="space-y-6">
            <div className="glass-card reveal rounded-[30px] p-6" style={{ animationDelay: "0.05s" }}>
              <div className="text-sm uppercase tracking-[0.32em] text-[#32ff9d]">DNA Radar</div>
              <div className="mt-5 flex justify-center">
                <RadarChart data={result.radarData} />
              </div>
            </div>

            <div className="glass-card reveal rounded-[30px] p-6" style={{ animationDelay: "0.12s" }}>
              <div className="text-sm uppercase tracking-[0.32em] text-[#d4af37]">六维拆解</div>
              <div className="mt-5 grid gap-3">
                {result.radarData.map((item) => (
                  <div key={item.key}>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-[rgba(255,255,255,0.75)]">{item.label}</span>
                      <span className="text-[#32ff9d]">{item.value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[rgba(255,255,255,0.08)]">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,#d4af37,#32ff9d)]"
                        style={{ width: `${item.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card reveal rounded-[30px] p-6" style={{ animationDelay: "0.08s" }}>
              <div className="text-sm uppercase tracking-[0.32em] text-[#d4af37]">人格深度解析</div>
              <div className="mt-5 space-y-5 text-[15px] leading-8 text-[rgba(255,255,255,0.78)]">
                <div>
                  <p className="mb-2 font-semibold text-[#f8f6ed]">💼 搞钱主战场</p>
                  <p>{result.archetype.deepDive[0]}</p>
                </div>
                <div>
                  <p className="mb-2 font-semibold text-[#f8f6ed]">🧠 商业直觉</p>
                  <p>{result.archetype.deepDive[1]}</p>
                </div>
                <div>
                  <p className="mb-2 font-semibold text-[#f8f6ed]">🤝 人际资产</p>
                  <p>{result.archetype.deepDive[2]}</p>
                </div>
              </div>
            </div>

            <div className="glass-card reveal rounded-[30px] p-6" style={{ animationDelay: "0.16s" }}>
              <div className="text-sm uppercase tracking-[0.32em] text-[#32ff9d]">总体搞钱建议</div>
              <div className="mt-5 grid gap-3">
                {result.archetype.advice.map((item, index) => (
                  <div
                    key={item}
                    className="rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-4 text-sm leading-7 text-[rgba(255,255,255,0.76)]"
                  >
                    <span className="mr-3 text-[#d4af37]">0{index + 1}</span>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card reveal rounded-[30px] p-6" style={{ animationDelay: "0.22s" }}>
              <div className="text-sm uppercase tracking-[0.32em] text-[#32ff9d]">财富神仙眷侣</div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-[rgba(50,255,157,0.18)] bg-[rgba(50,255,157,0.05)] p-4">
                  <div className="text-xs uppercase tracking-[0.28em] text-[#32ff9d]">最佳合伙人</div>
                  <p className="mt-3 text-sm leading-7 text-[rgba(255,255,255,0.78)]">
                    {result.archetype.match.best}
                  </p>
                </div>
                <div className="rounded-[24px] border border-[rgba(212,175,55,0.18)] bg-[rgba(212,175,55,0.06)] p-4">
                  <div className="text-xs uppercase tracking-[0.28em] text-[#d4af37]">慎碰组合</div>
                  <p className="mt-3 text-sm leading-7 text-[rgba(255,255,255,0.78)]">
                    {result.archetype.match.avoid}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card reveal relative overflow-hidden rounded-[30px] p-6" style={{ animationDelay: "0.28s" }}>
              <div>
                <div className="text-sm uppercase tracking-[0.32em] text-[#d4af37]">致命漏财雷区</div>
                <p className="mt-2 text-sm text-[rgba(255,255,255,0.55)]">
                  完整开放，不再做分享解锁
                </p>
              </div>

              <div className="mt-5 rounded-[24px] border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] p-5">
                <p className="text-sm leading-8 text-[rgba(255,255,255,0.78)]">
                  {result.archetype.fatalFlaw}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,rgba(8,17,14,0.98),rgba(7,13,11,1))] text-[#f8f6ed]">
      {phase === "home" && renderHome()}
      {phase === "quiz" && renderQuiz()}
      {phase === "loading" && renderLoading()}
      {phase === "result" && renderResult()}

      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[rgba(50,255,157,0.24)] bg-[rgba(8,17,14,0.92)] px-5 py-3 text-sm text-[#f8f6ed] shadow-glass">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

export default App;
