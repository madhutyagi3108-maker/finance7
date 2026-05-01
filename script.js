/* ============================================ */
/* InvestWise – Smart Investment Planner         */
/* Main JavaScript File                          */
/* ============================================ */

// ===========================
// DOM Ready
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initHeroCounters();
  initToolTabs();
  initSIPCalculator();
  initRetirementCalculator();
  initEmergencyFundPlanner();
  initRiskQuiz();
  initGrowthCounters();
  initGrowthChart();
  initAntigravity();
  initSmoothScroll();

  // Trigger initial SIP calculation
  calculateSIP();
});

// ===========================
// NAVBAR – Scroll Effect & Mobile Toggle
// ===========================
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');

  // Scroll effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Mobile hamburger toggle
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close mobile nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });
}

// ===========================
// SCROLL REVEAL ANIMATIONS
// ===========================
function initScrollAnimations() {
  // CSS handles the initial fadeSlideUp animation automatically
  // JS adds 'visible' class for any additional styling hooks
  const elements = document.querySelectorAll('.animate-on-scroll');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });

    elements.forEach(el => observer.observe(el));
  } else {
    // Fallback for environments without IntersectionObserver
    elements.forEach(el => el.classList.add('visible'));
  }
}

// ===========================
// HERO COUNTER ANIMATION
// ===========================
function initHeroCounters() {
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNumbers.forEach(el => observer.observe(el));
}

/**
 * Animate a number from 0 to data-target
 */
function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 2000;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);

    el.textContent = current.toLocaleString('en-IN');

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ===========================
// TOOL TABS
// ===========================
function initToolTabs() {
  const tabs = document.querySelectorAll('.tool-tab');
  const panels = document.querySelectorAll('.tool-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const toolName = tab.dataset.tool;

      // Update active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Update active panel
      panels.forEach(p => {
        p.classList.remove('active');
        if (p.dataset.tool === toolName) {
          p.classList.add('active');
        }
      });
    });
  });
}

// ===========================
// SIP CALCULATOR
// ===========================
function initSIPCalculator() {
  const amountInput = document.getElementById('sip-amount');
  const amountRange = document.getElementById('sip-amount-range');
  const rateInput = document.getElementById('sip-rate');
  const rateRange = document.getElementById('sip-rate-range');
  const yearsInput = document.getElementById('sip-years');
  const yearsRange = document.getElementById('sip-years-range');
  const calcBtn = document.getElementById('btn-calc-sip');

  // Sync range and number inputs
  syncInputs(amountInput, amountRange);
  syncInputs(rateInput, rateRange);
  syncInputs(yearsInput, yearsRange);

  // Calculate on button click
  calcBtn.addEventListener('click', calculateSIP);

  // Also calculate on input change
  [amountInput, amountRange, rateInput, rateRange, yearsInput, yearsRange].forEach(el => {
    el.addEventListener('input', calculateSIP);
  });
}

function syncInputs(numberInput, rangeInput) {
  numberInput.addEventListener('input', () => {
    rangeInput.value = numberInput.value;
  });
  rangeInput.addEventListener('input', () => {
    numberInput.value = rangeInput.value;
  });
}

function calculateSIP() {
  const monthly = parseFloat(document.getElementById('sip-amount').value) || 0;
  const annualRate = parseFloat(document.getElementById('sip-rate').value) || 0;
  const years = parseInt(document.getElementById('sip-years').value) || 0;

  const monthlyRate = annualRate / 12 / 100;
  const months = years * 12;
  const invested = monthly * months;

  let totalValue = 0;
  if (monthlyRate > 0) {
    totalValue = monthly * (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
  } else {
    totalValue = invested;
  }

  const returns = totalValue - invested;

  // Update display
  document.getElementById('sip-total').textContent = formatCurrency(totalValue);
  document.getElementById('sip-invested').textContent = formatCurrency(invested);
  document.getElementById('sip-returns').textContent = formatCurrency(returns);

  // Update progress ring
  const progressCircle = document.getElementById('sip-progress');
  const circumference = 2 * Math.PI * 85; // radius = 85
  const investedRatio = invested / totalValue;
  const offset = circumference * investedRatio;
  progressCircle.style.strokeDasharray = circumference;
  progressCircle.style.strokeDashoffset = offset;
}

// ===========================
// RETIREMENT GOAL CALCULATOR
// ===========================
function initRetirementCalculator() {
  const calcBtn = document.getElementById('btn-calc-ret');
  calcBtn.addEventListener('click', calculateRetirement);
}

function calculateRetirement() {
  const currentAge = parseInt(document.getElementById('ret-age').value) || 22;
  const retireAge = parseInt(document.getElementById('ret-retire-age').value) || 60;
  const monthlyExpense = parseFloat(document.getElementById('ret-monthly').value) || 30000;
  const inflation = parseFloat(document.getElementById('ret-inflation').value) || 6;
  const expectedReturn = parseFloat(document.getElementById('ret-return').value) || 12;

  const yearsToRetire = retireAge - currentAge;
  const yearsInRetirement = 25; // Assume 25 years post-retirement

  // Future monthly expense at retirement
  const futureMonthlyExpense = monthlyExpense * Math.pow(1 + inflation / 100, yearsToRetire);
  const futureAnnualExpense = futureMonthlyExpense * 12;

  // Corpus needed (Present Value of annuity for retirement years, adjusted for inflation)
  const realReturn = ((1 + expectedReturn / 100) / (1 + inflation / 100)) - 1;
  let corpus = 0;
  if (realReturn > 0) {
    corpus = futureAnnualExpense * ((1 - Math.pow(1 + realReturn, -yearsInRetirement)) / realReturn);
  } else {
    corpus = futureAnnualExpense * yearsInRetirement;
  }

  // Monthly SIP needed to reach corpus
  const monthlyRate = expectedReturn / 12 / 100;
  const totalMonths = yearsToRetire * 12;
  let sipNeeded = 0;
  if (monthlyRate > 0 && totalMonths > 0) {
    sipNeeded = corpus / (((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate));
  }

  // Update display with animation
  animateValue('ret-corpus', formatCurrency(corpus));
  animateValue('ret-sip', formatCurrency(sipNeeded));
  animateValue('ret-years-left', `${yearsToRetire} yrs`);
  animateValue('ret-future-expense', formatCurrency(futureMonthlyExpense));
}

function animateValue(elementId, value) {
  const el = document.getElementById(elementId);
  el.style.opacity = '0';
  el.style.transform = 'translateY(10px)';
  setTimeout(() => {
    el.textContent = value;
    el.style.transition = 'all 0.4s ease';
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
  }, 100);
}

// ===========================
// EMERGENCY FUND PLANNER
// ===========================
function initEmergencyFundPlanner() {
  const calcBtn = document.getElementById('btn-calc-em');
  const monthsInput = document.getElementById('em-months');
  const monthsRange = document.getElementById('em-months-range');

  syncInputs(monthsInput, monthsRange);
  calcBtn.addEventListener('click', calculateEmergencyFund);
}

function calculateEmergencyFund() {
  const monthlyExpense = parseFloat(document.getElementById('em-monthly').value) || 25000;
  const monthsCoverage = parseInt(document.getElementById('em-months').value) || 6;
  const currentSavings = parseFloat(document.getElementById('em-existing').value) || 0;
  const monthlySaving = parseFloat(document.getElementById('em-save').value) || 5000;

  const target = monthlyExpense * monthsCoverage;
  const needed = Math.max(0, target - currentSavings);
  const monthsToGoal = monthlySaving > 0 ? Math.ceil(needed / monthlySaving) : 0;
  const progressPct = Math.min(100, (currentSavings / target) * 100);

  animateValue('em-target', formatCurrency(target));
  animateValue('em-needed', formatCurrency(needed));
  animateValue('em-time', `${monthsToGoal} months`);
  animateValue('em-progress-pct', `${Math.round(progressPct)}%`);

  // Animate progress bar
  setTimeout(() => {
    document.getElementById('em-progress-fill').style.width = `${progressPct}%`;
  }, 200);
}

// ===========================
// RISK PROFILE QUIZ
// ===========================
const quizQuestions = [
  {
    question: "If your investment drops 20% in a month, what do you do?",
    options: [
      { text: "Sell everything immediately", score: 1 },
      { text: "Wait and watch for a few weeks", score: 2 },
      { text: "Hold – it's a long-term game", score: 3 },
      { text: "Buy more at a discount!", score: 4 }
    ]
  },
  {
    question: "How long can you stay invested without needing the money?",
    options: [
      { text: "Less than 1 year", score: 1 },
      { text: "1–3 years", score: 2 },
      { text: "3–7 years", score: 3 },
      { text: "7+ years", score: 4 }
    ]
  },
  {
    question: "Which portfolio sounds best to you?",
    options: [
      { text: "100% Fixed Deposits", score: 1 },
      { text: "70% Debt + 30% Equity", score: 2 },
      { text: "50% Equity + 50% Debt", score: 3 },
      { text: "80%+ Equity + some crypto", score: 4 }
    ]
  },
  {
    question: "What motivates you most in investing?",
    options: [
      { text: "Capital protection above all", score: 1 },
      { text: "Stable, inflation-beating returns", score: 2 },
      { text: "Long-term wealth building", score: 3 },
      { text: "Maximum returns, max risk accepted", score: 4 }
    ]
  },
  {
    question: "How do you react to market news about a crash?",
    options: [
      { text: "Panic and consider exiting", score: 1 },
      { text: "Worry but stay invested", score: 2 },
      { text: "Ignore – I trust my strategy", score: 3 },
      { text: "Get excited – time to buy!", score: 4 }
    ]
  }
];

function initRiskQuiz() {
  const container = document.getElementById('quiz-questions');
  const submitBtn = document.getElementById('btn-quiz-submit');
  const retakeBtn = document.getElementById('btn-quiz-retake');

  // Render quiz questions
  quizQuestions.forEach((q, qIndex) => {
    const qDiv = document.createElement('div');
    qDiv.className = 'quiz-question-item';
    qDiv.innerHTML = `
      <p class="quiz-question-text">${qIndex + 1}. ${q.question}</p>
      <div class="quiz-options">
        ${q.options.map((opt, oIndex) => `
          <label class="quiz-option" data-q="${qIndex}" data-score="${opt.score}">
            <input type="radio" name="quiz-q-${qIndex}" value="${opt.score}" />
            ${opt.text}
          </label>
        `).join('')}
      </div>
    `;
    container.appendChild(qDiv);
  });

  // Handle option selection
  container.addEventListener('change', (e) => {
    if (e.target.type === 'radio') {
      const qIndex = e.target.closest('.quiz-option').dataset.q;
      // Remove selected class from siblings
      container.querySelectorAll(`[data-q="${qIndex}"]`).forEach(opt => opt.classList.remove('selected'));
      e.target.closest('.quiz-option').classList.add('selected');

      // Enable submit if all questions answered
      const answered = container.querySelectorAll('input[type="radio"]:checked').length;
      submitBtn.disabled = answered < quizQuestions.length;
    }
  });

  // Submit quiz
  submitBtn.addEventListener('click', evaluateQuiz);

  // Retake quiz
  retakeBtn.addEventListener('click', () => {
    document.getElementById('quiz-panel').style.display = '';
    document.getElementById('quiz-results').style.display = 'none';
    container.querySelectorAll('input[type="radio"]').forEach(r => r.checked = false);
    container.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
    submitBtn.disabled = true;
  });
}

function evaluateQuiz() {
  const radios = document.querySelectorAll('#quiz-questions input[type="radio"]:checked');
  let totalScore = 0;
  radios.forEach(r => totalScore += parseInt(r.value));

  const maxScore = quizQuestions.length * 4;
  const percentage = (totalScore / maxScore) * 100;

  let profile = {};
  if (percentage <= 30) {
    profile = {
      icon: '🛡️',
      title: 'Conservative Investor',
      desc: 'You prioritize safety over returns. Capital protection is your #1 goal. You sleep well knowing your money is safe.',
      recommendations: [
        '✅ Fixed Deposits & RDs',
        '✅ Government Bonds & PPF',
        '✅ Debt Mutual Funds',
        '✅ Senior Citizen Savings Scheme'
      ]
    };
  } else if (percentage <= 55) {
    profile = {
      icon: '⚖️',
      title: 'Balanced Investor',
      desc: 'You want steady growth without extreme volatility. A balanced mix of equity and debt suits your temperament.',
      recommendations: [
        '✅ Balanced / Hybrid Mutual Funds',
        '✅ Large-Cap Index Funds',
        '✅ NPS (National Pension System)',
        '✅ Corporate Bonds'
      ]
    };
  } else if (percentage <= 80) {
    profile = {
      icon: '📈',
      title: 'Growth Investor',
      desc: 'You\'re comfortable with market swings and focused on long-term wealth creation. You understand patience pays off.',
      recommendations: [
        '✅ Equity Mutual Funds (Flexi/Multi-Cap)',
        '✅ Nifty 50 / Nifty Next 50 Index',
        '✅ Direct Stock Portfolio',
        '✅ International Funds'
      ]
    };
  } else {
    profile = {
      icon: '🔥',
      title: 'Aggressive Investor',
      desc: 'You chase maximum returns and thrive on risk. Market crashes don\'t scare you — they excite you!',
      recommendations: [
        '✅ Small & Mid-Cap Stocks',
        '✅ Sectoral / Thematic Funds',
        '✅ Crypto allocation (5-10%)',
        '✅ Startup / Angel Investing'
      ]
    };
  }

  // Display results
  document.getElementById('quiz-panel').style.display = 'none';
  document.getElementById('quiz-results').style.display = 'block';
  document.getElementById('quiz-result-icon').textContent = profile.icon;
  document.getElementById('quiz-result-title').textContent = profile.title;
  document.getElementById('quiz-result-desc').textContent = profile.desc;
  document.getElementById('quiz-meter-fill').style.width = `${percentage}%`;

  const recsContainer = document.getElementById('quiz-recommendations');
  recsContainer.innerHTML = profile.recommendations.map(r =>
    `<div class="quiz-rec-item">${r}</div>`
  ).join('');
}

// ===========================
// GROWTH COUNTERS (Animated)
// ===========================
function initGrowthCounters() {
  const counters = document.querySelectorAll('.gc-value[data-target]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateGrowthCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

function animateGrowthCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 2500;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);

    el.textContent = '₹' + formatNumber(current);

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ===========================
// GROWTH CHART (Canvas)
// ===========================
function initGrowthChart() {
  const chartBtns = document.querySelectorAll('.chart-btn');
  const canvas = document.getElementById('growth-chart');

  // Draw initial chart
  drawGrowthChart(5000, 12);

  // Handle chart button clicks
  chartBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      chartBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const monthly = parseInt(btn.dataset.monthly);
      const rate = parseInt(btn.dataset.rate);
      drawGrowthChart(monthly, rate);
    });
  });

  // Resize chart on window resize
  window.addEventListener('resize', () => {
    const activeBtn = document.querySelector('.chart-btn.active');
    if (activeBtn) {
      drawGrowthChart(parseInt(activeBtn.dataset.monthly), parseInt(activeBtn.dataset.rate));
    }
  });
}

function drawGrowthChart(monthly, annualRate) {
  const canvas = document.getElementById('growth-chart');
  const ctx = canvas.getContext('2d');

  // Set canvas size to match CSS display size
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * 2; // 2x for retina
  canvas.height = rect.height * 2;
  ctx.scale(2, 2);

  const width = rect.width;
  const height = rect.height;
  const padding = { top: 30, right: 30, bottom: 50, left: 80 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Generate data points (30 years)
  const years = 30;
  const monthlyRate = annualRate / 12 / 100;
  const investedData = [];
  const totalData = [];

  for (let y = 0; y <= years; y++) {
    const months = y * 12;
    const invested = monthly * months;
    let total = 0;
    if (monthlyRate > 0 && months > 0) {
      total = monthly * (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
    } else {
      total = invested;
    }
    investedData.push(invested);
    totalData.push(total);
  }

  const maxValue = Math.max(...totalData);

  // Clear canvas
  ctx.clearRect(0, 0, width, height);

  // Draw grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  const gridLines = 5;
  for (let i = 0; i <= gridLines; i++) {
    const y = padding.top + (chartHeight / gridLines) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(padding.left + chartWidth, y);
    ctx.stroke();

    // Y-axis labels
    const value = maxValue - (maxValue / gridLines) * i;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    ctx.fillText(formatChartLabel(value), padding.left - 10, y + 4);
  }

  // X-axis labels
  ctx.textAlign = 'center';
  for (let y = 0; y <= years; y += 5) {
    const x = padding.left + (chartWidth / years) * y;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = '11px Inter';
    ctx.fillText(`${y}Y`, x, height - padding.bottom + 25);
  }

  // Animate the chart drawing
  animateChart(ctx, investedData, totalData, maxValue, padding, chartWidth, chartHeight, years);
}

function animateChart(ctx, investedData, totalData, maxValue, padding, chartWidth, chartHeight, years) {
  const duration = 1500;
  const startTime = performance.now();

  function draw(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const pointsToShow = Math.ceil(eased * totalData.length);

    // Clear chart area only
    ctx.clearRect(padding.left, padding.top - 5, chartWidth + 5, chartHeight + 5);

    // Redraw grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartHeight / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
    }

    // Draw total value area (gradient fill)
    const totalGrad = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
    totalGrad.addColorStop(0, 'rgba(123, 47, 247, 0.3)');
    totalGrad.addColorStop(1, 'rgba(123, 47, 247, 0)');

    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);
    for (let i = 0; i < pointsToShow; i++) {
      const x = padding.left + (chartWidth / years) * i;
      const y = padding.top + chartHeight - (totalData[i] / maxValue) * chartHeight;
      if (i === 0) ctx.lineTo(x, y);
      else ctx.lineTo(x, y);
    }
    const lastX = padding.left + (chartWidth / years) * (pointsToShow - 1);
    ctx.lineTo(lastX, padding.top + chartHeight);
    ctx.closePath();
    ctx.fillStyle = totalGrad;
    ctx.fill();

    // Draw invested area
    const investedGrad = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
    investedGrad.addColorStop(0, 'rgba(0, 212, 255, 0.2)');
    investedGrad.addColorStop(1, 'rgba(0, 212, 255, 0)');

    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top + chartHeight);
    for (let i = 0; i < pointsToShow; i++) {
      const x = padding.left + (chartWidth / years) * i;
      const y = padding.top + chartHeight - (investedData[i] / maxValue) * chartHeight;
      ctx.lineTo(x, y);
    }
    const lastX2 = padding.left + (chartWidth / years) * (pointsToShow - 1);
    ctx.lineTo(lastX2, padding.top + chartHeight);
    ctx.closePath();
    ctx.fillStyle = investedGrad;
    ctx.fill();

    // Draw total value line
    ctx.beginPath();
    ctx.strokeStyle = '#7b2ff7';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    for (let i = 0; i < pointsToShow; i++) {
      const x = padding.left + (chartWidth / years) * i;
      const y = padding.top + chartHeight - (totalData[i] / maxValue) * chartHeight;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw invested line
    ctx.beginPath();
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < pointsToShow; i++) {
      const x = padding.left + (chartWidth / years) * i;
      const y = padding.top + chartHeight - (investedData[i] / maxValue) * chartHeight;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw dots at end points
    if (pointsToShow > 0) {
      const lastIdx = pointsToShow - 1;
      // Total dot
      const tx = padding.left + (chartWidth / years) * lastIdx;
      const ty = padding.top + chartHeight - (totalData[lastIdx] / maxValue) * chartHeight;
      ctx.beginPath();
      ctx.arc(tx, ty, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#7b2ff7';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Invested dot
      const ix = padding.left + (chartWidth / years) * lastIdx;
      const iy = padding.top + chartHeight - (investedData[lastIdx] / maxValue) * chartHeight;
      ctx.beginPath();
      ctx.arc(ix, iy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#00d4ff';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (progress < 1) {
      requestAnimationFrame(draw);
    }
  }

  requestAnimationFrame(draw);
}

// ===========================
// ANTIGRAVITY MODE
// ===========================
function initAntigravity() {
  const btnNav = document.getElementById('btn-antigravity');
  const btnBig = document.getElementById('btn-antigravity-big');
  let isActive = false;

  function toggleAntigravity() {
    isActive = !isActive;
    document.body.classList.toggle('antigravity-active', isActive);
    btnNav.classList.toggle('active', isActive);
    btnBig.classList.toggle('active', isActive);

    if (isActive) {
      btnNav.textContent = '🌍 Normal Mode';
      btnBig.querySelector('span').textContent = '🌍 Deactivate Antigravity';

      // Make elements draggable
      enableDragging();
    } else {
      btnNav.textContent = '🚀 Antigravity';
      btnBig.querySelector('span').textContent = '🚀 Activate Antigravity';

      // Disable dragging and reset positions
      disableDragging();
    }
  }

  btnNav.addEventListener('click', toggleAntigravity);
  btnBig.addEventListener('click', toggleAntigravity);
}

// ===========================
// DRAGGABLE ELEMENTS (Antigravity Advanced Feature)
// ===========================
let draggableElements = [];

function enableDragging() {
  const selectors = '.about-card, .learn-card, .growth-counter, .inspiration-card';
  const elements = document.querySelectorAll(selectors);

  elements.forEach(el => {
    el.style.cursor = 'grab';
    el.setAttribute('draggable', 'false'); // Prevent native drag

    const handlers = {
      mousedown: onDragStart,
      touchstart: onDragStart
    };

    el._dragHandlers = handlers;
    el.addEventListener('mousedown', handlers.mousedown);
    el.addEventListener('touchstart', handlers.touchstart, { passive: false });

    draggableElements.push(el);
  });
}

function disableDragging() {
  draggableElements.forEach(el => {
    el.style.cursor = '';
    el.style.transform = '';
    el.style.position = '';
    el.style.zIndex = '';

    if (el._dragHandlers) {
      el.removeEventListener('mousedown', el._dragHandlers.mousedown);
      el.removeEventListener('touchstart', el._dragHandlers.touchstart);
      delete el._dragHandlers;
    }
  });
  draggableElements = [];
}

function onDragStart(e) {
  if (!document.body.classList.contains('antigravity-active')) return;

  e.preventDefault();
  const el = e.currentTarget;
  el.style.cursor = 'grabbing';
  el.style.zIndex = '1000';
  el.style.transition = 'none';
  el.style.animation = 'none';

  const startX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
  const startY = e.type === 'touchstart' ? e.touches[0].clientY : e.clientY;

  // Get current transform values
  const rect = el.getBoundingClientRect();
  let offsetX = 0;
  let offsetY = 0;

  function onMove(moveEvent) {
    const currentX = moveEvent.type === 'touchmove' ? moveEvent.touches[0].clientX : moveEvent.clientX;
    const currentY = moveEvent.type === 'touchmove' ? moveEvent.touches[0].clientY : moveEvent.clientY;

    offsetX = currentX - startX;
    offsetY = currentY - startY;

    el.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${offsetX * 0.05}deg)`;
  }

  function onEnd() {
    el.style.cursor = 'grab';
    el.style.zIndex = '';
    el.style.transition = 'transform 0.5s ease';

    // Spring back effect
    setTimeout(() => {
      el.style.transform = `translate(${offsetX * 0.3}px, ${offsetY * 0.3}px)`;
    }, 0);

    setTimeout(() => {
      el.style.transform = '';
      el.style.transition = '';
      el.style.animation = '';
    }, 500);

    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onEnd);
    document.removeEventListener('touchmove', onMove);
    document.removeEventListener('touchend', onEnd);
  }

  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onEnd);
  document.addEventListener('touchmove', onMove, { passive: false });
  document.addEventListener('touchend', onEnd);
}

// ===========================
// SMOOTH SCROLL
// ===========================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

/**
 * Format number to Indian currency format
 */
function formatCurrency(num) {
  if (num >= 10000000) {
    return '₹' + (num / 10000000).toFixed(1) + 'Cr';
  } else if (num >= 100000) {
    return '₹' + (num / 100000).toFixed(1) + 'L';
  } else if (num >= 1000) {
    return '₹' + (num / 1000).toFixed(1) + 'K';
  }
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

/**
 * Format number with commas (Indian format)
 */
function formatNumber(num) {
  if (num >= 10000000) {
    return (num / 10000000).toFixed(2) + ' Cr';
  } else if (num >= 100000) {
    return (num / 100000).toFixed(2) + ' L';
  }
  return num.toLocaleString('en-IN');
}

/**
 * Format chart axis labels
 */
function formatChartLabel(num) {
  if (num >= 10000000) {
    return '₹' + (num / 10000000).toFixed(0) + 'Cr';
  } else if (num >= 100000) {
    return '₹' + (num / 100000).toFixed(0) + 'L';
  } else if (num >= 1000) {
    return '₹' + (num / 1000).toFixed(0) + 'K';
  }
  return '₹' + num;
}
