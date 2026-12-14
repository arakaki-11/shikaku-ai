/* 資格AI模試 弱点診断 — 共通処理（モック） */

const STORE_KEY = "shikakuai.fp3.attempt";
const PAID_KEY = "shikakuai.fp3.paid";

const Store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
  remove(key) { localStorage.removeItem(key); },
};

function $(sel, root = document) { return root.querySelector(sel); }
function $all(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fieldById(id) { return FIELDS.find((f) => f.id === id); }

// 到達度（A〜E）
function gradeOf(rate) {
  if (rate >= 0.9) return "A";
  if (rate >= 0.75) return "B";
  if (rate >= 0.5) return "C";
  if (rate >= 0.25) return "D";
  return "E";
}

const GRADE_LABEL = {
  A: "合格圏・十分な実力",
  B: "合格圏・あと少し",
  C: "合格ライン付近",
  D: "要強化",
  E: "最優先で強化",
};

// 採点（AIは使わず、プログラムで判定）
function scoreAttempt(attempt) {
  const answers = attempt.answers || {};
  let correct = 0;
  const byField = FIELDS.map((f) => ({ ...f, correct: 0, total: 0 }));
  const details = QUESTIONS.map((q) => {
    const chosen = answers[q.id];
    const isCorrect = chosen === q.answer;
    if (isCorrect) correct++;
    const bf = byField.find((x) => x.id === q.field);
    bf.total++;
    if (isCorrect) bf.correct++;
    return { q, chosen, isCorrect, unanswered: chosen === undefined || chosen === null };
  });
  byField.forEach((f) => {
    f.rate = f.total ? f.correct / f.total : 0;
    f.grade = gradeOf(f.rate);
  });
  const total = QUESTIONS.length;
  const rate = correct / total;
  const score = Math.round(rate * EXAM.fullScore);
  return {
    correct, total, rate, score,
    gap: Math.max(0, EXAM.passScore - score),
    passed: score >= EXAM.passScore,
    byField, details,
  };
}

// デモ用：サンプル解答を作る（結果画面を直接見たい人向け）
function makeSampleAttempt() {
  const answers = {};
  // 正解・不正解が混ざるサンプル
  const wrongIds = [2, 4, 7, 9, 11, 12];
  QUESTIONS.forEach((q) => {
    if (wrongIds.includes(q.id)) {
      answers[q.id] = (q.answer + 1) % q.choices.length;
    } else {
      answers[q.id] = q.answer;
    }
  });
  const now = Date.now();
  return { answers, flagged: [], startedAt: now - 14 * 60 * 1000 - 32 * 1000, finishedAt: now, sample: true };
}

function formatDuration(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}分${String(s % 60).padStart(2, "0")}秒`;
}

// ヘッダーのメニュー（スマホ用）
document.addEventListener("DOMContentLoaded", () => {
  const btn = $(".menu-toggle");
  const nav = $(".site-nav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  }
});
