import { strategicPlan } from './data.js';

// Application State
let currentSlide = 1;
const totalSlides = 8;
let activeTerm = 1;
let activeSafetyTab = 'physical';
let activeSessionType = 'odd'; // 'odd' or 'even'
let activeSessionPhase = null;
let isStickyPhase = false;

// DOM Elements
const slides = document.querySelectorAll('.slide');
const navDots = document.querySelectorAll('.tracker-dot');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const btnStartReview = document.getElementById('btn-start-review');

// Initial Setup
document.addEventListener('DOMContentLoaded', () => {
  initPresentation();
  initPillars();
  initLeadership();
  initCurriculum();
  initSessionDial();
  initSafetyNets();
  initUnlockSlider();
});

// ==========================================
// 1. PRESENTATION SLIDE CONTROLLER
// ==========================================
function initPresentation() {
  // Navigation dots click handlers
  navDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const targetSlide = parseInt(dot.getAttribute('data-slide'));
      goToSlide(targetSlide);
    });
  });

  // Slide controls button handlers
  btnPrev.addEventListener('click', () => {
    goToSlide(currentSlide - 1);
  });

  btnNext.addEventListener('click', () => {
    goToSlide(currentSlide + 1);
  });

  // Start button on cover page
  if (btnStartReview) {
    btnStartReview.addEventListener('click', () => {
      goToSlide(2);
    });
  }

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      goToSlide(currentSlide + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      goToSlide(currentSlide - 1);
    }
  });
}

function goToSlide(targetSlide) {
  if (targetSlide < 1 || targetSlide > totalSlides || targetSlide === currentSlide) return;

  const currentEl = document.getElementById(`slide-${currentSlide}`);
  const targetEl = document.getElementById(`slide-${targetSlide}`);

  // Transition Helper using View Transitions API
  const updateState = () => {
    if (currentEl) currentEl.classList.remove('active');
    if (targetEl) targetEl.classList.add('active');

    // Update navigation dots
    navDots.forEach(dot => {
      const slideNum = parseInt(dot.getAttribute('data-slide'));
      if (slideNum === targetSlide) {
        dot.classList.add('active');
        dot.setAttribute('aria-selected', 'true');
      } else {
        dot.classList.remove('active');
        dot.setAttribute('aria-selected', 'false');
      }
    });

    currentSlide = targetSlide;

    // Enable/Disable navigation buttons
    btnPrev.disabled = currentSlide === 1;
    btnNext.disabled = currentSlide === totalSlides;

    // Accessibility focus routing
    const heading = targetEl.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus();
    }
  };

  if (document.startViewTransition) {
    document.startViewTransition(() => updateState());
  } else {
    updateState();
  }
}

// ==========================================
// 2. PILLARS RENDER (SLIDE 2)
// ==========================================
function initPillars() {
  document.getElementById('school-vision-text').textContent = strategicPlan.schoolVision;
  document.getElementById('club-vision-text').textContent = strategicPlan.clubVision;

  const container = document.getElementById('club-mission-pillars');
  container.innerHTML = '';

  const colors = [
    { border: 'var(--accent-cyan)', rgb: '0, 255, 255', icon: '⚡' },
    { border: 'var(--accent-emerald)', rgb: '0, 255, 100', icon: '👑' },
    { border: 'var(--accent-gold)', rgb: '255, 200, 0', icon: '🤝' },
    { border: 'var(--accent-purple)', rgb: '180, 100, 255', icon: '🌍' }
  ];

  strategicPlan.clubMission.forEach((mission, i) => {
    const color = colors[i % colors.length];
    const card = document.createElement('div');
    card.className = 'pillar-card';
    card.style.setProperty('--card-accent', color.border);
    card.style.setProperty('--card-accent-rgb', color.rgb);
    card.setAttribute('tabindex', '0');

    card.innerHTML = `
      <div class="pillar-icon">${color.icon}</div>
      <h4 class="pillar-title">${mission.title}</h4>
      <p class="pillar-desc">${mission.desc}</p>
    `;

    container.appendChild(card);
  });
}

// ==========================================
// 3. LEADERSHIP & TEAM RENDER (SLIDE 3)
// ==========================================
function initLeadership() {
  // 1. Render Schedules
  const schedulesContainer = document.getElementById('schedules-container');
  schedulesContainer.innerHTML = '';
  strategicPlan.schedules.forEach(sched => {
    const el = document.createElement('div');
    el.className = 'schedule-tag';
    el.innerHTML = `
      <span style="font-weight:700;">${sched.group}</span>
      <span class="highlight-cyan">${sched.day} (${sched.duration})</span>
    `;
    schedulesContainer.appendChild(el);
  });

  // 2. Render Collaboration Systems
  const collabContainer = document.getElementById('collab-systems-container');
  collabContainer.innerHTML = '';
  strategicPlan.collaborationSystems.forEach(sys => {
    const el = document.createElement('div');
    el.className = 'collab-card';
    el.innerHTML = `
      <h4>${sys.title}</h4>
      <p>${sys.desc}</p>
    `;
    collabContainer.appendChild(el);
  });

  // 3. Render Team Nodes
  const nodesContainer = document.getElementById('team-nodes-container');
  nodesContainer.innerHTML = '';

  strategicPlan.team.forEach(member => {
    const node = document.createElement('button');
    node.className = 'team-node';
    node.id = `node-${member.id}`;
    node.setAttribute('aria-expanded', 'false');
    node.setAttribute('aria-controls', 'team-detail-panel');
    node.innerHTML = `
      <div class="avatar-sphere">${member.avatar}</div>
      <div class="node-info" style="text-align: left;">
        <h4>${member.name}</h4>
        <p>${member.role}</p>
      </div>
    `;

    node.addEventListener('click', () => selectTeamMember(member));
    nodesContainer.appendChild(node);
  });

  // Select Mr. Brian by default
  if (strategicPlan.team.length > 0) {
    selectTeamMember(strategicPlan.team[0]);
  }
}

function selectTeamMember(member) {
  // Highlight active node
  document.querySelectorAll('.team-node').forEach(node => {
    node.classList.remove('active');
    node.setAttribute('aria-expanded', 'false');
  });
  
  const activeNode = document.getElementById(`node-${member.id}`);
  if (activeNode) {
    activeNode.classList.add('active');
    activeNode.setAttribute('aria-expanded', 'true');
  }

  // Update Detail Panel
  const panel = document.getElementById('team-detail-panel');
  const roleEl = document.getElementById('detail-role');
  const nameEl = document.getElementById('detail-name');
  const campusEl = document.getElementById('detail-campus');
  const listEl = document.getElementById('detail-responsibilities-list');

  // View transitions for details
  const updateDetails = () => {
    roleEl.textContent = member.role;
    nameEl.textContent = member.name;
    campusEl.textContent = `${member.campus} Assignment`;
    
    listEl.innerHTML = '';
    member.responsibilities.forEach(resp => {
      const li = document.createElement('li');
      li.textContent = resp;
      listEl.appendChild(li);
    });

    panel.classList.add('active');
  };

  if (document.startViewTransition) {
    document.startViewTransition(() => updateDetails());
  } else {
    updateDetails();
  }
}

// ==========================================
// 4. CURRICULUM EXPLORER (SLIDE 4)
// ==========================================
const dialog = document.getElementById('week-detail-dialog');
const dialogClose = document.getElementById('btn-close-dialog');
let focusedCardBeforeOpen = null;

function initCurriculum() {
  const tabs = document.querySelectorAll('.term-tab');
  const searchInput = document.getElementById('curriculum-search');

  // Term selector tabs
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeTerm = parseInt(tab.getAttribute('data-term'));
      renderWeeks();
    });
  });

  // Search filter keyup
  searchInput.addEventListener('input', () => {
    renderWeeks(searchInput.value.trim());
  });

  // Modal close handler
  dialogClose.addEventListener('click', () => {
    dialog.close();
    if (focusedCardBeforeOpen) {
      focusedCardBeforeOpen.focus();
    }
  });

  // Initial render
  renderWeeks();
}

function renderWeeks(searchQuery = '') {
  const container = document.getElementById('weeks-grid-container');
  container.innerHTML = '';

  const isSearchActive = searchQuery.length > 0;
  const q = searchQuery.toLowerCase();

  const filteredWeeks = strategicPlan.curriculum.filter(week => {
    const matchesQuery = 
      week.title.toLowerCase().includes(q) ||
      week.strands.toLowerCase().includes(q) ||
      week.valueFocus.toLowerCase().includes(q) ||
      week.tuesday.toLowerCase().includes(q) ||
      week.thursday.toLowerCase().includes(q) ||
      week.lead.toLowerCase().includes(q);

    if (isSearchActive) {
      return matchesQuery;
    } else {
      return week.term === activeTerm && matchesQuery;
    }
  });

  if (filteredWeeks.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
        <p style="font-size:1.1rem;">No matching curriculum weeks found.</p>
        <p style="font-size:0.85rem; margin-top:0.5rem;">Try searching for other keywords like "microscope", "water", "logic", or "experiment".</p>
      </div>
    `;
    return;
  }

  filteredWeeks.forEach(week => {
    const card = document.createElement('div');
    card.className = 'week-card';
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'article');
    card.innerHTML = `
      <div>
        <div class="week-card-top">
          <span class="week-badge">Week ${week.week}</span>
          <span class="week-lead">Lead: ${week.lead}</span>
        </div>
        <h4>${week.title}</h4>
      </div>
      <div class="week-card-bottom">
        ${week.strands}
      </div>
    `;

    card.addEventListener('click', () => openWeekDetails(week, card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openWeekDetails(week, card);
      }
    });

    container.appendChild(card);
  });
}

function openWeekDetails(week, cardElement) {
  focusedCardBeforeOpen = cardElement;
  const dialogContent = document.getElementById('dialog-body-content');

  dialogContent.innerHTML = `
    <div class="dialog-section">
      <div class="section-label">Term & Week</div>
      <div class="section-val"><span class="highlight-cyan" style="font-weight:700;">Term ${week.term}</span> - Week ${week.week} (Lead Coordinator: <span class="highlight-cyan">${week.lead}</span>)</div>
    </div>
    <div class="dialog-section">
      <div class="section-label">Cambridge Strands</div>
      <div class="section-val" style="font-family: monospace; font-size:0.85rem; background: #ffffff; padding: 0.5rem 0.75rem; border-radius:4px; border: 1.5px solid var(--border-color); box-shadow: 1.5px 1.5px 0 var(--shadow-color); color: var(--text-main);">${week.strands}</div>
    </div>
    <div class="dialog-section">
      <div class="section-label">IPH Value Focus</div>
      <div class="section-val"><span class="highlight-gold" style="font-weight:600;">${week.valueFocus}</span></div>
    </div>
    <div class="dialog-section" style="border-top: 2px dashed var(--border-color); padding-top:1rem;">
      <div class="section-label" style="background: var(--accent-orange); color: #121212;">Theory &amp; Concepts</div>
      <div class="section-val" style="color: var(--text-main); font-weight: 500;">${week.tuesday}</div>
    </div>
    <div class="dialog-section" style="border-top: 2px dashed var(--border-color); padding-top:1rem;">
      <div class="section-label" style="background: var(--accent-emerald); color: #121212;">Garden &amp; Field Lab</div>
      <div class="section-val" style="color: var(--text-main); font-weight: 500;">${week.thursday}</div>
    </div>
    <div class="dialog-section" style="border-top: 2px dashed var(--border-color); padding-top:1rem;">
      <div class="section-label">Teacher Roles</div>
      <div class="section-val" style="font-size:0.85rem; color: var(--text-muted);">${week.roles}</div>
    </div>
  `;

  document.getElementById('dialog-title-id').textContent = week.title;
  dialog.showModal();
  dialogClose.focus();
}

// ==========================================
// 5. WEEKLY SESSION DIAL (SLIDE 5)
// ==========================================
function initSessionDial() {
  const toggleOdd = document.getElementById('btn-toggle-odd');
  const toggleEven = document.getElementById('btn-toggle-even');

  toggleOdd.addEventListener('click', () => {
    toggleOdd.classList.add('active');
    toggleEven.classList.remove('active');
    activeSessionType = 'odd';
    renderSessionStructure();
  });

  toggleEven.addEventListener('click', () => {
    toggleEven.classList.add('active');
    toggleOdd.classList.remove('active');
    activeSessionType = 'even';
    renderSessionStructure();
  });

  renderSessionStructure();
}

function renderSessionStructure() {
  const data = activeSessionType === 'odd' ? strategicPlan.oddWeekStructure : strategicPlan.evenWeekStructure;
  const colors = [
    'var(--accent-orange)', // Engage
    'var(--accent-gold)',   // Explore & Explain
    'var(--accent-cyan)',   // Elaborate
    'var(--accent-purple)'  // Evaluate
  ];
  const itemBgs = [
    'rgba(255, 100, 0, 0.1)',
    'rgba(255, 200, 0, 0.1)',
    'rgba(0, 255, 255, 0.1)',
    'rgba(180, 100, 255, 0.1)'
  ];

  // 1. Draw SVG Dial Segments
  const dialGroup = document.getElementById('dial-segments-group');
  dialGroup.innerHTML = '';

  const r = 75;
  const circumference = 2 * Math.PI * r; // 471.24
  
  // Segment values relative to 60 minutes
  const phaseDurations = [10, 15, 30, 5]; 
  
  let accumulatedPercent = 0;

  phaseDurations.forEach((mins, i) => {
    const percent = mins / 60;
    const arcLength = percent * circumference;
    const offset = circumference - (accumulatedPercent * circumference);

    const segment = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    segment.setAttribute('cx', '100');
    segment.setAttribute('cy', '100');
    segment.setAttribute('r', r.toString());
    segment.className.baseVal = 'dial-segment';
    segment.style.stroke = colors[i];
    segment.style.strokeDasharray = `${arcLength} ${circumference - arcLength}`;
    segment.style.strokeDashoffset = offset.toString();
    segment.id = `dial-seg-${i}`;

    segment.addEventListener('mouseenter', () => {
      if (!isStickyPhase) highlightPhase(i);
    });
    segment.addEventListener('mouseleave', () => unhighlightPhase());
    segment.addEventListener('click', (e) => {
      e.stopPropagation();
      highlightPhase(i, true);
    });

    dialGroup.appendChild(segment);
    accumulatedPercent += percent;
  });

  // 2. Render Timeline Checklist cards
  const timelineContainer = document.getElementById('session-timeline-container');
  timelineContainer.innerHTML = '';

  data.forEach((phase, i) => {
    const card = document.createElement('div');
    card.className = 'timeline-item';
    card.id = `timeline-card-${i}`;
    card.style.setProperty('--item-color', colors[i]);
    card.style.setProperty('--item-bg', itemBgs[i]);
    card.innerHTML = `
      <div class="timeline-time" style="background:${itemBgs[i]}; color:${colors[i]}">${phase.time}</div>
      <div class="timeline-content">
        <h4 style="color:${colors[i]}">${phase.name}</h4>
        <p>${phase.desc}</p>
      </div>
    `;

    card.addEventListener('mouseenter', () => {
      if (!isStickyPhase) highlightPhase(i);
    });
    card.addEventListener('mouseleave', () => unhighlightPhase());

    timelineContainer.appendChild(card);
  });
}

function highlightPhase(index, isSticky = false) {
  // Toggle off if clicking the already active sticky segment
  if (isSticky && activeSessionPhase === index && isStickyPhase) {
    unhighlightPhase(true);
    return;
  }

  // Clear previous non-sticky or sticky highlights
  unhighlightPhase(true);

  activeSessionPhase = index;
  isStickyPhase = isSticky;

  // Highlight Card
  const activeCard = document.getElementById(`timeline-card-${index}`);
  if (activeCard) activeCard.classList.add('active');

  // Enlarge/Glow SVG Dial Circle
  const activeSeg = document.getElementById(`dial-seg-${index}`);
  if (activeSeg) {
    activeSeg.style.strokeWidth = '38';
    activeSeg.style.filter = 'drop-shadow(0 0 8px currentColor)';
  }

  // Update center text to match minutes
  const phaseDurations = [10, 15, 30, 5];
  const phaseNames = ['Engage', 'Explore', 'Elaborate', 'Evaluate'];
  
  document.getElementById('dial-center-minutes').textContent = phaseDurations[index];
  document.getElementById('dial-center-minutes').style.color = `var(--accent-${phaseNames[index] === 'Engage' ? 'orange' : phaseNames[index] === 'Explore' ? 'gold' : phaseNames[index] === 'Elaborate' ? 'cyan' : 'purple'})`;
}

function unhighlightPhase(force = false) {
  // Do not unhighlight if sticky-locked, unless forced
  if (isStickyPhase && !force) return;

  if (activeSessionPhase === null) return;

  const card = document.getElementById(`timeline-card-${activeSessionPhase}`);
  if (card) card.classList.remove('active');

  const seg = document.getElementById(`dial-seg-${activeSessionPhase}`);
  if (seg) {
    seg.style.strokeWidth = '28';
    seg.style.filter = 'none';
  }

  document.getElementById('dial-center-minutes').textContent = '60';
  document.getElementById('dial-center-minutes').style.color = 'var(--text-main)';
  
  activeSessionPhase = null;
  isStickyPhase = false;
}

// ==========================================
// 6. SAFETY NETS TABS (SLIDE 6)
// ==========================================
function initSafetyNets() {
  const tabs = document.querySelectorAll('.btn-safety-tab');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      activeSafetyTab = tab.getAttribute('data-type');
      renderSafetyCards();
    });
  });

  renderSafetyCards();
}

function renderSafetyCards() {
  const container = document.getElementById('safety-cards-container');
  container.innerHTML = '';

  const data = strategicPlan.safetyNets[activeSafetyTab];
  const accent = activeSafetyTab === 'physical' ? 'var(--accent-cyan)' : activeSafetyTab === 'student' ? 'var(--accent-emerald)' : 'var(--accent-purple)';

  data.forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'safety-card';
    card.style.borderLeft = `3px solid ${accent}`;
    card.innerHTML = `
      <h4 style="color:${accent};">${i + 1}. ${item.title}</h4>
      <p>${item.desc}</p>
    `;
    container.appendChild(card);
  });
}

// ==========================================
// 8. DRAG TO UNLOCK PROPOSAL BOARD (SLIDE 8)
// ==========================================
function initUnlockSlider() {
  const slider = document.getElementById('approve-slider');
  const handle = document.getElementById('slider-handle');
  const glow = document.getElementById('slider-glow');
  const text = document.getElementById('slider-text');

  let isDragging = false;
  let startX = 0;
  let maxOffset = 0;

  // Initialize bounds
  const updateBounds = () => {
    maxOffset = slider.clientWidth - handle.clientWidth - 10; // 5px padding on both sides
  };
  
  updateBounds();
  window.addEventListener('resize', updateBounds);

  const startDrag = (clientX) => {
    isDragging = true;
    startX = clientX - handle.offsetLeft;
    handle.style.transition = 'none';
    glow.style.transition = 'none';
  };

  const moveDrag = (clientX) => {
    if (!isDragging) return;
    let offset = clientX - startX;
    
    // Bounds check
    if (offset < 5) offset = 5;
    if (offset > maxOffset + 5) offset = maxOffset + 5;

    // Apply offset
    handle.style.left = `${offset}px`;
    const percent = ((offset - 5) / maxOffset) * 100;
    glow.style.width = `${percent}%`;

    // Fade text based on handle position
    text.style.opacity = (1 - (percent / 80)).toString();

    // Check for success unlock (> 98%)
    if (percent >= 98) {
      triggerApprovalUnlock();
    }
  };

  const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;

    // Reset back to original position with smooth transition
    handle.style.transition = 'left 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
    glow.style.transition = 'width 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';
    text.style.opacity = '1';

    handle.style.left = '5px';
    glow.style.width = '0%';
  };

  // Mouse Events
  handle.addEventListener('mousedown', (e) => startDrag(e.clientX));
  window.addEventListener('mousemove', (e) => moveDrag(e.clientX));
  window.addEventListener('mouseup', endDrag);

  // Touch Events (Mobile Support)
  handle.addEventListener('touchstart', (e) => startDrag(e.touches[0].clientX));
  window.addEventListener('touchmove', (e) => moveDrag(e.touches[0].clientX));
  window.addEventListener('touchend', endDrag);

  // Keyboard accessibility: space or enter slides to right
  handle.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      triggerApprovalUnlock();
    }
  });
}

function triggerApprovalUnlock() {
  // Prevent duplicate triggerings
  if (document.getElementById('approval-card-success').classList.contains('active')) return;

  const cardMain = document.getElementById('approval-card-main');
  const cardSuccess = document.getElementById('approval-card-success');

  const showSuccess = () => {
    cardMain.style.display = 'none';
    cardSuccess.classList.add('active');
    
    // Disable slide controls to lock user on approval screen
    btnPrev.disabled = true;
    btnNext.disabled = true;
    
    // Remove navigation dots click handlers
    document.getElementById('proposal-nav').style.pointerEvents = 'none';
    document.getElementById('proposal-nav').style.opacity = '0.5';
  };

  if (document.startViewTransition) {
    document.startViewTransition(() => showSuccess());
  } else {
    showSuccess();
  }

  // Shoot Confetti!
  fireConfettiCelebration();
}

function fireConfettiCelebration() {
  if (typeof window.confetti !== 'function') return;

  const duration = 5 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

  const randomInRange = (min, max) => Math.random() * (max - min) + min;

  const interval = setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    // Confetti from left and right corners
    window.confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
    window.confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
  }, 250);
}
