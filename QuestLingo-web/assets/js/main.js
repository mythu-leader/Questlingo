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
    playCelebration: function () {
      if (muted) return;
      // Fanfare vui tươi khi đạt >= 70%
      const notes = [
        { freq: 523.25, delay: 0, dur: 0.14, type: "triangle", vol: 0.18 },
        { freq: 659.25, delay: 95, dur: 0.14, type: "triangle", vol: 0.18 },
        { freq: 783.99, delay: 190, dur: 0.14, type: "triangle", vol: 0.19 },
        { freq: 1046.5, delay: 285, dur: 0.36, type: "triangle", vol: 0.21 },
        { freq: 783.99, delay: 440, dur: 0.13, type: "sine", vol: 0.15 },
        { freq: 1046.5, delay: 560, dur: 0.45, type: "triangle", vol: 0.22 },
        { freq: 1318.5, delay: 560, dur: 0.42, type: "sine", vol: 0.13 }
      ];
      notes.forEach(function (n) {
        setTimeout(function () {
          playTone(n.freq, n.freq, n.dur, n.type, n.vol);
        }, n.delay);
      });

      // Tiếng nổ pháo giấy nhẹ (filtered noise burst)
      const popDelays = [120, 340, 620];
      popDelays.forEach(function (d) {
        setTimeout(function () {
          if (muted || typeof window === "undefined") return;
          try {
            const ctx = getAudioContext();
            if (!ctx) return;
            const bufferSize = Math.floor(ctx.sampleRate * 0.12);
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
              data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
            }
            const src = ctx.createBufferSource();
            src.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = "bandpass";
            filter.frequency.value = 1800 + Math.random() * 900;
            filter.Q.value = 1.4;
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.16, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
            src.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            src.start();
          } catch (e) {}
        }, d);
      });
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
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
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
      li.textContent = "Chưa có lượt chơi nào được lưu.";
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

    if (state.activeMode === "listening3") {
      dom.imageBox.style.display = "none";
    } else if (q.image || q.fallbackImage) {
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
      if (check.isCorrect) {
        addWordToNotebook({
          id: q.id,
          word: q.word,
          meaning: q.meaning,
          difficultyLabel: q.difficultyLabel,
          explanation: q.explanation
        });
      }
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

  let confettiRafId = null;

  function launchConfettiFireworks() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    if (typeof requestAnimationFrame !== "function") return;

    const existing = document.getElementById("ql-confetti-canvas");
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    if (confettiRafId && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(confettiRafId);
      confettiRafId = null;
    }

    const canvas = document.createElement("canvas");
    canvas.id = "ql-confetti-canvas";
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100vw";
    canvas.style.height = "100vh";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "3200";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = ["#0984e3", "#6c5ce7", "#00b894", "#fdcb6e", "#ff7675", "#74b9ff", "#ffeaa7"];
    const particles = [];

    function spawnBurst(originX, originY, count, baseAngle, spread, minSpeed, maxSpeed) {
      for (let i = 0; i < count; i++) {
        const angle = baseAngle + (Math.random() - 0.5) * spread;
        const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 5,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          tilt: Math.random() * Math.PI,
          vTilt: 0.08 + Math.random() * 0.12,
          shape: Math.random() < 0.25 ? "circle" : "rect",
          life: 1,
          decay: 0.0055 + Math.random() * 0.0045
        });
      }
    }

    const W = canvas.width;
    const H = canvas.height;
    // Bắn pháo giấy từ 2 góc dưới và giữa màn hình
    spawnBurst(W * 0.12, H * 0.85, 55, -Math.PI * 0.36, 0.85, 9, 17);
    spawnBurst(W * 0.88, H * 0.85, 55, -Math.PI * 0.64, 0.85, 9, 17);
    setTimeout(function () {
      if (!document.getElementById("ql-confetti-canvas")) return;
      spawnBurst(W * 0.5, H * 0.32, 65, -Math.PI * 0.5, Math.PI * 1.9, 4, 12);
    }, 320);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.vy += 0.26;
        pt.vx *= 0.985;
        pt.vy *= 0.99;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.rotation += pt.vRot;
        pt.tilt += pt.vTilt;
        pt.life -= pt.decay;

        if (pt.life <= 0 || pt.y > canvas.height + 30) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 1.3));
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rotation);
        ctx.scale(1, Math.cos(pt.tilt));
        ctx.fillStyle = pt.color;
        if (pt.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, pt.w * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-pt.w / 2, -pt.h / 2, pt.w, pt.h);
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        confettiRafId = requestAnimationFrame(draw);
      } else {
        confettiRafId = null;
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    }

    confettiRafId = requestAnimationFrame(draw);
  }

  function finishQuizGame(titleText, messageText) {
    if (!state.isPlaying) return;
    state.isPlaying = false;
    stopTimer();
    const quizAccuracy = state.questions.length ? state.correctCount / state.questions.length : 0;
    if (quizAccuracy >= 0.7) {
      QuestLingoSound.playCelebration();
      launchConfettiFireworks();
    } else {
      QuestLingoSound.playComplete();
    }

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
    const memRatio = state.memoryTotalPairs ? state.memoryMatchedPairs / state.memoryTotalPairs : 0;
    if (memRatio >= 0.7) {
      QuestLingoSound.playCelebration();
      launchConfettiFireworks();
    } else {
      QuestLingoSound.playComplete();
    }

    const player = state.playerName || "Khách";
    let stars = 0;
    if (state.memoryMatchedPairs >= state.memoryTotalPairs) {
      if (state.memoryMoves <= state.memoryTotalPairs * 2) stars = 3;
      else if (state.memoryMoves <= state.memoryTotalPairs * 3) stars = 2;
      else stars = 1;
    } else if (state.memoryMatchedPairs > 0) {
      stars = 1;
    }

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
      const lvLabel = state.selectedLevel === "all" ? "A0–B2" : state.selectedLevel;
      dom.flashcardLevelBadge.textContent = "Ôn tập Flashcard • Trình độ " + lvLabel;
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
        { x: 0, y: 235, w: 235, h: 45 },
        { x: 280, y: 205, w: 145, h: 20 },
        { x: 470, y: 235, w: 290, h: 45 }
      ],
      hazards: [
        { type: "spike", x: 135, y: 215, w: 32, h: 20 },
        { type: "saw", cx: 352, y: 205, r: 12, minX: 298, maxX: 406, speed: 0.032, phase: 0 },
        { type: "block", x: 542, baseY: 132, w: 34, h: 30, dropDist: 72, speed: 0.042, phase: 0 },
        { type: "spike", x: 632, y: 215, w: 28, h: 20 }
      ],
      flagX: 705
    },
    {
      platforms: [
        { x: 0, y: 235, w: 175, h: 45 },
        { x: 220, y: 195, w: 120, h: 18 },
        { x: 385, y: 165, w: 125, h: 18 },
        { x: 555, y: 235, w: 205, h: 45 }
      ],
      hazards: [
        { type: "spike", x: 110, y: 215, w: 28, h: 20 },
        { type: "ball", x: 280, baseY: 162, r: 11, ampY: 22, speed: 0.055, phase: 0.5 },
        { type: "laser", x: 443, y: 108, w: 10, h: 57, period: 175, onFrames: 68, warnFrames: 32, phase: 0 },
        { type: "saw", cx: 620, y: 235, r: 12, minX: 575, maxX: 668, speed: 0.038, phase: 1.2 }
      ],
      flagX: 705
    },
    {
      platforms: [
        { x: 0, y: 235, w: 155, h: 45 },
        { x: 198, y: 195, w: 110, h: 18 },
        { x: 348, y: 158, w: 125, h: 18 },
        { x: 510, y: 195, w: 105, h: 18 },
        { x: 650, y: 235, w: 110, h: 45 }
      ],
      hazards: [
        { type: "spike", x: 102, y: 215, w: 26, h: 20 },
        { type: "block", x: 238, baseY: 98, w: 30, h: 28, dropDist: 68, speed: 0.052, phase: 0.4 },
        { type: "laser", x: 406, y: 100, w: 10, h: 58, period: 160, onFrames: 64, warnFrames: 30, phase: 50 },
        { type: "saw", cx: 562, y: 195, r: 11, minX: 525, maxX: 599, speed: 0.044, phase: 2.0 },
        { type: "ball", x: 631, baseY: 172, r: 10, ampY: 26, speed: 0.068, phase: 1.0 }
      ],
      flagX: 710
    }
  ];

  const trapState = {
    rafId: null,
    quizTimerId: null,
    stageIndex: 0,
    clearedStages: 0,
    lastTime: 0,
    elapsedTicks: 0,
    lives: 3,
    score: 0,
    correctRevives: 0,
    totalRevives: 0,
    quizActive: false,
    revivePassed: false,
    quizTimeLeft: 20,
    blinkFrames: 0,
    keys: { left: false, right: false, jump: false },
    player: { x: 28, y: 199, w: 28, h: 36, vx: 0, vy: 0, onGround: true },
    questionsPool: [],
    qCursor: 0,
    currentQ: null
  };

  function getHazardRuntime(h, ticks) {
    if (h.type === "spike") {
      return { type: "spike", x: h.x, y: h.y, w: h.w, h: h.h, active: true };
    }
    if (h.type === "saw") {
      const mid = (h.minX + h.maxX) / 2;
      const amp = (h.maxX - h.minX) / 2;
      const cx = mid + Math.sin(ticks * h.speed + (h.phase || 0)) * amp;
      return {
        type: "saw",
        cx: cx,
        cy: h.y - h.r + 3,
        r: h.r,
        angle: ticks * 0.22,
        minX: h.minX,
        maxX: h.maxX,
        y: h.y,
        active: true
      };
    }
    if (h.type === "block") {
      const raw = (Math.sin(ticks * h.speed + (h.phase || 0)) + 1) / 2;
      const curY = h.baseY + raw * h.dropDist;
      return {
        type: "block",
        x: h.x,
        y: curY,
        w: h.w,
        h: h.h,
        baseY: h.baseY,
        active: true
      };
    }
    if (h.type === "laser") {
      const t = (ticks + (h.phase || 0)) % h.period;
      const active = t < h.onFrames;
      const warning = !active && t >= h.period - h.warnFrames;
      return {
        type: "laser",
        x: h.x,
        y: h.y,
        w: h.w,
        h: h.h,
        active: active,
        warning: warning
      };
    }
    if (h.type === "ball") {
      const cy = h.baseY + Math.sin(ticks * h.speed + (h.phase || 0)) * h.ampY;
      return {
        type: "ball",
        cx: h.x,
        cy: cy,
        r: h.r,
        baseY: h.baseY,
        ampY: h.ampY,
        active: true
      };
    }
    return { active: false };
  }

  function rectIntersectsRect(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  function circleIntersectsRect(cx, cy, r, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }

  function playerHitsHazard(p, rt) {
    if (!rt.active) return false;
    // Slight forgiving margin inside the player sprite while still solid and impossible to pass through
    const px = p.x + 3;
    const py = p.y + 3;
    const pw = p.w - 6;
    const ph = p.h - 4;

    if (rt.type === "spike") {
      return rectIntersectsRect(px, py, pw, ph, rt.x + 2, rt.y + 3, rt.w - 4, rt.h - 3);
    }
    if (rt.type === "block") {
      return rectIntersectsRect(px, py, pw, ph, rt.x + 1, rt.y + 1, rt.w - 2, rt.h - 2);
    }
    if (rt.type === "laser") {
      return rectIntersectsRect(px, py, pw, ph, rt.x + 1, rt.y, rt.w - 2, rt.h);
    }
    if (rt.type === "saw" || rt.type === "ball") {
      return circleIntersectsRect(rt.cx, rt.cy, rt.r - 1.5, px, py, pw, ph);
    }
    return false;
  }

  function stopTrapGame() {
    if (typeof document !== "undefined" && document.body && document.body.classList) {
      document.body.classList.remove("trap-fullscreen");
    }
    if (trapState.rafId && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(trapState.rafId);
    }
    trapState.rafId = null;
    if (trapState.quizTimerId) {
      clearInterval(trapState.quizTimerId);
      trapState.quizTimerId = null;
    }
    trapState.quizActive = false;
    trapState.revivePassed = false;
    trapState.keys.left = false;
    trapState.keys.right = false;
    trapState.keys.jump = false;
  }

  function updateTrapHeaderUI() {
    if (dom.trapStageValue) dom.trapStageValue.textContent = (trapState.stageIndex + 1) + "/" + TRAP_STAGES.length;
    if (dom.trapLivesValue) dom.trapLivesValue.textContent = trapState.lives;
    if (dom.trapScoreValue) dom.trapScoreValue.textContent = trapState.score;
  }

  function resetTrapPlayerPosition(withBlink) {
    trapState.player.x = 28;
    trapState.player.y = 199;
    trapState.player.vx = 0;
    trapState.player.vy = 0;
    trapState.player.onGround = true;
    trapState.lastTime = 0;
    // Visual blink only — NEVER disables collision so player cannot run through obstacles
    trapState.blinkFrames = withBlink ? 36 : 0;
  }

  function nextTrapQuestion(excludeId) {
    if (!trapState.questionsPool.length && root.QuestLingoQuestions) {
      trapState.questionsPool = root.QuestLingoQuestions.buildQuizSet({
        level: state.selectedLevel,
        difficulty: state.selectedDifficulty
      });
    }
    const pool = trapState.questionsPool;
    if (!pool.length) return null;

    let attempts = 0;
    let q = pool[trapState.qCursor % pool.length];
    trapState.qCursor++;
    while (pool.length > 1 && excludeId && q && q.id === excludeId && attempts < pool.length) {
      q = pool[trapState.qCursor % pool.length];
      trapState.qCursor++;
      attempts++;
    }
    return q;
  }

  function loadTrapQuizQuestion(excludeId) {
    const q = nextTrapQuestion(excludeId);
    trapState.currentQ = q;
    trapState.revivePassed = false;

    if (!q || !dom.trapQuizOverlay) {
      trapState.lives--;
      updateTrapHeaderUI();
      if (trapState.lives <= 0) finishTrapGame("Hết mạng!", "Bạn đã dùng hết 3 mạng vượt bẫy.");
      else {
        resetTrapPlayerPosition(true);
        trapState.quizActive = false;
      }
      return;
    }

    dom.trapQText.textContent = "[" + q.level + "] " + q.question;
    dom.trapQExplain.style.display = "none";
    dom.trapContinueBtn.style.display = "none";
    dom.trapOptionsList.innerHTML = "";

    const letters = ["A", "B", "C", "D"];
    const shuffledTrapOpts = root.QuestLingoQuestions.shuffleQuestions(q.options);
    shuffledTrapOpts.forEach(function (opt, idx) {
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
    dom.trapQuizOverlay.scrollTop = 0;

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

  function openTrapReviveQuiz() {
    if (trapState.quizActive) return;
    trapState.quizActive = true;
    trapState.revivePassed = false;
    trapState.keys.left = false;
    trapState.keys.right = false;
    trapState.keys.jump = false;
    trapState.totalRevives++;
    QuestLingoSound.playWrong();
    loadTrapQuizQuestion(trapState.currentQ ? trapState.currentQ.id : null);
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
      trapState.revivePassed = true;
      trapState.score += 15;
      trapState.correctRevives++;
      addWordToNotebook(q);
      dom.trapQExplain.textContent = "Chính xác! +15 điểm và hồi sinh thành công. " + q.explanation;
      dom.trapContinueBtn.textContent = "Tiếp tục chạy";
    } else {
      QuestLingoSound.playWrong();
      trapState.revivePassed = false;
      trapState.lives--;
      if (trapState.lives <= 0) {
        dom.trapQExplain.textContent = "Chưa đúng (-1 mạng). Bạn đã hết mạng! " + q.explanation;
        dom.trapContinueBtn.textContent = "Xem kết quả";
      } else {
        dom.trapQExplain.textContent = "Chưa đúng (-1 mạng). Hãy trả lời một câu hỏi khác để được hồi sinh! " + q.explanation;
        dom.trapContinueBtn.textContent = "Đổi câu hỏi khác";
      }
    }

    updateTrapHeaderUI();
    dom.trapQExplain.style.display = "block";
    dom.trapContinueBtn.style.display = "inline-block";
  }

  function handleTrapQuizTimeout() {
    if (!trapState.currentQ) return;
    const q = trapState.currentQ;
    lockTrapOptions(q.answer, null, false);
    QuestLingoSound.playWrong();
    trapState.revivePassed = false;
    trapState.lives--;
    updateTrapHeaderUI();

    if (trapState.lives <= 0) {
      dom.trapQExplain.textContent = "Hết 20 giây (-1 mạng). Đáp án đúng: " + q.answer + ". Bạn đã hết mạng! " + q.explanation;
      dom.trapContinueBtn.textContent = "Xem kết quả";
    } else {
      dom.trapQExplain.textContent = "Hết 20 giây (-1 mạng). Đáp án đúng: " + q.answer + ". Hãy trả lời câu hỏi khác để được hồi sinh! " + q.explanation;
      dom.trapContinueBtn.textContent = "Đổi câu hỏi khác";
    }
    dom.trapQExplain.style.display = "block";
    dom.trapContinueBtn.style.display = "inline-block";
  }

  function drawTrapFrame() {
    if (!dom.trapCanvas || typeof dom.trapCanvas.getContext !== "function") return;
    const ctx = dom.trapCanvas.getContext("2d");
    const W = dom.trapCanvas.width;
    const H = dom.trapCanvas.height;
    const stage = TRAP_STAGES[trapState.stageIndex];
    const ticks = trapState.elapsedTicks;

    ctx.clearRect(0, 0, W, H);

    // Subtle background grid lines for depth
    ctx.strokeStyle = "rgba(9, 132, 227, 0.06)";
    ctx.lineWidth = 1;
    for (let gx = 40; gx < W; gx += 60) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }

    // Platforms
    stage.platforms.forEach(function (plat) {
      ctx.fillStyle = "#2d3436";
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = "#00b894";
      ctx.fillRect(plat.x, plat.y, plat.w, 6);
    });

    // Diverse Hazards
    stage.hazards.forEach(function (h) {
      const rt = getHazardRuntime(h, ticks);

      if (rt.type === "spike") {
        ctx.fillStyle = "#d63031";
        ctx.fillRect(rt.x, rt.y + rt.h - 3, rt.w, 3);
        ctx.fillStyle = "#ff7675";
        const count = 3;
        const sw = rt.w / count;
        for (let i = 0; i < count; i++) {
          ctx.beginPath();
          ctx.moveTo(rt.x + i * sw, rt.y + rt.h);
          ctx.lineTo(rt.x + i * sw + sw / 2, rt.y);
          ctx.lineTo(rt.x + (i + 1) * sw, rt.y + rt.h);
          ctx.closePath();
          ctx.fill();
        }
      } else if (rt.type === "saw") {
        // Patrol rail
        ctx.strokeStyle = "rgba(45, 52, 54, 0.35)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(rt.minX, rt.y - 1);
        ctx.lineTo(rt.maxX, rt.y - 1);
        ctx.stroke();

        // Rotating saw blade
        ctx.save();
        ctx.translate(rt.cx, rt.cy);
        ctx.rotate(rt.angle);
        ctx.fillStyle = "#636e72";
        const teeth = 8;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const rad = i % 2 === 0 ? rt.r + 3 : rt.r - 3;
          const a = (i * Math.PI) / teeth;
          const tx = Math.cos(a) * rad;
          const ty = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(tx, ty);
          else ctx.lineTo(tx, ty);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#6c5ce7";
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(4, rt.r * 0.42), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (rt.type === "block") {
        // Guide rod
        ctx.strokeStyle = "rgba(225, 112, 85, 0.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(rt.x + rt.w / 2, rt.baseY - 22);
        ctx.lineTo(rt.x + rt.w / 2, rt.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Crusher block body
        ctx.fillStyle = "#e17055";
        ctx.fillRect(rt.x, rt.y, rt.w, rt.h);
        ctx.fillStyle = "#fdcb6e";
        ctx.fillRect(rt.x + 2, rt.y + rt.h - 6, rt.w - 4, 4);
        ctx.strokeStyle = "#2d3436";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rt.x, rt.y, rt.w, rt.h);

        // Simple angry/warning eyes so it feels trap-like
        ctx.fillStyle = "#2d3436";
        ctx.fillRect(rt.x + 7, rt.y + 9, 5, 5);
        ctx.fillRect(rt.x + rt.w - 12, rt.y + 9, 5, 5);
      } else if (rt.type === "laser") {
        // Top & bottom emitters
        ctx.fillStyle = "#2d3436";
        ctx.fillRect(rt.x - 4, rt.y - 6, rt.w + 8, 7);
        ctx.fillRect(rt.x - 4, rt.y + rt.h - 1, rt.w + 8, 6);

        if (rt.active) {
          ctx.fillStyle = "rgba(255, 118, 117, 0.35)";
          ctx.fillRect(rt.x - 3, rt.y, rt.w + 6, rt.h);
          ctx.fillStyle = "#d63031";
          ctx.fillRect(rt.x + 1, rt.y, rt.w - 2, rt.h);
          ctx.fillStyle = "#ffeaa7";
          ctx.fillRect(rt.x + rt.w / 2 - 1, rt.y, 2, rt.h);
        } else if (rt.warning && Math.floor(ticks / 4) % 2 === 0) {
          ctx.strokeStyle = "#e17055";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(rt.x + rt.w / 2, rt.y);
          ctx.lineTo(rt.x + rt.w / 2, rt.y + rt.h);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else if (rt.type === "ball") {
        // Soft float guide
        ctx.strokeStyle = "rgba(108, 92, 231, 0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rt.cx, rt.baseY - rt.ampY);
        ctx.lineTo(rt.cx, rt.baseY + rt.ampY);
        ctx.stroke();

        // Outer glow
        ctx.fillStyle = "rgba(108, 92, 231, 0.28)";
        ctx.beginPath();
        ctx.arc(rt.cx, rt.cy, rt.r + 4, 0, Math.PI * 2);
        ctx.fill();

        // Core orb
        ctx.fillStyle = "#6c5ce7";
        ctx.beginPath();
        ctx.arc(rt.cx, rt.cy, rt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fdcb6e";
        ctx.beginPath();
        ctx.arc(rt.cx - 2, rt.cy - 2, Math.max(3, rt.r * 0.4), 0, Math.PI * 2);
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

    // Player (blinkFrames only changes alpha slightly for visual feedback, collision is ALWAYS active)
    const p = trapState.player;
    ctx.save();
    if (trapState.blinkFrames > 0 && Math.floor(trapState.blinkFrames / 3) % 2 === 0) {
      ctx.globalAlpha = 0.65;
    }
    ctx.fillStyle = "#0984e3";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(p.x + 16, p.y + 8, 6, 6);
    ctx.fillStyle = "#2d3436";
    ctx.fillRect(p.x + 19, p.y + 10, 2, 2);
    ctx.restore();
  }

  function stepTrapLoop(timestamp) {
    if (!state.isPlaying || state.activeMode !== "trap4") return;

    const now = typeof timestamp === "number" ? timestamp : Date.now();
    const rawDt = trapState.lastTime ? (now - trapState.lastTime) / 16.6667 : 1;
    const dt = Math.min(2.5, Math.max(0.25, rawDt));
    trapState.lastTime = now;

    if (!trapState.quizActive) {
      const p = trapState.player;
      const stage = TRAP_STAGES[trapState.stageIndex];
      const W = dom.trapCanvas ? dom.trapCanvas.width : 760;

      // Sub-step physics so fast movement or lag spikes can NEVER tunnel through obstacles
      const maxStep = 0.25;
      const subSteps = Math.max(1, Math.ceil(dt / maxStep));
      const stepDt = dt / subSteps;

      let hitTrap = false;
      let reachedFlag = false;

      for (let s = 0; s < subSteps; s++) {
        trapState.elapsedTicks += stepDt;
        if (trapState.blinkFrames > 0) {
          trapState.blinkFrames = Math.max(0, trapState.blinkFrames - stepDt);
        }

        if (trapState.keys.left) p.vx = -3.8;
        else if (trapState.keys.right) p.vx = 3.8;
        else p.vx = 0;

        if (trapState.keys.jump && p.onGround) {
          p.vy = -10.5;
          p.onGround = false;
          QuestLingoSound.playClick();
        }

        const prevBottom = p.y + p.h;
        p.vy += 0.52 * stepDt;
        p.x += p.vx * stepDt;
        p.y += p.vy * stepDt;

        if (p.x < 0) p.x = 0;
        if (p.x + p.w > W) p.x = W - p.w;

        p.onGround = false;
        for (let i = 0; i < stage.platforms.length; i++) {
          const plat = stage.platforms[i];
          if (
            p.x + p.w > plat.x &&
            p.x < plat.x + plat.w &&
            p.vy >= 0 &&
            prevBottom <= plat.y + 8 &&
            p.y + p.h >= plat.y
          ) {
            p.y = plat.y - p.h;
            p.vy = 0;
            p.onGround = true;
            break;
          }
        }

        if (p.y > 290) {
          hitTrap = true;
          break;
        }

        for (let i = 0; i < stage.hazards.length; i++) {
          const rt = getHazardRuntime(stage.hazards[i], trapState.elapsedTicks);
          if (playerHitsHazard(p, rt)) {
            hitTrap = true;
            break;
          }
        }
        if (hitTrap) break;

        if (p.x + p.w >= stage.flagX) {
          reachedFlag = true;
          break;
        }
      }

      if (hitTrap) {
        openTrapReviveQuiz();
      } else if (reachedFlag) {
        trapState.score += 30;
        trapState.clearedStages = Math.max(trapState.clearedStages, trapState.stageIndex + 1);
        QuestLingoSound.playComplete();
        if (trapState.stageIndex < TRAP_STAGES.length - 1) {
          trapState.stageIndex++;
          resetTrapPlayerPosition(false);
          updateTrapHeaderUI();
        } else {
          updateTrapHeaderUI();
          finishTrapGame("Về đích xuất sắc!", "Bạn đã chinh phục toàn bộ 3 màn Vượt Bẫy Từ Vựng!", true);
          return;
        }
      }
    }

    drawTrapFrame();
    if (typeof requestAnimationFrame === "function") {
      trapState.rafId = requestAnimationFrame(stepTrapLoop);
    }
  }

  function finishTrapGame(title, message, didFinishAll) {
    stopTrapGame();
    state.isPlaying = false;
    const trapStageRatio = TRAP_STAGES.length ? trapState.clearedStages / TRAP_STAGES.length : 0;
    const trapReviveRatio = trapState.totalRevives > 0 ? trapState.correctRevives / trapState.totalRevives : 0;
    if (trapStageRatio >= 0.7 || (trapState.totalRevives > 0 && trapReviveRatio >= 0.7 && trapState.lives > 0)) {
      QuestLingoSound.playCelebration();
      launchConfettiFireworks();
    } else {
      QuestLingoSound.playComplete();
    }

    const completedAll = Boolean(didFinishAll) && trapState.lives > 0;
    let stars = 0;
    if (completedAll && trapState.lives === 3) stars = 3;
    else if (completedAll || trapState.clearedStages >= 2) stars = 2;
    else if (trapState.clearedStages >= 1 || trapState.score >= 15) stars = 1;

    const player = state.playerName || "Khách";
    saveRoadmapStars("game4", stars);
    saveScoreToLeaderboard(player, trapState.score, trapState.correctRevives);
    addTotalScoreStats(trapState.score);
    savePlayHistory(player, "Vượt Bẫy Từ Vựng", trapState.score);

    dom.resultTitle.textContent = title;
    dom.resultMessage.textContent = message;
    if (dom.resultStarsDisplay) dom.resultStarsDisplay.textContent = formatStars(stars);
    dom.finalScore.textContent = trapState.score;
    dom.correctCount.textContent = trapState.clearedStages + "/" + TRAP_STAGES.length + " màn";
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
    trapState.clearedStages = 0;
    trapState.lastTime = 0;
    trapState.elapsedTicks = 0;
    trapState.lives = 3;
    trapState.score = 0;
    trapState.correctRevives = 0;
    trapState.totalRevives = 0;
    trapState.revivePassed = false;
    trapState.currentQ = null;
    trapState.qCursor = 0;
    trapState.questionsPool = root.QuestLingoQuestions.buildQuizSet({
      level: state.selectedLevel,
      difficulty: state.selectedDifficulty
    });

    resetTrapPlayerPosition(false);
    updateTrapHeaderUI();
    if (dom.trapQuizOverlay) dom.trapQuizOverlay.style.display = "none";
    if (dom.timerDisplay) dom.timerDisplay.style.display = "none";
    if (dom.questionProgress) dom.questionProgress.textContent = "Chặng 4: Vượt Bẫy";

    dom.resultModal.style.display = "none";
    hideAllPages();
    dom.activeGameSection.style.display = "flex";
    showOnlyPanel("trap");
    if (typeof document !== "undefined" && document.body && document.body.classList) {
      document.body.classList.add("trap-fullscreen");
    }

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
        if (trapState.lives <= 0) {
          if (dom.trapQuizOverlay) dom.trapQuizOverlay.style.display = "none";
          finishTrapGame("Hết mạng!", "Bạn đã dùng hết 3 mạng vượt bẫy.");
          return;
        }
        if (trapState.revivePassed) {
          if (dom.trapQuizOverlay) dom.trapQuizOverlay.style.display = "none";
          resetTrapPlayerPosition(true);
          trapState.quizActive = false;
          trapState.revivePassed = false;
        } else {
          loadTrapQuizQuestion(trapState.currentQ ? trapState.currentQ.id : null);
        }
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
      btn.addEventListener("touchcancel", release);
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
      if (
        state.isPlaying &&
        state.activeMode === "trap4" &&
        trapState.quizActive &&
        dom.trapContinueBtn &&
        dom.trapContinueBtn.style.display !== "none" &&
        (e.key === "Enter" || e.key === " ")
      ) {
        e.preventDefault();
        dom.trapContinueBtn.click();
        return;
      }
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

    document.addEventListener("keyup", function (e) {
      if (state.activeMode !== "trap4") return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") trapState.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") trapState.keys.right = false;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") trapState.keys.jump = false;
    });

    window.addEventListener("blur", function () {
      trapState.keys.left = false;
      trapState.keys.right = false;
      trapState.keys.jump = false;
    });

    navigateToPage("home");
  });
})(typeof window !== "undefined" ? window : globalThis);
