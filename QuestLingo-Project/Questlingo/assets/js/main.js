/**
 * QuestLingo - Điều hướng đa trang, Lộ trình sao thưởng, Âm thanh (Ngọc), 3 Mini-Game, Sổ Tay & BXH (Việt Anh, Thu)
 * Nhúng sau file questions.js trong index.html
 */
(function (root) {
  "use strict";

  /* ================================================================== *
   * PHẦN 1: MODULE ÂM THANH WEB AUDIO API & PHÁT ÂM (Ngọc)
   * ================================================================== */

  const MUTE_STORAGE_KEY = "questlingo_muted_v1";
  let audioCtx = null;
  let muted = false;

  try {
    muted = localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch (e) {
    muted = false;
  }

  function getAudioContext() {
    if (!audioCtx && typeof window !== "undefined") {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type, volume) {
    if (muted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }

      gain.gain.setValueAtTime(volume || 0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  const QuestLingoSound = {
    playClick: function () {
      playTone(620, 480, 0.06, "triangle", 0.08);
    },
    playCorrect: function () {
      playTone(523.25, 783.99, 0.18, "sine", 0.18);
    },
    playWrong: function () {
      playTone(300, 160, 0.22, "sawtooth", 0.12);
    },
    playComplete: function () {
      if (muted) return;
      playTone(523.25, 523.25, 0.12, "triangle", 0.16);
      setTimeout(function () { playTone(659.25, 659.25, 0.12, "triangle", 0.16); }, 110);
      setTimeout(function () { playTone(783.99, 1046.5, 0.28, "triangle", 0.18); }, 220);
    },
    speakWord: function (text, rate) {
      if (muted || typeof window === "undefined" || !("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "en-US";
        utter.rate = rate || 0.95;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    },
    isMuted: function () {
      return muted;
    },
    setMuted: function (value) {
      muted = Boolean(value);
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
      } catch (e) {}
      updateSoundButtonUI();
      return muted;
    },
    toggleMute: function () {
      const next = QuestLingoSound.setMuted(!muted);
      if (!next) QuestLingoSound.playClick();
      return next;
    }
  };

  function updateSoundButtonUI() {
    if (typeof document === "undefined") return;
    const btn = document.getElementById("sound-toggle-btn");
    const icon = document.getElementById("sound-icon");
    if (btn) {
      btn.classList.toggle("muted", muted);
      btn.setAttribute("aria-pressed", String(muted));
    }
    if (icon) {
      icon.className = muted ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high";
    }
  }

  root.QuestLingoSound = QuestLingoSound;

  /* ================================================================== *
   * PHẦN 2: QUẢN LÝ TRANG, LỘ TRÌNH SAO, SỔ TAY TỪ VỰNG & 3 MINI-GAME
   * ================================================================== */

  const STORAGE_KEYS = {
    PLAYER: "questlingo_player_v1",
    LEADERBOARD: "questlingo_leaderboard_v1",
    STATS: "questlingo_stats_v1",
    HISTORY: "questlingo_history_v1",
    NOTEBOOK: "questlingo_notebook_v1",
    ROADMAP: "questlingo_roadmap_v1"
  };

  const GAME_DURATION_SECONDS = 90;
  const COMBO_THRESHOLD = 3;
  const COMBO_BONUS = 5;

  const DEFAULT_LEADERBOARD = [
    { name: "Minh Anh", score: 125, bestCombo: 6, updatedAt: "2026-12-01" },
    { name: "Hoàng Nam", score: 105, bestCombo: 4, updatedAt: "2026-12-01" },
    { name: "Thảo Vy", score: 85, bestCombo: 3, updatedAt: "2026-12-01" }
  ];

  const state = {
    currentPage: "home",
    playerName: "",
    selectedLevel: "all",
    selectedDifficulty: "all",
    pendingGameId: 1,
    activeMode: null,
    flashcardOriginPage: "hub",
    pendingAction: null,
    questions: [],
    currentIndex: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    correctCount: 0,
    timeLeft: GAME_DURATION_SECONDS,
    timerId: null,
    isPlaying: false,
    answeredCurrent: false,
    memoryCards: [],
    memoryFlipped: [],
    memoryMatchedPairs: 0,
    memoryTotalPairs: 6,
    memoryMoves: 0,
    memoryLocked: false,
    flashcards: [],
    flashcardIndex: 0
  };

  const dom = {};

  function cacheDOM() {
    dom.logoHomeBtn = document.getElementById("logo-home-btn");
    dom.navLinks = document.querySelectorAll(".navbar .nav-link");
    dom.pageHome = document.getElementById("page-home");
    dom.pageHub = document.getElementById("page-hub");
    dom.pageNotebook = document.getElementById("page-notebook");
    dom.pageLeaderboard = document.getElementById("page-leaderboard");
    dom.heroExploreBtn = document.getElementById("hero-explore-btn");
    dom.highlightCards = document.querySelectorAll(".highlight-card");

    dom.notebookCountNav = document.getElementById("notebook-count-nav");
    dom.currentPlayerName = document.getElementById("current-player-name");
    dom.changePlayerBtn = document.getElementById("change-player-btn");
    dom.streakCount = document.getElementById("streak-count");
    dom.totalStars = document.getElementById("total-stars");
    dom.soundToggleBtn = document.getElementById("sound-toggle-btn");

    dom.roadmapCompletedText = document.getElementById("roadmap-completed-text");
    dom.roadmapStarsEarned = document.getElementById("roadmap-stars-earned");
    dom.roadmapBarFill = document.getElementById("roadmap-bar-fill");
    dom.cardStars1 = document.getElementById("card-stars-1");
    dom.cardStars2 = document.getElementById("card-stars-2");
    dom.cardStars3 = document.getElementById("card-stars-3");
    dom.cardStars4 = document.getElementById("card-stars-4");

    dom.openTheoryBtn = document.getElementById("open-theory-btn");
    dom.openFlashcardBtn = document.getElementById("open-flashcard-btn");
    dom.levelFilterBtns = document.querySelectorAll(".level-filter-btn");
    dom.difficultyFilterBtns = document.querySelectorAll(".difficulty-filter-btn");

    dom.theoryModal = document.getElementById("theory-modal");
    dom.closeTheoryBtn = document.getElementById("close-theory-btn");
    dom.theoryModalTitle = document.getElementById("theory-modal-title");
    dom.theoryIntroText = document.getElementById("theory-intro-text");
    dom.theoryList = document.getElementById("theory-list");
    dom.theoryStartQuizBtn = document.getElementById("theory-start-quiz-btn");

    dom.activeGameSection = document.getElementById("active-game-section");
    dom.backToHubBtn = document.getElementById("back-to-hub");
    dom.questionProgress = document.getElementById("question-progress");
    dom.timerDisplay = document.getElementById("timer-display");
    dom.timerValue = document.getElementById("timer-value");

    dom.gameBox = document.getElementById("game-box");
    dom.levelBadge = document.getElementById("level-badge");
    dom.comboValue = document.getElementById("combo-value");
    dom.scoreValue = document.getElementById("score-value");
    dom.imageBox = document.querySelector(".game-image-box");
    dom.quizImage = document.getElementById("quiz-image");
    dom.listeningControls = document.getElementById("listening-controls");
    dom.speakBtn = document.getElementById("speak-btn");
    dom.speakSlowBtn = document.getElementById("speak-slow-btn");
    dom.questionText = document.getElementById("question-text");
    dom.optionBtns = document.querySelectorAll("#options-list .option-btn");
    dom.shortcutHint = document.getElementById("shortcut-hint");
    dom.explanationBox = document.getElementById("explanation-box");
    dom.explanationText = document.getElementById("explanation-text");
    dom.saveWordBtn = document.getElementById("save-word-btn");
    dom.skipBtn = document.getElementById("skip-btn");
    dom.nextBtn = document.getElementById("next-btn");
    dom.submitGameBtn = document.getElementById("submit-game-btn");

    dom.memoryBox = document.getElementById("memory-box");
    dom.memoryBoard = document.getElementById("memory-board");
    dom.memoryMatchedCount = document.getElementById("memory-matched-count");
    dom.memoryMovesCount = document.getElementById("memory-moves-count");
    dom.memoryScoreValue = document.getElementById("memory-score-value");
    dom.restartMemoryBtn = document.getElementById("restart-memory-btn");
    dom.submitMemoryBtn = document.getElementById("submit-memory-btn");

    dom.flashcardBox = document.getElementById("flashcard-box");
    dom.flashcardLevelBadge = document.getElementById("flashcard-level-badge");
    dom.flashcardProgress = document.getElementById("flashcard-progress");
    dom.flashcardCard = document.getElementById("flashcard-card");
    dom.fcDifficultyTag = document.getElementById("fc-difficulty-tag");
    dom.fcFrontWord = document.getElementById("fc-front-word");
    dom.fcBackMeaning = document.getElementById("fc-back-meaning");
    dom.fcBackExplain = document.getElementById("fc-back-explain");
    dom.fcPrevBtn = document.getElementById("fc-prev-btn");
    dom.fcSpeakBtn = document.getElementById("fc-speak-btn");
    dom.fcFlipBtn = document.getElementById("fc-flip-btn");
    dom.fcNextBtn = document.getElementById("fc-next-btn");

    dom.trapBox = document.getElementById("trap-box");
    dom.trapStageValue = document.getElementById("trap-stage-value");
    dom.trapLivesValue = document.getElementById("trap-lives-value");
    dom.trapScoreValue = document.getElementById("trap-score-value");
    dom.trapCanvas = document.getElementById("trap-canvas");
    dom.trapQuizOverlay = document.getElementById("trap-quiz-overlay");
    dom.trapQuizTimer = document.getElementById("trap-quiz-timer");
    dom.trapQText = document.getElementById("trap-q-text");
    dom.trapOptionsList = document.getElementById("trap-options-list");
    dom.trapQExplain = document.getElementById("trap-q-explain");
    dom.trapContinueBtn = document.getElementById("trap-continue-btn");
    dom.trapLeftBtn = document.getElementById("trap-left-btn");
    dom.trapJumpBtn = document.getElementById("trap-jump-btn");
    dom.trapRightBtn = document.getElementById("trap-right-btn");
    dom.trapRestartBtn = document.getElementById("trap-restart-btn");
    dom.trapSubmitBtn = document.getElementById("trap-submit-btn");

    dom.notebookSearchInput = document.getElementById("notebook-search-input");
    dom.notebookTotalCount = document.getElementById("notebook-total-count");
    dom.notebookList = document.getElementById("notebook-list");
    dom.reviewNotebookBtn = document.getElementById("review-notebook-btn");
    dom.clearNotebookBtn = document.getElementById("clear-notebook-btn");

    dom.leaderboardBody = document.getElementById("leaderboard-body");
    dom.resetLeaderboardBtn = document.getElementById("reset-leaderboard-btn");
    dom.historyList = document.getElementById("history-list");

    dom.playerModal = document.getElementById("player-modal");
    dom.playerNameInput = document.getElementById("player-name-input");
    dom.playerErrorMsg = document.getElementById("player-error-msg");
    dom.startPlayerBtn = document.getElementById("start-player-btn");
    dom.closePlayerModalBtn = document.getElementById("close-player-modal-btn");

    dom.resultModal = document.getElementById("result-modal");
    dom.resultStarsDisplay = document.getElementById("result-stars-display");
    dom.resultTitle = document.getElementById("result-title");
    dom.resultMessage = document.getElementById("result-message");
    dom.finalScore = document.getElementById("final-score");
    dom.correctCount = document.getElementById("correct-count");
    dom.bestCombo = document.getElementById("best-combo");
    dom.playAgainBtn = document.getElementById("play-again-btn");
    dom.openNotebookResultBtn = document.getElementById("open-notebook-result-btn");
    dom.resultBackHubBtn = document.getElementById("result-back-hub-btn");
  }

  /* ------------------------------------------------------------------ *
   * LỘ TRÌNH HỌC & HỆ THỐNG SAO ĐÁNH GIÁ (1-3 SAO)
   * ------------------------------------------------------------------ */

  function formatStars(count) {
    let out = "";
    for (let i = 0; i < 3; i++) {
      out += i < count ? "★" : "☆";
    }
    return out;
  }

  function calculateStars(correct, total) {
    if (!total || correct <= 0) return 0;
    const ratio = correct / total;
    if (ratio >= 0.85) return 3;
    if (ratio >= 0.6) return 2;
    if (ratio >= 0.3) return 1;
    return 0;
  }

  function getRoadmapProgress() {
    let data = { game1: 0, game2: 0, game3: 0, game4: 0 };
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ROADMAP);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed) data = Object.assign(data, parsed);
      }
    } catch (e) {}
    return data;
  }

  function saveRoadmapStars(gameKey, stars) {
    const data = getRoadmapProgress();
    if (stars > (data[gameKey] || 0)) {
      data[gameKey] = stars;
      try {
        localStorage.setItem(STORAGE_KEYS.ROADMAP, JSON.stringify(data));
      } catch (e) {}
    }
    renderRoadmapProgress();
  }

  function renderRoadmapProgress() {
    const data = getRoadmapProgress();
    const s1 = data.game1 || 0;
    const s2 = data.game2 || 0;
    const s3 = data.game3 || 0;
    const s4 = data.game4 || 0;

    if (dom.cardStars1) dom.cardStars1.textContent = formatStars(s1);
    if (dom.cardStars2) dom.cardStars2.textContent = formatStars(s2);
    if (dom.cardStars3) dom.cardStars3.textContent = formatStars(s3);
    if (dom.cardStars4) dom.cardStars4.textContent = formatStars(s4);

    const completed = (s1 > 0 ? 1 : 0) + (s2 > 0 ? 1 : 0) + (s3 > 0 ? 1 : 0) + (s4 > 0 ? 1 : 0);
    const totalStars = s1 + s2 + s3 + s4;
    const percent = Math.round((completed / 4) * 100);

    if (dom.roadmapCompletedText) dom.roadmapCompletedText.textContent = completed + "/4 chặng";
    if (dom.roadmapStarsEarned) dom.roadmapStarsEarned.textContent = totalStars;
    if (dom.roadmapBarFill) dom.roadmapBarFill.style.width = percent + "%";
  }

  /* ------------------------------------------------------------------ *
   * MODAL LÝ THUYẾT NHANH (Trước khi vào bài tập)
   * ------------------------------------------------------------------ */

  function openTheoryModal(gameId) {
    if (!dom.theoryModal || !root.QuestLingoQuestions) return;
    QuestLingoSound.playClick();
    const targetGame = gameId || 1;
    state.pendingGameId = targetGame;

    const levelText = state.selectedLevel === "all" ? "A0–B2" : "Cấp độ " + state.selectedLevel;
    const tipsData = root.QuestLingoQuestions.getGameQuickTips(targetGame, {
      level: state.selectedLevel,
      difficulty: state.selectedDifficulty
    });

    if (dom.theoryModalTitle) {
      dom.theoryModalTitle.innerHTML = "";
      const icon = document.createElement("i");
      icon.className = "fa-solid fa-book-open";
      dom.theoryModalTitle.appendChild(icon);
      dom.theoryModalTitle.appendChild(document.createTextNode(" " + tipsData.title + " (" + levelText + ")"));
    }
    if (dom.theoryIntroText) {
      dom.theoryIntroText.textContent = tipsData.subtitle;
    }

    dom.theoryList.innerHTML = "";
    tipsData.items.forEach(function (item) {
      const div = document.createElement("div");
      div.className = "theory-item";

      const top = document.createElement("div");
      top.className = "theory-item-top";
      const strong = document.createElement("strong");
      strong.textContent = item.heading;
      const badge = document.createElement("span");
      badge.className = "theory-badge";
      badge.textContent = item.badge;
      top.appendChild(strong);
      top.appendChild(badge);

      const note = document.createElement("div");
      note.textContent = item.note;

      div.appendChild(top);
      div.appendChild(note);

      if (item.example) {
        const ex = document.createElement("div");
        ex.className = "theory-example";
        ex.textContent = "Ví dụ: " + item.example;
        div.appendChild(ex);
      }

      dom.theoryList.appendChild(div);
    });

    dom.theoryModal.style.display = "flex";
  }

  function closeTheoryModal() {
    if (dom.theoryModal) dom.theoryModal.style.display = "none";
  }

  /* ------------------------------------------------------------------ *
   * ĐIỀU HƯỚNG CÁC TRANG RIÊNG (HOME / HUB / NOTEBOOK / LEADERBOARD)
   * ------------------------------------------------------------------ */

  function navigateToPage(page) {
    stopTimer();
    stopTrapGame();
    state.isPlaying = false;
    state.activeMode = null;
    state.currentPage = page;

    if (dom.resultModal) dom.resultModal.style.display = "none";
    if (dom.activeGameSection) dom.activeGameSection.style.display = "none";

    dom.pageHome.style.display = page === "home" ? "block" : "none";
    dom.pageHub.style.display = page === "hub" ? "block" : "none";
    dom.pageNotebook.style.display = page === "notebook" ? "block" : "none";
    dom.pageLeaderboard.style.display = page === "leaderboard" ? "block" : "none";

    dom.navLinks.forEach(function (link) {
      link.classList.toggle("active", link.dataset.page === page);
    });

    if (page === "hub") renderRoadmapProgress();
    if (page === "notebook") renderNotebook();
    if (page === "leaderboard") {
      renderLeaderboard();
      renderHistory();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ------------------------------------------------------------------ *
   * SỔ TAY TỪ VỰNG (Tự động lưu khi chơi & Ôn tập bất cứ lúc nào)
   * ------------------------------------------------------------------ */

  function getNotebookWords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NOTEBOOK);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveNotebookWords(list) {
    try {
      localStorage.setItem(STORAGE_KEYS.NOTEBOOK, JSON.stringify(list));
    } catch (e) {}
    updateNotebookBadges(list.length);
  }

  function updateNotebookBadges(count) {
    const total = typeof count === "number" ? count : getNotebookWords().length;
    if (dom.notebookCountNav) dom.notebookCountNav.textContent = total;
    if (dom.notebookTotalCount) dom.notebookTotalCount.textContent = total;
  }

  function addWordToNotebook(entry) {
    if (!entry || !entry.word) return false;
    const list = getNotebookWords();
    const exists = list.some(function (item) {
      return item.word.toLowerCase() === entry.word.toLowerCase();
    });
    if (exists) return false;

    list.unshift({
      id: entry.id || entry.word.toLowerCase(),
      word: entry.word,
      meaning: entry.meaning || "",
      difficultyLabel: entry.difficultyLabel || "Cơ bản",
      explanation: entry.explanation || "",
      savedAt: getTodayString()
    });
    saveNotebookWords(list);
    return true;
  }

  function removeWordFromNotebook(wordText) {
    const list = getNotebookWords().filter(function (item) {
      return item.word.toLowerCase() !== wordText.toLowerCase();
    });
    saveNotebookWords(list);
    renderNotebook();
  }

  function renderNotebook() {
    if (!dom.notebookList) return;
    const allWords = getNotebookWords();
    updateNotebookBadges(allWords.length);

    const keyword = (dom.notebookSearchInput ? dom.notebookSearchInput.value : "").trim().toLowerCase();
    const filtered = keyword
      ? allWords.filter(function (item) {
          return (
            item.word.toLowerCase().includes(keyword) ||
            item.meaning.toLowerCase().includes(keyword)
          );
        })
      : allWords;

    dom.notebookList.innerHTML = "";
    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "notebook-empty";
      empty.textContent = allWords.length
        ? "Không tìm thấy từ vựng khớp với từ khóa."
        : "Sổ tay của bạn đang trống. Hãy chơi bất kỳ mini-game nào để hệ thống tự động lưu từ vựng vào đây!";
      dom.notebookList.appendChild(empty);
      return;
    }

    filtered.forEach(function (item) {
      const card = document.createElement("div");
      card.className = "notebook-card";

      const top = document.createElement("div");
      top.className = "notebook-card-top";
      const wordEl = document.createElement("span");
      wordEl.className = "notebook-word";
      wordEl.textContent = item.word;
      const tagEl = document.createElement("span");
      tagEl.className = "fc-tag";
      tagEl.textContent = item.difficultyLabel;
      top.appendChild(wordEl);
      top.appendChild(tagEl);

      const meaningEl = document.createElement("div");
      meaningEl.className = "notebook-meaning";
      meaningEl.textContent = item.meaning;

      const explainEl = document.createElement("p");
      explainEl.className = "notebook-explain";
      explainEl.textContent = item.explanation;

      const actions = document.createElement("div");
      actions.className = "notebook-card-actions";

      const speakBtn = document.createElement("button");
      speakBtn.type = "button";
      speakBtn.className = "icon-btn";
      speakBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> Nghe';
      speakBtn.addEventListener("click", function () {
        QuestLingoSound.speakWord(item.word, 0.9);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "icon-btn";
      delBtn.textContent = "Xóa";
      delBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        removeWordFromNotebook(item.word);
      });

      actions.appendChild(speakBtn);
      actions.appendChild(delBtn);

      card.appendChild(top);
      card.appendChild(meaningEl);
      card.appendChild(explainEl);
      card.appendChild(actions);
      dom.notebookList.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------ *
   * LOCALSTORAGE: NGƯỜI CHƠI, STREAK, LỊCH SỬ & BẢNG XẾP HẠNG
   * ------------------------------------------------------------------ */

  function getTodayString() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadPlayerName() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PLAYER);
      state.playerName = saved ? saved.trim() : "";
    } catch (e) {
      state.playerName = "";
    }
    if (dom.currentPlayerName) {
      dom.currentPlayerName.textContent = state.playerName || "Khách";
    }
  }

  function savePlayerName(name) {
    state.playerName = name.trim();
    try {
      localStorage.setItem(STORAGE_KEYS.PLAYER, state.playerName);
    } catch (e) {}
    if (dom.currentPlayerName) {
      dom.currentPlayerName.textContent = state.playerName || "Khách";
    }
  }

  function updateDailyStreakAndLoadStats() {
    const today = getTodayString();
    let stats = { streak: 1, totalScore: 0, lastVisit: today };
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STATS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.totalScore === "number") {
          stats = parsed;
          if (parsed.lastVisit && parsed.lastVisit !== today) {
            const diffDays = Math.round(
              (new Date(today) - new Date(parsed.lastVisit)) / 86400000
            );
            stats.streak = diffDays === 1 ? (parsed.streak || 1) + 1 : 1;
            stats.lastVisit = today;
          }
        }
      }
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch (e) {}
    if (dom.streakCount) dom.streakCount.textContent = stats.streak || 1;
    if (dom.totalStars) dom.totalStars.textContent = stats.totalScore || 0;
    return stats;
  }

  function addTotalScoreStats(earnedScore) {
    const stats = updateDailyStreakAndLoadStats();
    stats.totalScore = (stats.totalScore || 0) + earnedScore;
    try {
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
    } catch (e) {}
    if (dom.totalStars) dom.totalStars.textContent = stats.totalScore;
  }

  function getLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LEADERBOARD);
      if (!raw) {
        localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(DEFAULT_LEADERBOARD));
        return DEFAULT_LEADERBOARD.slice();
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_LEADERBOARD.slice();
    } catch (e) {
      return DEFAULT_LEADERBOARD.slice();
    }
  }

  function saveScoreToLeaderboard(playerName, newScore, newBestCombo) {
    const name = (playerName || "Khách").trim();
    const list = getLeaderboard();
    const existingIndex = list.findIndex(function (item) {
      return item.name.toLowerCase() === name.toLowerCase();
    });

    const today = getTodayString();
    if (existingIndex >= 0) {
      if (newScore > list[existingIndex].score) {
        list[existingIndex].score = newScore;
        list[existingIndex].updatedAt = today;
      }
      if (newBestCombo > (list[existingIndex].bestCombo || 0)) {
        list[existingIndex].bestCombo = newBestCombo;
      }
    } else {
      list.push({ name: name, score: newScore, bestCombo: newBestCombo, updatedAt: today });
    }

    list.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return (b.bestCombo || 0) - (a.bestCombo || 0);
    });

    const topList = list.slice(0, 10);
    try {
      localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(topList));
    } catch (e) {}
    renderLeaderboard();
  }

  function renderLeaderboard() {
    if (!dom.leaderboardBody) return;
    const list = getLeaderboard();
    dom.leaderboardBody.innerHTML = "";

    list.forEach(function (entry, index) {
      const tr = document.createElement("tr");
      const rankTd = document.createElement("td");
      const nameTd = document.createElement("td");
      const scoreTd = document.createElement("td");
      const comboTd = document.createElement("td");

      rankTd.textContent = "#" + (index + 1);
      nameTd.textContent = entry.name;
      scoreTd.textContent = entry.score + " điểm";
      comboTd.textContent = "x" + (entry.bestCombo || 0);

      tr.appendChild(rankTd);
      tr.appendChild(nameTd);
      tr.appendChild(scoreTd);
      tr.appendChild(comboTd);
      dom.leaderboardBody.appendChild(tr);
    });
  }

  function resetLeaderboard() {
    if (!confirm("Đưa Bảng Xếp Hạng và lịch sử chơi về trạng thái mẫu ban đầu?")) return;
    QuestLingoSound.playClick();
    try {
      localStorage.setItem(STORAGE_KEYS.LEADERBOARD, JSON.stringify(DEFAULT_LEADERBOARD));
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
    } catch (e) {}
    renderLeaderboard();
    renderHistory();
  }

  function savePlayHistory(playerName, gameTitle, score) {
    let history = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (raw) history = JSON.parse(raw) || [];
    } catch (e) {}
    const timeStr = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    history.unshift({
      name: playerName,
      game: gameTitle,
      score: score,
      time: timeStr + " • " + getTodayString()
    });
    history = history.slice(0, 5);
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch (e) {}
    renderHistory();
  }

  function renderHistory() {
    if (!dom.historyList) return;
    let history = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (raw) history = JSON.parse(raw) || [];
    } catch (e) {}

    dom.historyList.innerHTML = "";
    if (!history.length) {
      const li = document.createElement("li");
      li.className = "history-empty";
      li.textContent = "Chưa có lượt chơi nào trong phiên này.";
      dom.historyList.appendChild(li);
      return;
    }

    history.forEach(function (item) {
      const li = document.createElement("li");
      const left = document.createElement("span");
      const right = document.createElement("strong");
      left.textContent = item.name + " — " + item.game + " (" + item.time + ")";
      right.textContent = item.score + " điểm";
      li.appendChild(left);
      li.appendChild(right);
      dom.historyList.appendChild(li);
    });
  }

  /* ------------------------------------------------------------------ *
   * MODAL ĐĂNG NHẬP / ĐỔI TÊN NGƯỜI CHƠI
   * ------------------------------------------------------------------ */

  function openPlayerModal(pendingFn) {
    state.pendingAction = typeof pendingFn === "function" ? pendingFn : null;
    if (!dom.playerModal) return;
    dom.playerNameInput.value = state.playerName || "";
    dom.playerErrorMsg.style.display = "none";
    dom.playerModal.style.display = "flex";
    setTimeout(function () {
      dom.playerNameInput.focus();
    }, 50);
  }

  function closePlayerModal() {
    if (dom.playerModal) dom.playerModal.style.display = "none";
    state.pendingAction = null;
  }

  function handleSavePlayer() {
    const val = dom.playerNameInput.value.trim();
    if (!val) {
      dom.playerErrorMsg.style.display = "block";
      return;
    }
    QuestLingoSound.playClick();
    savePlayerName(val);
    const nextAction = state.pendingAction;
    closePlayerModal();
    if (nextAction) nextAction();
  }

  /* ------------------------------------------------------------------ *
   * QUẢN LÝ MÀN CHƠI & BỘ ĐẾM THỜI GIAN
   * ------------------------------------------------------------------ */

  function hideAllPages() {
    dom.pageHome.style.display = "none";
    dom.pageHub.style.display = "none";
    dom.pageNotebook.style.display = "none";
    dom.pageLeaderboard.style.display = "none";
  }

  function showOnlyPanel(panel) {
    dom.gameBox.style.display = panel === "quiz" ? "block" : "none";
    dom.memoryBox.style.display = panel === "memory" ? "block" : "none";
    dom.flashcardBox.style.display = panel === "flashcard" ? "block" : "none";
    if (dom.trapBox) dom.trapBox.style.display = panel === "trap" ? "block" : "none";
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimerUI() {
    if (dom.timerValue) dom.timerValue.textContent = state.timeLeft;
    if (dom.timerDisplay) {
      dom.timerDisplay.classList.toggle("timer-warning", state.timeLeft <= 15);
    }
  }

  function startTimer(onTimeout) {
    stopTimer();
    state.timeLeft = GAME_DURATION_SECONDS;
    updateTimerUI();
    dom.timerDisplay.style.display = "inline-block";

    state.timerId = setInterval(function () {
      state.timeLeft--;
      updateTimerUI();
      if (state.timeLeft <= 0) {
        stopTimer();
        onTimeout();
      }
    }, 1000);
  }

  /* ------------------------------------------------------------------ *
   * GAME 1 (TRẮC NGHIỆM TỪ VỰNG) & GAME 3 (NGHE HIỂU)
   * ------------------------------------------------------------------ */

  function updateQuizHeaderUI() {
    const total = state.questions.length;
    if (dom.questionProgress) {
      dom.questionProgress.textContent = "Câu " + (state.currentIndex + 1) + "/" + total;
    }
    if (dom.scoreValue) dom.scoreValue.textContent = state.score;
    if (dom.comboValue) dom.comboValue.textContent = state.combo;
  }

  function startQuizMode(mode) {
    if (!root.QuestLingoQuestions) return;

    state.activeMode = mode;
    state.questions =
      mode === "listening3"
        ? root.QuestLingoQuestions.getListeningQuestions({
            level: state.selectedLevel,
            difficulty: state.selectedDifficulty,
            limit: 10
          })
        : root.QuestLingoQuestions.buildQuizSet({
            level: state.selectedLevel,
            difficulty: state.selectedDifficulty,
            limit: 10
          });

    state.currentIndex = 0;
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.correctCount = 0;
    state.isPlaying = true;
    state.answeredCurrent = false;

    dom.resultModal.style.display = "none";
    hideAllPages();
    dom.activeGameSection.style.display = "flex";
    showOnlyPanel("quiz");

    dom.listeningControls.style.display = mode === "listening3" ? "flex" : "none";
    dom.shortcutHint.style.display = "block";

    updateQuizHeaderUI();
    renderQuizQuestion();
    startTimer(function () {
      finishQuizGame("Hết giờ!", "Thời gian làm bài 90 giây đã kết thúc.");
    });
  }

  function updateSaveWordButtonState(wordText) {
    if (!dom.saveWordBtn) return;
    const saved = getNotebookWords().some(function (w) {
      return w.word.toLowerCase() === String(wordText || "").toLowerCase();
    });
    dom.saveWordBtn.classList.toggle("saved", saved);
    dom.saveWordBtn.innerHTML = saved
      ? '<i class="fa-solid fa-bookmark"></i> Đã lưu vào sổ tay'
      : '<i class="fa-regular fa-bookmark"></i> Lưu vào sổ tay';
  }

  function renderQuizQuestion() {
    const q = state.questions[state.currentIndex];
    if (!q) return;

    state.answeredCurrent = false;
    updateQuizHeaderUI();

    dom.levelBadge.textContent =
      (state.activeMode === "listening3" ? "Nghe hiểu • " : "Từ vựng • ") +
      q.level + " (" + q.difficultyLabel + ")";
    dom.questionText.textContent = q.question;

    if (q.image || q.fallbackImage) {
      dom.quizImage.onerror = function () {
        if (q.fallbackImage && dom.quizImage.src !== q.fallbackImage) {
          dom.quizImage.src = q.fallbackImage;
        } else {
          dom.imageBox.style.display = "none";
        }
      };
      dom.quizImage.src = q.image || q.fallbackImage;
      dom.imageBox.style.display = "flex";
    } else {
      dom.imageBox.style.display = "none";
    }

    if (state.activeMode === "listening3" && q.speakText) {
      setTimeout(function () {
        QuestLingoSound.speakWord(q.speakText, 0.95);
      }, 250);
    }

    dom.explanationBox.style.display = "none";
    dom.skipBtn.style.display = "inline-block";
    dom.nextBtn.style.display = "none";
    dom.nextBtn.textContent =
      state.currentIndex === state.questions.length - 1 ? "Xem kết quả" : "Câu tiếp theo";

    const shuffledOptions = root.QuestLingoQuestions.shuffleQuestions(q.options);
    const labels = ["A", "B", "C", "D"];

    dom.optionBtns.forEach(function (btn, idx) {
      const optionText = shuffledOptions[idx] || "";
      btn.textContent = labels[idx] + ". " + optionText;
      btn.dataset.value = optionText;
      btn.classList.remove("correct", "wrong");
      btn.disabled = !optionText;
      btn.onclick = function () {
        handleSelectQuizOption(btn, optionText);
      };
    });
  }

  function handleSelectQuizOption(clickedBtn, selectedOption) {
    if (!state.isPlaying || state.answeredCurrent) return;
    state.answeredCurrent = true;

    const q = state.questions[state.currentIndex];
    const check = root.QuestLingoQuestions.checkAnswer(q, selectedOption);

    dom.optionBtns.forEach(function (btn) {
      btn.disabled = true;
      if (
        String(btn.dataset.value || "").trim().toLowerCase() ===
        String(check.correctAnswer || "").trim().toLowerCase()
      ) {
        btn.classList.add("correct");
      }
    });

    if (check.isCorrect) {
      state.combo++;
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      state.correctCount++;
      const bonus = state.combo >= COMBO_THRESHOLD ? COMBO_BONUS : 0;
      state.score += check.points + bonus;
      QuestLingoSound.playCorrect();
    } else {
      state.combo = 0;
      clickedBtn.classList.add("wrong");
      QuestLingoSound.playWrong();
    }

    if (q.word) {
      addWordToNotebook({
        id: q.id,
        word: q.word,
        meaning: q.meaning,
        difficultyLabel: q.difficultyLabel,
        explanation: q.explanation
      });
      updateSaveWordButtonState(q.word);
    }

    updateQuizHeaderUI();
    dom.explanationText.textContent = check.explanation;
    dom.explanationBox.style.display = "block";
    dom.skipBtn.style.display = "none";
    dom.nextBtn.style.display = "inline-block";
  }

  function goToNextQuizQuestion() {
    if (!state.isPlaying) return;
    QuestLingoSound.playClick();
    state.currentIndex++;
    if (state.currentIndex < state.questions.length) {
      renderQuizQuestion();
    } else {
      finishQuizGame("Hoàn thành thử thách!", "Từ vựng vừa chơi đã được tự động lưu vào Sổ Tay để bạn ôn lại.");
    }
  }

  function finishQuizGame(titleText, messageText) {
    if (!state.isPlaying) return;
    state.isPlaying = false;
    stopTimer();
    QuestLingoSound.playComplete();

    const player = state.playerName || "Khách";
    const gameLabel = state.activeMode === "listening3" ? "Thử Thách Nghe Hiểu" : "Thử Thách Từ Vựng";
    const stars = calculateStars(state.correctCount, state.questions.length);

    saveRoadmapStars(state.activeMode === "listening3" ? "game3" : "game1", stars);
    saveScoreToLeaderboard(player, state.score, state.bestCombo);
    addTotalScoreStats(state.score);
    savePlayHistory(player, gameLabel, state.score);

    dom.resultStarsDisplay.textContent = formatStars(stars);
    dom.resultTitle.textContent = titleText;
    dom.resultMessage.textContent = messageText;
    dom.finalScore.textContent = state.score + " điểm";
    dom.correctCount.textContent = state.correctCount + "/" + state.questions.length;
    dom.bestCombo.textContent = "x" + state.bestCombo;
    dom.resultModal.style.display = "flex";
  }

  /* ------------------------------------------------------------------ *
   * GAME 2: LẬT THẺ TRÍ NHỚ (MEMORY MATCH)
   * ------------------------------------------------------------------ */

  function startMemoryGame() {
    if (!root.QuestLingoQuestions) return;

    state.activeMode = "memory2";
    state.isPlaying = true;
    state.score = 0;
    state.combo = 0;
    state.bestCombo = 0;
    state.memoryMatchedPairs = 0;
    state.memoryMoves = 0;
    state.memoryFlipped = [];
    state.memoryLocked = false;

    const pairs = root.QuestLingoQuestions.getMemoryPairs(state.memoryTotalPairs, { level: state.selectedLevel, difficulty: state.selectedDifficulty });
    const cards = [];
    pairs.forEach(function (p) {
      cards.push({ pairId: p.pairId, text: p.word, meta: p, matched: false });
      cards.push({ pairId: p.pairId, text: p.meaning, meta: p, matched: false });
    });
    state.memoryCards = root.QuestLingoQuestions.shuffleQuestions(cards);

    dom.resultModal.style.display = "none";
    hideAllPages();
    dom.activeGameSection.style.display = "flex";
    showOnlyPanel("memory");

    dom.questionProgress.textContent = "Lật Thẻ Trí Nhớ";
    updateMemoryHeaderUI();
    renderMemoryBoard();

    startTimer(function () {
      finishMemoryGame("Hết giờ!", "Thời gian 90 giây đã kết thúc.");
    });
  }

  function updateMemoryHeaderUI() {
    dom.memoryMatchedCount.textContent = state.memoryMatchedPairs;
    dom.memoryMovesCount.textContent = state.memoryMoves;
    dom.memoryScoreValue.textContent = state.score;
  }

  function renderMemoryBoard() {
    dom.memoryBoard.innerHTML = "";
    state.memoryCards.forEach(function (card, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "memory-card";
      btn.textContent = "?";
      btn.dataset.index = index;
      btn.addEventListener("click", function () {
        handleFlipMemoryCard(index, btn);
      });
      dom.memoryBoard.appendChild(btn);
    });
  }

  function handleFlipMemoryCard(index, btn) {
    if (!state.isPlaying || state.memoryLocked) return;
    const card = state.memoryCards[index];
    if (!card || card.matched) return;
    if (state.memoryFlipped.some(function (f) { return f.index === index; })) return;

    QuestLingoSound.playClick();
    btn.classList.add("flipped");
    btn.textContent = card.text;
    state.memoryFlipped.push({ index: index, btn: btn, card: card });

    if (state.memoryFlipped.length === 2) {
      state.memoryMoves++;
      state.memoryLocked = true;
      const first = state.memoryFlipped[0];
      const second = state.memoryFlipped[1];

      if (first.card.pairId === second.card.pairId) {
        first.card.matched = true;
        second.card.matched = true;
        first.btn.classList.add("matched");
        second.btn.classList.add("matched");
        state.memoryMatchedPairs++;
        state.combo++;
        if (state.combo > state.bestCombo) state.bestCombo = state.combo;
        state.score += 15 + (state.combo >= COMBO_THRESHOLD ? COMBO_BONUS : 0);
        QuestLingoSound.playCorrect();

        if (first.card.meta) {
          addWordToNotebook({
            id: first.card.meta.pairId,
            word: first.card.meta.word,
            meaning: first.card.meta.meaning,
            difficultyLabel: first.card.meta.difficultyLabel,
            explanation: first.card.meta.explanation
          });
        }

        state.memoryFlipped = [];
        state.memoryLocked = false;
        updateMemoryHeaderUI();

        if (state.memoryMatchedPairs === state.memoryTotalPairs) {
          setTimeout(function () {
            finishMemoryGame("Xuất sắc!", "Các cặp từ vừa ghép đã được lưu vào Sổ Tay.");
          }, 450);
        }
      } else {
        state.combo = 0;
        QuestLingoSound.playWrong();
        updateMemoryHeaderUI();
        setTimeout(function () {
          first.btn.classList.remove("flipped");
          second.btn.classList.remove("flipped");
          first.btn.textContent = "?";
          second.btn.textContent = "?";
          state.memoryFlipped = [];
          state.memoryLocked = false;
        }, 700);
      }
    }
  }

  function finishMemoryGame(titleText, messageText) {
    if (!state.isPlaying) return;
    state.isPlaying = false;
    stopTimer();
    QuestLingoSound.playComplete();

    const player = state.playerName || "Khách";
    const stars = calculateStars(state.memoryMatchedPairs, state.memoryTotalPairs);

    saveRoadmapStars("game2", stars);
    saveScoreToLeaderboard(player, state.score, state.bestCombo);
    addTotalScoreStats(state.score);
    savePlayHistory(player, "Lật Thẻ Trí Nhớ", state.score);

    dom.resultStarsDisplay.textContent = formatStars(stars);
    dom.resultTitle.textContent = titleText;
    dom.resultMessage.textContent = messageText;
    dom.finalScore.textContent = state.score + " điểm";
    dom.correctCount.textContent = state.memoryMatchedPairs + "/" + state.memoryTotalPairs + " cặp";
    dom.bestCombo.textContent = "x" + state.bestCombo;
    dom.resultModal.style.display = "flex";
  }

  /* ------------------------------------------------------------------ *
   * CHẾ ĐỘ ÔN TẬP FLASHCARD (KHO GAME HOẶC SỔ TAY TỪ VỰNG)
   * ------------------------------------------------------------------ */

  function startFlashcardMode(fromNotebook) {
    if (!root.QuestLingoQuestions) return;

    let cards;
    if (fromNotebook) {
      cards = getNotebookWords();
      if (!cards.length) {
        alert("Sổ tay của bạn đang trống. Hãy chơi một lượt game để lưu từ vựng trước nhé!");
        return;
      }
      state.flashcardOriginPage = "notebook";
      dom.flashcardLevelBadge.textContent = "Ôn tập Sổ Tay Từ Vựng";
    } else {
      cards = root.QuestLingoQuestions.getFlashcards({ level: state.selectedLevel, difficulty: state.selectedDifficulty });
      state.flashcardOriginPage = "hub";
      dom.flashcardLevelBadge.textContent = "Từ vựng Du lịch & Giao tiếp";
    }

    QuestLingoSound.playClick();
    stopTimer();
    state.activeMode = "flashcard";
    state.isPlaying = false;
    state.flashcards = cards;
    state.flashcardIndex = 0;

    hideAllPages();
    dom.activeGameSection.style.display = "flex";
    dom.timerDisplay.style.display = "none";
    dom.questionProgress.textContent = "Ôn Flashcard";
    showOnlyPanel("flashcard");
    renderFlashcard();
  }

  function renderFlashcard() {
    const fc = state.flashcards[state.flashcardIndex];
    if (!fc) return;
    dom.flashcardCard.classList.remove("is-flipped");
    dom.flashcardProgress.textContent =
      "Thẻ " + (state.flashcardIndex + 1) + "/" + state.flashcards.length;
    dom.fcDifficultyTag.textContent = fc.difficultyLabel || "Cơ bản";
    dom.fcFrontWord.textContent = fc.word;
    dom.fcBackMeaning.textContent = fc.meaning;
    dom.fcBackExplain.textContent = fc.explanation || "";
  }

  /* ------------------------------------------------------------------ *
   * KHỞI TẠO & GẮN SỰ KIỆN
   * ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ *
   * GAME 4: VƯỢT BẪY TỪ VỰNG (TRAPWORDS)
   * ------------------------------------------------------------------ */

  const TRAP_STAGES = [
    {
      platforms: [
        { x: 0, y: 235, w: 230, h: 45 },
        { x: 280, y: 210, w: 130, h: 20 },
        { x: 450, y: 235, w: 310, h: 45 }
      ],
      spikes: [
        { x: 140, y: 215, w: 32, h: 20 },
        { x: 520, y: 215, w: 36, h: 20 }
      ],
      flagX: 705
    },
    {
      platforms: [
        { x: 0, y: 235, w: 170, h: 45 },
        { x: 220, y: 195, w: 110, h: 18 },
        { x: 380, y: 165, w: 120, h: 18 },
        { x: 550, y: 235, w: 210, h: 45 }
      ],
      spikes: [
        { x: 105, y: 215, w: 30, h: 20 },
        { x: 425, y: 145, w: 30, h: 20 },
        { x: 615, y: 215, w: 34, h: 20 }
      ],
      flagX: 705
    },
    {
      platforms: [
        { x: 0, y: 235, w: 150, h: 45 },
        { x: 200, y: 195, w: 100, h: 18 },
        { x: 350, y: 155, w: 110, h: 18 },
        { x: 500, y: 195, w: 105, h: 18 },
        { x: 645, y: 235, w: 115, h: 45 }
      ],
      spikes: [
        { x: 95, y: 215, w: 28, h: 20 },
        { x: 240, y: 175, w: 26, h: 20 },
        { x: 395, y: 135, w: 28, h: 20 },
        { x: 545, y: 175, w: 26, h: 20 }
      ],
      flagX: 710
    }
  ];

  const trapState = {
    rafId: null,
    quizTimerId: null,
    stageIndex: 0,
    lives: 3,
    score: 0,
    correctRevives: 0,
    totalRevives: 0,
    quizActive: false,
    quizTimeLeft: 20,
    invulnFrames: 0,
    keys: { left: false, right: false, jump: false },
    player: { x: 30, y: 180, w: 28, h: 36, vx: 0, vy: 0, onGround: false },
    questionsPool: [],
    qCursor: 0,
    currentQ: null
  };

  function stopTrapGame() {
    if (trapState.rafId && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(trapState.rafId);
    }
    trapState.rafId = null;
    if (trapState.quizTimerId) {
      clearInterval(trapState.quizTimerId);
      trapState.quizTimerId = null;
    }
    trapState.quizActive = false;
    trapState.keys.left = false;
    trapState.keys.right = false;
    trapState.keys.jump = false;
  }

  function updateTrapHeaderUI() {
    if (dom.trapStageValue) dom.trapStageValue.textContent = (trapState.stageIndex + 1) + "/" + TRAP_STAGES.length;
    if (dom.trapLivesValue) dom.trapLivesValue.textContent = trapState.lives;
    if (dom.trapScoreValue) dom.trapScoreValue.textContent = trapState.score;
  }

  function resetTrapPlayerPosition() {
    trapState.player.x = 28;
    trapState.player.y = 175;
    trapState.player.vx = 0;
    trapState.player.vy = 0;
    trapState.player.onGround = false;
    trapState.invulnFrames = 45;
  }

  function nextTrapQuestion() {
    if (!trapState.questionsPool.length && root.QuestLingoQuestions) {
      trapState.questionsPool = root.QuestLingoQuestions.buildQuizSet({
        level: state.selectedLevel,
        difficulty: state.selectedDifficulty
      });
    }
    const q = trapState.questionsPool[trapState.qCursor % trapState.questionsPool.length];
    trapState.qCursor++;
    return q;
  }

  function openTrapReviveQuiz() {
    if (trapState.quizActive) return;
    trapState.quizActive = true;
    trapState.keys.left = false;
    trapState.keys.right = false;
    trapState.keys.jump = false;
    QuestLingoSound.playWrong();

    const q = nextTrapQuestion();
    trapState.currentQ = q;
    trapState.totalRevives++;

    if (!q || !dom.trapQuizOverlay) {
      trapState.lives--;
      updateTrapHeaderUI();
      if (trapState.lives <= 0) finishTrapGame("Hết mạng!", "Bạn đã dùng hết 3 mạng vượt bẫy.");
      else {
        resetTrapPlayerPosition();
        trapState.quizActive = false;
      }
      return;
    }

    dom.trapQText.textContent = "[" + q.level + "] " + q.question;
    dom.trapQExplain.style.display = "none";
    dom.trapContinueBtn.style.display = "none";
    dom.trapOptionsList.innerHTML = "";

    const letters = ["A", "B", "C", "D"];
    q.options.forEach(function (opt, idx) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "trap-option-btn";
      btn.textContent = letters[idx] + ". " + opt;
      btn.addEventListener("click", function () {
        handleTrapQuizAnswer(btn, opt);
      });
      dom.trapOptionsList.appendChild(btn);
    });

    trapState.quizTimeLeft = 20;
    if (dom.trapQuizTimer) dom.trapQuizTimer.textContent = trapState.quizTimeLeft;
    dom.trapQuizOverlay.style.display = "flex";

    if (trapState.quizTimerId) clearInterval(trapState.quizTimerId);
    trapState.quizTimerId = setInterval(function () {
      trapState.quizTimeLeft--;
      if (dom.trapQuizTimer) dom.trapQuizTimer.textContent = Math.max(0, trapState.quizTimeLeft);
      if (trapState.quizTimeLeft <= 0) {
        clearInterval(trapState.quizTimerId);
        trapState.quizTimerId = null;
        handleTrapQuizTimeout();
      }
    }, 1000);
  }

  function lockTrapOptions(correctAnswer, chosenBtn, isCorrect) {
    const btns = dom.trapOptionsList.querySelectorAll(".trap-option-btn");
    btns.forEach(function (b) {
      b.disabled = true;
      const optText = b.textContent.replace(/^[A-D]\.\s*/, "");
      if (optText.toLowerCase() === String(correctAnswer).toLowerCase()) {
        b.classList.add("correct");
      }
    });
    if (!isCorrect && chosenBtn) chosenBtn.classList.add("wrong");
  }

  function handleTrapQuizAnswer(btn, selectedOpt) {
    if (!trapState.currentQ) return;
    if (trapState.quizTimerId) {
      clearInterval(trapState.quizTimerId);
      trapState.quizTimerId = null;
    }
    const q = trapState.currentQ;
    const res = root.QuestLingoQuestions.checkAnswer(q, selectedOpt);
    lockTrapOptions(q.answer, btn, res.isCorrect);

    if (res.isCorrect) {
      QuestLingoSound.playCorrect();
      trapState.score += 15;
      trapState.correctRevives++;
      addWordToNotebook(q);
      dom.trapQExplain.textContent = "Chính xác! +15 điểm và hồi sinh thành công. " + q.explanation;
    } else {
      QuestLingoSound.playWrong();
      trapState.lives--;
      dom.trapQExplain.textContent = "Chưa đúng (-1 mạng). " + q.explanation;
    }

    updateTrapHeaderUI();
    dom.trapQExplain.style.display = "block";
    dom.trapContinueBtn.textContent = trapState.lives <= 0 ? "Xem kết quả" : "Tiếp tục chạy";
    dom.trapContinueBtn.style.display = "inline-block";
  }

  function handleTrapQuizTimeout() {
    if (!trapState.currentQ) return;
    const q = trapState.currentQ;
    lockTrapOptions(q.answer, null, false);
    QuestLingoSound.playWrong();
    trapState.lives--;
    updateTrapHeaderUI();
    dom.trapQExplain.textContent = "Hết 20 giây (-1 mạng). Đáp án đúng: " + q.answer + ". " + q.explanation;
    dom.trapQExplain.style.display = "block";
    dom.trapContinueBtn.textContent = trapState.lives <= 0 ? "Xem kết quả" : "Tiếp tục chạy";
    dom.trapContinueBtn.style.display = "inline-block";
  }

  function drawTrapFrame() {
    if (!dom.trapCanvas || typeof dom.trapCanvas.getContext !== "function") return;
    const ctx = dom.trapCanvas.getContext("2d");
    const W = dom.trapCanvas.width;
    const H = dom.trapCanvas.height;
    const stage = TRAP_STAGES[trapState.stageIndex];

    ctx.clearRect(0, 0, W, H);

    // Platforms
    stage.platforms.forEach(function (plat) {
      ctx.fillStyle = "#2d3436";
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = "#00b894";
      ctx.fillRect(plat.x, plat.y, plat.w, 6);
    });

    // Spikes
    stage.spikes.forEach(function (sp) {
      ctx.fillStyle = "#ff7675";
      const count = 3;
      const sw = sp.w / count;
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.moveTo(sp.x + i * sw, sp.y + sp.h);
        ctx.lineTo(sp.x + i * sw + sw / 2, sp.y);
        ctx.lineTo(sp.x + (i + 1) * sw, sp.y + sp.h);
        ctx.closePath();
        ctx.fill();
      }
    });

    // Finish Flag
    ctx.fillStyle = "#6c5ce7";
    ctx.fillRect(stage.flagX, 175, 5, 60);
    ctx.fillStyle = "#fdcb6e";
    ctx.beginPath();
    ctx.moveTo(stage.flagX + 5, 175);
    ctx.lineTo(stage.flagX + 34, 188);
    ctx.lineTo(stage.flagX + 5, 201);
    ctx.closePath();
    ctx.fill();

    // Player
    const p = trapState.player;
    if (trapState.invulnFrames % 6 < 4) {
      ctx.fillStyle = "#0984e3";
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(p.x + 16, p.y + 8, 6, 6);
    }
  }

  function stepTrapLoop() {
    if (!state.isPlaying || state.activeMode !== "trap4") return;

    if (!trapState.quizActive) {
      const p = trapState.player;
      const stage = TRAP_STAGES[trapState.stageIndex];
      const W = dom.trapCanvas ? dom.trapCanvas.width : 760;

      if (trapState.keys.left) p.vx = -3.8;
      else if (trapState.keys.right) p.vx = 3.8;
      else p.vx = 0;

      if (trapState.keys.jump && p.onGround) {
        p.vy = -10.5;
        p.onGround = false;
        QuestLingoSound.playClick();
      }

      p.vy += 0.52;
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = 0;
      if (p.x + p.w > W) p.x = W - p.w;

      p.onGround = false;
      stage.platforms.forEach(function (plat) {
        if (
          p.x + p.w > plat.x &&
          p.x < plat.x + plat.w &&
          p.vy >= 0 &&
          p.y + p.h >= plat.y &&
          p.y + p.h <= plat.y + plat.h + 12
        ) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
        }
      });

      if (trapState.invulnFrames > 0) trapState.invulnFrames--;

      // Pit fall or Spike hit
      let hitTrap = p.y > 290;
      if (!hitTrap && trapState.invulnFrames === 0) {
        stage.spikes.forEach(function (sp) {
          if (
            p.x + p.w - 4 > sp.x &&
            p.x + 4 < sp.x + sp.w &&
            p.y + p.h - 2 > sp.y &&
            p.y < sp.y + sp.h
          ) {
            hitTrap = true;
          }
        });
      }

      if (hitTrap) {
        openTrapReviveQuiz();
      } else if (p.x + p.w >= stage.flagX) {
        trapState.score += 30;
        QuestLingoSound.playComplete();
        if (trapState.stageIndex < TRAP_STAGES.length - 1) {
          trapState.stageIndex++;
          resetTrapPlayerPosition();
          updateTrapHeaderUI();
        } else {
          updateTrapHeaderUI();
          finishTrapGame("Về đích xuất sắc!", "Bạn đã chinh phục toàn bộ 3 màn Vượt Bẫy Từ Vựng!");
          return;
        }
      }
    }

    drawTrapFrame();
    if (typeof requestAnimationFrame === "function") {
      trapState.rafId = requestAnimationFrame(stepTrapLoop);
    }
  }

  function finishTrapGame(title, message) {
    stopTrapGame();
    state.isPlaying = false;
    QuestLingoSound.playComplete();

    const completedAll = trapState.lives > 0 && trapState.stageIndex === TRAP_STAGES.length - 1;
    let stars = 0;
    if (completedAll && trapState.lives === 3) stars = 3;
    else if (completedAll || trapState.score >= 45) stars = 2;
    else if (trapState.score >= 15) stars = 1;

    const player = state.playerName || "Khách";
    saveRoadmapStars("game4", stars);
    saveScoreToLeaderboard(player, trapState.score, trapState.correctRevives);
    addTotalScoreStats(trapState.score);
    savePlayHistory(player, "Vượt Bẫy Từ Vựng", trapState.score);

    dom.resultTitle.textContent = title;
    dom.resultMessage.textContent = message;
    if (dom.resultStarsDisplay) dom.resultStarsDisplay.textContent = formatStars(stars);
    dom.finalScore.textContent = trapState.score;
    dom.correctCount.textContent = trapState.stageIndex + 1 + "/" + TRAP_STAGES.length + " màn";
    dom.bestCombo.textContent = trapState.correctRevives + " hồi sinh";
    dom.resultModal.style.display = "flex";
  }

  function startTrapGame() {
    if (!root.QuestLingoQuestions) return;
    stopTimer();
    stopTrapGame();

    state.activeMode = "trap4";
    state.isPlaying = true;
    trapState.stageIndex = 0;
    trapState.lives = 3;
    trapState.score = 0;
    trapState.correctRevives = 0;
    trapState.totalRevives = 0;
    trapState.qCursor = 0;
    trapState.questionsPool = root.QuestLingoQuestions.buildQuizSet({
      level: state.selectedLevel,
      difficulty: state.selectedDifficulty
    });

    resetTrapPlayerPosition();
    updateTrapHeaderUI();
    if (dom.trapQuizOverlay) dom.trapQuizOverlay.style.display = "none";
    if (dom.timerDisplay) dom.timerDisplay.style.display = "none";
    if (dom.questionProgress) dom.questionProgress.textContent = "Chặng 4: Vượt Bẫy";

    dom.resultModal.style.display = "none";
    hideAllPages();
    dom.activeGameSection.style.display = "flex";
    showOnlyPanel("trap");

    drawTrapFrame();
    if (typeof requestAnimationFrame === "function") {
      trapState.rafId = requestAnimationFrame(stepTrapLoop);
    }
  }

  function launchMiniGameDirect(gameId) {
    const launch = function () {
      if (gameId === 1) startQuizMode("quiz1");
      else if (gameId === 2) startMemoryGame();
      else if (gameId === 3) startQuizMode("listening3");
      else if (gameId === 4) startTrapGame();
    };
    if (!state.playerName) {
      openPlayerModal(launch);
      return;
    }
    launch();
  }

  root.startMiniGame = function (gameId) {
    openTheoryModal(gameId || 1);
  };

  document.addEventListener("DOMContentLoaded", function () {
    cacheDOM();
    updateSoundButtonUI();
    loadPlayerName();
    updateDailyStreakAndLoadStats();
    updateNotebookBadges();
    renderRoadmapProgress();
    renderLeaderboard();
    renderHistory();

    dom.navLinks.forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        QuestLingoSound.playClick();
        navigateToPage(link.dataset.page || "home");
      });
    });

    if (dom.logoHomeBtn) {
      dom.logoHomeBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        document.addEventListener("keyup", function (e) {
      if (state.activeMode !== "trap4") return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") trapState.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") trapState.keys.right = false;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") trapState.keys.jump = false;
    });

    navigateToPage("home");
      });
    }

    if (dom.heroExploreBtn) {
      dom.heroExploreBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        navigateToPage("hub");
      });
    }

    dom.highlightCards.forEach(function (card) {
      card.addEventListener("click", function () {
        QuestLingoSound.playClick();
        navigateToPage(card.dataset.goPage || "hub");
      });
    });

    if (dom.soundToggleBtn) {
      dom.soundToggleBtn.addEventListener("click", QuestLingoSound.toggleMute);
    }

    dom.levelFilterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        dom.levelFilterBtns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        state.selectedLevel = btn.dataset.level || "all";
      });
    });

    dom.difficultyFilterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        dom.difficultyFilterBtns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        state.selectedDifficulty = btn.dataset.difficulty || "all";
      });
    });

    if (dom.openTheoryBtn) {
      dom.openTheoryBtn.addEventListener("click", function () {
        openTheoryModal(1);
      });
    }
    if (dom.closeTheoryBtn) dom.closeTheoryBtn.addEventListener("click", closeTheoryModal);
    if (dom.theoryStartQuizBtn) {
      dom.theoryStartQuizBtn.addEventListener("click", function () {
        closeTheoryModal();
        launchMiniGameDirect(state.pendingGameId || 1);
      });
    }

    if (dom.openFlashcardBtn) {
      dom.openFlashcardBtn.addEventListener("click", function () {
        startFlashcardMode(false);
      });
    }

    if (dom.changePlayerBtn) {
      dom.changePlayerBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        openPlayerModal(null);
      });
    }

    if (dom.startPlayerBtn) dom.startPlayerBtn.addEventListener("click", handleSavePlayer);
    if (dom.closePlayerModalBtn) dom.closePlayerModalBtn.addEventListener("click", closePlayerModal);
    if (dom.playerNameInput) {
      dom.playerNameInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") handleSavePlayer();
      });
    }

    if (dom.backToHubBtn) {
      dom.backToHubBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        const target = state.activeMode === "flashcard" ? state.flashcardOriginPage : "hub";
        navigateToPage(target);
      });
    }

    if (dom.nextBtn) dom.nextBtn.addEventListener("click", goToNextQuizQuestion);
    if (dom.skipBtn) {
      dom.skipBtn.addEventListener("click", function () {
        if (!state.isPlaying || state.answeredCurrent) return;
        state.combo = 0;
        goToNextQuizQuestion();
      });
    }
    if (dom.submitGameBtn) {
      dom.submitGameBtn.addEventListener("click", function () {
        finishQuizGame("Đã nộp bài!", "Điểm số hiện tại của bạn đã được lưu lên Bảng Xếp Hạng.");
      });
    }

    if (dom.saveWordBtn) {
      dom.saveWordBtn.addEventListener("click", function () {
        const q = state.questions[state.currentIndex];
        if (!q || !q.word) return;
        QuestLingoSound.playClick();
        addWordToNotebook({
          id: q.id,
          word: q.word,
          meaning: q.meaning,
          difficultyLabel: q.difficultyLabel,
          explanation: q.explanation
        });
        updateSaveWordButtonState(q.word);
      });
    }

    if (dom.speakBtn) {
      dom.speakBtn.addEventListener("click", function () {
        const q = state.questions[state.currentIndex];
        if (q && q.speakText) QuestLingoSound.speakWord(q.speakText, 0.95);
      });
    }
    if (dom.speakSlowBtn) {
      dom.speakSlowBtn.addEventListener("click", function () {
        const q = state.questions[state.currentIndex];
        if (q && q.speakText) QuestLingoSound.speakWord(q.speakText, 0.65);
      });
    }

    if (dom.restartMemoryBtn) dom.restartMemoryBtn.addEventListener("click", startMemoryGame);
    if (dom.submitMemoryBtn) {
      dom.submitMemoryBtn.addEventListener("click", function () {
        finishMemoryGame("Đã lưu kết quả!", "Điểm số Lật Thẻ Trí Nhớ đã được lưu lên Bảng Xếp Hạng.");
      });
    }

    if (dom.flashcardCard) {
      dom.flashcardCard.addEventListener("click", function () {
        QuestLingoSound.playClick();
        dom.flashcardCard.classList.toggle("is-flipped");
      });
    }
    if (dom.fcFlipBtn) {
      dom.fcFlipBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        dom.flashcardCard.classList.toggle("is-flipped");
      });
    }
    if (dom.fcSpeakBtn) {
      dom.fcSpeakBtn.addEventListener("click", function () {
        const fc = state.flashcards[state.flashcardIndex];
        if (fc && fc.word) QuestLingoSound.speakWord(fc.word, 0.95);
      });
    }
    if (dom.fcPrevBtn) {
      dom.fcPrevBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        state.flashcardIndex =
          (state.flashcardIndex - 1 + state.flashcards.length) % state.flashcards.length;
        renderFlashcard();
      });
    }
    if (dom.fcNextBtn) {
      dom.fcNextBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        state.flashcardIndex = (state.flashcardIndex + 1) % state.flashcards.length;
        renderFlashcard();
      });
    }

    if (dom.notebookSearchInput) {
      dom.notebookSearchInput.addEventListener("input", renderNotebook);
    }
    if (dom.reviewNotebookBtn) {
      dom.reviewNotebookBtn.addEventListener("click", function () {
        startFlashcardMode(true);
      });
    }
    if (dom.clearNotebookBtn) {
      dom.clearNotebookBtn.addEventListener("click", function () {
        if (!confirm("Xóa toàn bộ từ vựng đã lưu trong Sổ tay?")) return;
        QuestLingoSound.playClick();
        saveNotebookWords([]);
        renderNotebook();
      });
    }

    if (dom.resetLeaderboardBtn) dom.resetLeaderboardBtn.addEventListener("click", resetLeaderboard);

    if (dom.trapContinueBtn) {
      dom.trapContinueBtn.addEventListener("click", function () {
        if (dom.trapQuizOverlay) dom.trapQuizOverlay.style.display = "none";
        if (trapState.lives <= 0) {
          finishTrapGame("Hết mạng!", "Bạn đã dùng hết 3 mạng vượt bẫy.");
          return;
        }
        resetTrapPlayerPosition();
        trapState.quizActive = false;
      });
    }
    if (dom.trapRestartBtn) dom.trapRestartBtn.addEventListener("click", startTrapGame);
    if (dom.trapSubmitBtn) {
      dom.trapSubmitBtn.addEventListener("click", function () {
        finishTrapGame("Đã lưu kết quả!", "Điểm Vượt Bẫy Từ Vựng đã được ghi nhận lên Bảng Xếp Hạng.");
      });
    }

    function bindHoldButton(btn, keyName) {
      if (!btn) return;
      const press = function (e) { if (e && e.preventDefault) e.preventDefault(); trapState.keys[keyName] = true; };
      const release = function () { trapState.keys[keyName] = false; };
      btn.addEventListener("mousedown", press);
      btn.addEventListener("touchstart", press);
      btn.addEventListener("mouseup", release);
      btn.addEventListener("mouseleave", release);
      btn.addEventListener("touchend", release);
    }
    bindHoldButton(dom.trapLeftBtn, "left");
    bindHoldButton(dom.trapRightBtn, "right");
    bindHoldButton(dom.trapJumpBtn, "jump");

    if (dom.playAgainBtn) {
      dom.playAgainBtn.addEventListener("click", function () {
        if (state.activeMode === "memory2") startMemoryGame();
        else if (state.activeMode === "listening3") startQuizMode("listening3");
        else if (state.activeMode === "trap4") startTrapGame();
        else startQuizMode("quiz1");
      });
    }
    if (dom.openNotebookResultBtn) {
      dom.openNotebookResultBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        navigateToPage("notebook");
      });
    }
    if (dom.resultBackHubBtn) {
      dom.resultBackHubBtn.addEventListener("click", function () {
        QuestLingoSound.playClick();
        navigateToPage("hub");
      });
    }

    document.addEventListener("keydown", function (e) {
      if (state.isPlaying && state.activeMode === "trap4" && !trapState.quizActive) {
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { e.preventDefault(); trapState.keys.left = true; }
        if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { e.preventDefault(); trapState.keys.right = true; }
        if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") { e.preventDefault(); trapState.keys.jump = true; }
        return;
      }
      if (!state.isPlaying || (state.activeMode !== "quiz1" && state.activeMode !== "listening3")) return;
      if (dom.playerModal.style.display === "flex" || dom.resultModal.style.display === "flex") return;

      if (!state.answeredCurrent && ["1", "2", "3", "4"].includes(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        const btn = dom.optionBtns[idx];
        if (btn && !btn.disabled) btn.click();
      } else if (state.answeredCurrent && e.key === "Enter") {
        e.preventDefault();
        goToNextQuizQuestion();
      }
    });

    navigateToPage("home");
  });
})(typeof window !== "undefined" ? window : globalThis);
