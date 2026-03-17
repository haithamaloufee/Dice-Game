import { useEffect, useRef, useState } from "react";
import { nanoid } from "nanoid";
import Confetti from "react-confetti";
import Die from "./Die";

const DICE_COUNT = 10;
const BEST_SCORE_STORAGE_KEY = "tenzies-best-score";

function createDie() {
  return {
    value: Math.ceil(Math.random() * 6),
    id: nanoid(),
    isHeld: false,
  };
}

function generateNewDice() {
  return Array.from({ length: DICE_COUNT }, () => createDie());
}

function isWinningDice(nextDice) {
  const targetValue = nextDice[0]?.value;

  return (
    nextDice.every((die) => die.isHeld) &&
    nextDice.every((die) => die.value === targetValue)
  );
}

function getStoredBestScore() {
  if (typeof window === "undefined") {
    return null;
  }

  const storedValue = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);

  if (storedValue === null) {
    return null;
  }

  const parsedValue = Number(storedValue);
  return Number.isFinite(parsedValue) ? parsedValue : null;
}

export default function App() {
  const [dice, setDice] = useState(generateNewDice);
  const [rollCount, setRollCount] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [bestScore, setBestScore] = useState(getStoredBestScore);

  const primaryButtonRef = useRef(null);
  const musicRef = useRef(null);

  const heldCount = dice.filter((die) => die.isHeld).length;
  const currentTarget = dice[0]?.value ?? 0;
  const gameWon =
    dice.every((die) => die.isHeld) &&
    dice.every((die) => die.value === currentTarget);

  useEffect(() => {
    if (gameWon) {
      primaryButtonRef.current?.focus();
    }
  }, [gameWon]);

  useEffect(() => {
    const audio = musicRef.current;

    if (!audio) {
      return;
    }

    audio.volume = 0.22;

    if (musicOn) {
      audio.play().catch(() => {});
      return;
    }

    audio.pause();
    audio.currentTime = 0;
  }, [musicOn]);

  function updateBestScore(nextScore) {
    setBestScore((currentBestScore) => {
      const shouldReplace =
        currentBestScore === null || nextScore < currentBestScore;
      const nextBestScore = shouldReplace ? nextScore : currentBestScore;

      if (shouldReplace && typeof window !== "undefined") {
        window.localStorage.setItem(
          BEST_SCORE_STORAGE_KEY,
          String(nextBestScore),
        );
      }

      return nextBestScore;
    });
  }

  function startNewGame() {
    setDice(generateNewDice());
    setRollCount(0);
  }

  function rollDice() {
    if (gameWon) {
      startNewGame();
      return;
    }

    const nextDice = dice.map((die) =>
      die.isHeld
        ? die
        : {
            ...die,
            value: Math.ceil(Math.random() * 6),
          },
    );

    setDice(nextDice);
    setRollCount((currentCount) => currentCount + 1);
  }

  function toggleHeld(id) {
    if (gameWon) {
      return;
    }

    const nextDice = dice.map((die) =>
      die.id === id ? { ...die, isHeld: !die.isHeld } : die,
    );

    setDice(nextDice);

    if (isWinningDice(nextDice)) {
      updateBestScore(rollCount);
    }
  }

  const statusTitle = gameWon ? "فزت بالجولة" : "ثبّت أفضل الأرقام";
  const statusMessage = gameWon
    ? `أنهيت الجولة خلال ${rollCount} رمية. اضغط لبدء جولة جديدة وحاول كسر أفضل نتيجة لديك.`
    : "اضغط على أي نرد لتثبيته، ثم أعد الرمي حتى تصبح كل القيم متطابقة.";
  const progressText = gameWon
    ? "كل النرد الآن متطابق ومثبت."
    : `تم تثبيت ${heldCount} من أصل ${DICE_COUNT} نردات.`;
  const bestScoreText = bestScore === null ? "--" : bestScore;
  const bestScoreHint =
    bestScore === null
      ? "أول فوز لك سيُحفظ تلقائياً."
      : "محفوظة محلياً على هذا المتصفح.";

  return (
    <>
      <audio ref={musicRef} src="/music.mp3" loop preload="auto" />
      {gameWon ? (
        <Confetti recycle={false} numberOfPieces={260} gravity={0.14} />
      ) : null}

      <div className="app-shell" dir="rtl">
        <main className="game-card">
          <header className="hero">
            <div className="brand-badge">
              <img className="brand-logo" src="/logo.png" alt="شعار لعبة Tenzies" />
            </div>

            <div className="hero-copy">
              <p className="eyebrow">نسخة محسنة وجاهزة للنشر</p>
              <h1 className="brand-title">Tenzies</h1>
              <p className="instructions">
                لعبة نرد سريعة بإيقاع أنيق. اجمع نفس القيمة في كل القطع، ثبّت
                اختياراتك الذكية بين الرميات، وحاول الوصول لأفضل نتيجة ممكنة.
              </p>
            </div>

            <button
              type="button"
              className="secondary-button music-toggle"
              onClick={() => setMusicOn((currentValue) => !currentValue)}
              aria-pressed={musicOn}
            >
              {musicOn ? "إيقاف الموسيقى" : "تشغيل الموسيقى"}
            </button>
          </header>

          <section className="status-panel" aria-live="polite">
            <div>
              <p className="status-kicker">{gameWon ? "انتصار" : "تقدم الجولة"}</p>
              <h2>{statusTitle}</h2>
              <p>{statusMessage}</p>
            </div>

            <div
              className={
                gameWon ? "status-pill status-pill--success" : "status-pill"
              }
            >
              <span className="status-pill__dot" aria-hidden="true" />
              <span>{progressText}</span>
            </div>
          </section>

          <section className="stats-grid" aria-label="إحصاءات اللعبة">
            <article className="stat-card">
              <span className="stat-label">عدد الرميات</span>
              <strong className="stat-value">{rollCount}</strong>
              <span className="stat-hint">يزيد مع كل ضغطة على زر الرمي.</span>
            </article>

            <article className="stat-card">
              <span className="stat-label">النرد المثبّت</span>
              <strong className="stat-value">
                {heldCount}/{DICE_COUNT}
              </strong>
              <span className="stat-hint">اختر القطع التي تريد الحفاظ عليها.</span>
            </article>

            <article className="stat-card">
              <span className="stat-label">أفضل نتيجة</span>
              <strong className="stat-value">{bestScoreText}</strong>
              <span className="stat-hint">{bestScoreHint}</span>
            </article>
          </section>

          <section className="board-panel">
            <div className="board-heading">
              <div>
                <p className="eyebrow eyebrow--small">لوح اللعب</p>
                <h3>اختر النرد الذي تريد تثبيته</h3>
              </div>
              <p className="board-note">
                كل ضغطة على النرد تبدّل حالته بين التثبيت والتحرير.
              </p>
            </div>

            <div className="dice-grid">
              {dice.map((die, index) => (
                <Die
                  key={die.id}
                  id={die.id}
                  value={die.value}
                  isHeld={die.isHeld}
                  position={index + 1}
                  toggleHeld={toggleHeld}
                />
              ))}
            </div>
          </section>

          <div className="controls">
            <p className="tip">
              أفضل نتيجة تبقى محفوظة في المتصفح، لذلك يمكنك النشر مباشرة ومتابعة
              اللعب من أي جلسة جديدة على نفس الجهاز.
            </p>

            <button
              ref={primaryButtonRef}
              type="button"
              className="primary-button"
              onClick={rollDice}
            >
              {gameWon ? "ابدأ جولة جديدة" : "ارمِ النرد"}
            </button>
          </div>
        </main>
      </div>
    </>
  );
}
