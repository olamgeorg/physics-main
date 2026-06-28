// ============================================================
// PHYSICS 112/3 QUIZ APP - APPLICATION LOGIC
// All 365 questions, section-based navigation
// Developed by Georg
// ============================================================

// ============================================================
// STATE MANAGEMENT
// ============================================================
const state = {
  currentSection: 'em',
  currentIndex: 0,
  selectedOption: null,
  isAnswered: false,
  showExplanation: true,
  currentPage: 'home'
};

// ============================================================
// DOM REFERENCES
// ============================================================
const root = document.getElementById('root');

// ============================================================
// RENDER FUNCTIONS
// ============================================================

function renderApp() {
  const html = `
      <div class="app-container">
          <!-- Header -->
          <div class="app-header">
              <div class="app-brand">
                  <i class="fas fa-atom"></i>
                  <h1>PhysiQuiz <span>112/3</span></h1>
                  <span class="stats-badge">${ALL_QUESTIONS.length} Qs</span>
              </div>
              <div class="nav-icons">
                  <button class="${state.currentPage === 'home' ? 'active' : ''}" data-page="home">
                      <i class="fas fa-home"></i>
                  </button>
                  <button class="${state.currentPage === 'quiz' ? 'active' : ''}" data-page="quiz">
                      <i class="fas fa-puzzle-piece"></i>
                  </button>
                  <button class="${state.currentPage === 'settings' ? 'active' : ''}" data-page="settings">
                      <i class="fas fa-cog"></i>
                  </button>
              </div>
          </div>

          <!-- Pages -->
          ${renderHomePage()}
          ${renderQuizPage()}
          ${renderSettingsPage()}

          <!-- Footer -->
          <div class="footer-credit">
              <i class="fas fa-code"></i> developed by <strong>Georg</strong> &nbsp;·&nbsp; Physics 112/3 &nbsp;·&nbsp; <i class="fas fa-globe-americas"></i> global
          </div>
      </div>
  `;

  root.innerHTML = html;
  attachEventListeners();
}

// ============================================================
// PAGE RENDERERS
// ============================================================

function renderHomePage() {
  const isHidden = state.currentPage !== 'home';
  const sectionQs = getQuestionsBySection(state.currentSection);
  const totalQuestions = sectionQs.length;

  return `
      <div class="page ${isHidden ? 'hidden' : ''}" id="page-home">
          <div class="home-grid">
              <div class="welcome-box">
                  <h2>⚡ Physics 112/3 Master Quiz</h2>
                  <p>Master all topics: Electromagnetism, AC Circuits, Thermodynamics, Mechanics & Electricity.</p>
                  <p style="font-size:0.9rem; color:#3b6e9e;">
                      <i class="fas fa-check-circle"></i> ${totalQuestions} questions in ${SECTION_META[state.currentSection]?.label || 'current'} section
                  </p>
                  <div class="section-cards">
                      ${SECTION_ORDER.map(id => {
                          const meta = SECTION_META[id];
                          const qs = getQuestionsBySection(id);
                          const isActive = id === state.currentSection;
                          return `
                              <div class="section-card ${isActive ? 'active-section' : ''}" data-section="${id}" style="${isActive ? 'border-color: #1a3b5d; background: #e8f0f8;' : ''}">
                                  <i class="fas ${meta.icon}"></i>
                                  <h4>${meta.label}</h4>
                                  <p>${qs.length} questions</p>
                                  ${isActive ? '<span style="font-size:0.7rem; color:#1a3b5d;">✓ active</span>' : ''}
                              </div>
                          `;
                      }).join('')}
                  </div>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:0 6px;">
                  <span style="color:#2e4c6a; font-size:0.9rem;">
                      <i class="fas fa-chevron-circle-right"></i> Click a section to start
                  </span>
                  <span style="color:#4d6a85; font-size:0.85rem;">
                      <i class="fas fa-layer-group"></i> ${ALL_QUESTIONS.length} total questions
                  </span>
              </div>
          </div>
      </div>
  `;
}

function renderQuizPage() {
  const isHidden = state.currentPage !== 'quiz';
  const sectionQs = getQuestionsBySection(state.currentSection);
  const total = sectionQs.length;

  if (total === 0) {
      return `
          <div class="page ${isHidden ? 'hidden' : ''}" id="page-quiz">
              <div style="padding:40px;text-align:center;color:#4d6a85;">
                  <i class="fas fa-database" style="font-size:2rem;margin-bottom:12px;"></i>
                  <p>No questions available in this section.</p>
              </div>
          </div>
      `;
  }

  // Ensure index is valid
  if (state.currentIndex >= total) state.currentIndex = total - 1;
  if (state.currentIndex < 0) state.currentIndex = 0;

  const q = sectionQs[state.currentIndex];
  const meta = SECTION_META[state.currentSection];

  return `
      <div class="page ${isHidden ? 'hidden' : ''}" id="page-quiz">
          <div class="quiz-top">
              <span class="section-badge">
                  <i class="fas ${meta.icon}"></i> ${meta.label}
                  <span style="font-weight:400;opacity:0.8;font-size:0.8rem;">${state.currentIndex+1}/${total}</span>
              </span>
              <span class="progress-text">
                  <i class="far fa-question-circle"></i> Q${state.currentIndex+1} of ${total}
              </span>
          </div>

          <div class="question-box">
              <div class="question-text">${q.q}</div>
              <div class="options">
                  ${q.opts.map((opt, idx) => {
                      const letter = String.fromCharCode(65 + idx);
                      let cls = 'option-btn';
                      let isCorrect = idx === q.ans;
                      let isSelected = state.selectedOption === idx;

                      if (state.isAnswered) {
                          cls += ' disabled-opt';
                          if (isCorrect) cls += ' correct';
                          if (isSelected && !isCorrect) cls += ' wrong';
                          if (isSelected && isCorrect) cls += ' correct';
                      }

                      return `
                          <div class="${cls}" data-optindex="${idx}" data-section="${state.currentSection}" data-qindex="${state.currentIndex}">
                              <span class="letter">${letter}</span> ${opt}
                          </div>
                      `;
                  }).join('')}
              </div>

              ${state.isAnswered && state.showExplanation ? `
                  <div class="explain-box">
                      <i class="fas ${state.selectedOption === q.ans ? 'fa-check-circle' : 'fa-times-circle'}" 
                         style="color:${state.selectedOption === q.ans ? '#1e8b5e' : '#c73b3b'};"></i>
                      <span>
                          ${state.selectedOption === q.ans 
                              ? '✅ Correct! ' + (q.explanation || 'Well done!') 
                              : '❌ Incorrect. ' + (q.explanation || 'The correct answer is ' + q.opts[q.ans] + '.')}
                      </span>
                  </div>
              ` : ''}

              ${state.isAnswered ? `
                  <div style="margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;">
                      <span style="font-size:0.85rem; color:#4d6a85;">
                          <i class="fas fa-info-circle"></i> ${state.selectedOption === q.ans ? 'Correct!' : 'Wrong answer'}
                      </span>
                  </div>
              ` : ''}
          </div>

          <div class="nav-buttons">
              <button class="nav-btn" id="prevBtn" ${state.currentIndex === 0 ? 'disabled' : ''}>
                  <i class="fas fa-arrow-left"></i> Previous
              </button>
              <div style="display:flex; gap:10px; flex-wrap:wrap;">
                  <button class="nav-btn" id="resetSectionBtn">
                      <i class="fas fa-undo-alt"></i> Reset
                  </button>
                  <button class="nav-btn primary" id="nextBtn" ${state.currentIndex === total-1 ? 'disabled' : ''}>
                      Next <i class="fas fa-arrow-right"></i>
                  </button>
              </div>
          </div>
      </div>
  `;
}

function renderSettingsPage() {
  const isHidden = state.currentPage !== 'settings';
  const sectionQs = getQuestionsBySection(state.currentSection);

  return `
      <div class="page ${isHidden ? 'hidden' : ''}" id="page-settings">
          <div class="settings-panel">
              <h3><i class="fas fa-sliders-h" style="margin-right:12px;"></i>Settings</h3>

              <div class="setting-item">
                  <label><i class="far fa-lightbulb"></i> Show explanation after answer</label>
                  <div class="toggle-switch ${state.showExplanation ? 'active' : ''}" id="toggleExplain"></div>
              </div>

              <div class="setting-item">
                  <label><i class="fas fa-palette"></i> Dark mode (coming soon)</label>
                  <div class="toggle-switch" id="toggleDark"></div>
              </div>

              <div style="margin-top:18px; background:#f0f6fc; border-radius:20px; padding:16px; color:#1f3d57;">
                  <i class="fas fa-info-circle"></i> 
                  <strong>Current section:</strong> ${SECTION_META[state.currentSection]?.label || state.currentSection} &nbsp;|&nbsp; 
                  <strong>Questions:</strong> ${sectionQs.length} &nbsp;|&nbsp; 
                  <strong>Total:</strong> ${ALL_QUESTIONS.length}
              </div>

              <div style="margin-top:16px; background:#f0f6fc; border-radius:20px; padding:16px; color:#1f3d57; display:flex; gap:16px; flex-wrap:wrap;">
                  ${SECTION_ORDER.map(id => {
                      const meta = SECTION_META[id];
                      const qs = getQuestionsBySection(id);
                      return `
                          <span style="font-size:0.85rem;">
                              <i class="fas ${meta.icon}"></i> ${meta.label}: ${qs.length}
                          </span>
                      `;
                  }).join('')}
              </div>
          </div>
      </div>
  `;
}

// ============================================================
// EVENT LISTENERS
// ============================================================

function attachEventListeners() {
  // Navigation icons
  document.querySelectorAll('.nav-icons button').forEach(btn => {
      btn.addEventListener('click', function() {
          const page = this.dataset.page;
          if (page) {
              state.currentPage = page;
              renderApp();
          }
      });
  });

  // Section cards (home page)
  document.querySelectorAll('.section-card').forEach(card => {
      card.addEventListener('click', function() {
          const section = this.dataset.section;
          if (section && SECTION_META[section]) {
              state.currentSection = section;
              state.currentIndex = 0;
              state.selectedOption = null;
              state.isAnswered = false;
              state.currentPage = 'quiz';
              renderApp();
          }
      });
  });

  // Option buttons (quiz page)
  document.querySelectorAll('.option-btn:not(.disabled-opt)').forEach(optEl => {
      optEl.addEventListener('click', function() {
          if (state.isAnswered) return;

          const idx = parseInt(this.dataset.optindex);
          const section = this.dataset.section;
          const qIndex = parseInt(this.dataset.qindex);

          // Verify we're on the right question
          const sectionQs = getQuestionsBySection(state.currentSection);
          if (qIndex !== state.currentIndex) return;

          state.selectedOption = idx;
          state.isAnswered = true;
          renderApp();
      });
  });

  // Previous button
  const prevBtn = document.getElementById('prevBtn');
  if (prevBtn) {
      prevBtn.addEventListener('click', function() {
          if (state.currentIndex > 0) {
              state.currentIndex--;
              state.selectedOption = null;
              state.isAnswered = false;
              renderApp();
          }
      });
  }

  // Next button
  const nextBtn = document.getElementById('nextBtn');
  if (nextBtn) {
      nextBtn.addEventListener('click', function() {
          const sectionQs = getQuestionsBySection(state.currentSection);
          if (state.currentIndex < sectionQs.length - 1) {
              state.currentIndex++;
              state.selectedOption = null;
              state.isAnswered = false;
              renderApp();
          }
      });
  }

  // Reset button
  const resetBtn = document.getElementById('resetSectionBtn');
  if (resetBtn) {
      resetBtn.addEventListener('click', function() {
          state.currentIndex = 0;
          state.selectedOption = null;
          state.isAnswered = false;
          renderApp();
      });
  }

  // Toggle explanation
  const toggleExplain = document.getElementById('toggleExplain');
  if (toggleExplain) {
      toggleExplain.addEventListener('click', function() {
          state.showExplanation = !state.showExplanation;
          this.classList.toggle('active');
          renderApp();
      });
  }

  // Toggle dark mode (placeholder)
  const toggleDark = document.getElementById('toggleDark');
  if (toggleDark) {
      toggleDark.addEventListener('click', function() {
          this.classList.toggle('active');
          // Future dark mode implementation
      });
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', function(e) {
      if (state.currentPage !== 'quiz') return;

      if (e.key === 'ArrowRight' || e.key === ' ') {
          const sectionQs = getQuestionsBySection(state.currentSection);
          if (state.currentIndex < sectionQs.length - 1) {
              state.currentIndex++;
              state.selectedOption = null;
              state.isAnswered = false;
              renderApp();
          }
          e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
          if (state.currentIndex > 0) {
              state.currentIndex--;
              state.selectedOption = null;
              state.isAnswered = false;
              renderApp();
          }
          e.preventDefault();
      } else if (e.key >= '1' && e.key <= '4') {
          const idx = parseInt(e.key) - 1;
          if (!state.isAnswered) {
              const sectionQs = getQuestionsBySection(state.currentSection);
              if (idx < sectionQs[state.currentIndex]?.opts?.length) {
                  state.selectedOption = idx;
                  state.isAnswered = true;
                  renderApp();
              }
          }
          e.preventDefault();
      } else if (e.key === 'r' || e.key === 'R') {
          state.currentIndex = 0;
          state.selectedOption = null;
          state.isAnswered = false;
          renderApp();
          e.preventDefault();
      }
  });

  // Show keyboard hints
  console.log('🔑 Keyboard shortcuts: 1-4 select answers, ← → navigate, R reset');
}

// ============================================================
// INITIALIZE APP
// ============================================================

// Set initial section from URL hash or default
function initFromURL() {
  const hash = window.location.hash.replace('#', '');
  if (hash && SECTION_META[hash]) {
      state.currentSection = hash;
  }
  if (hash === 'quiz') {
      state.currentPage = 'quiz';
  } else if (hash === 'settings') {
      state.currentPage = 'settings';
  }
}

// Handle hash changes
window.addEventListener('hashchange', function() {
  const hash = window.location.hash.replace('#', '');
  if (hash && SECTION_META[hash]) {
      state.currentSection = hash;
      state.currentPage = 'quiz';
      state.currentIndex = 0;
      state.selectedOption = null;
      state.isAnswered = false;
      renderApp();
  } else if (hash === 'quiz') {
      state.currentPage = 'quiz';
      renderApp();
  } else if (hash === 'settings') {
      state.currentPage = 'settings';
      renderApp();
  } else if (hash === 'home' || !hash) {
      state.currentPage = 'home';
      renderApp();
  }
});

// Start the app
initFromURL();
renderApp();

// Log startup info
console.log('========================================');
console.log('🔬 PHYSICS 112/3 QUIZ APP');
console.log('📚 Total Questions: ' + ALL_QUESTIONS.length);
console.log('📂 Sections:');
SECTION_ORDER.forEach(id => {
  const meta = SECTION_META[id];
  const qs = getQuestionsBySection(id);
  console.log(`   ${meta.label}: ${qs.length} questions`);
});
console.log('👨‍💻 Developed by Georg');
console.log('========================================');
console.log('🎯 Keyboard shortcuts:');
console.log('   Keys 1-4: Select answer');
console.log('   ← → : Navigate questions');
console.log('   R : Reset section');
console.log('   Space : Next question');
console.log('========================================');