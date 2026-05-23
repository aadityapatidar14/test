/**
 * ==========================================================================
 * Zenith - Premium Personal Finance & Wealth Dashboard Application Engine
 * ==========================================================================
 */

class ZenithApp {
  constructor() {
    this.state = {
      transactions: [],
      budgets: {},
      goals: [],
      theme: 'dark',
      activeView: 'dashboard',
      txFilter: 'all',
      searchQuery: ''
    };

    // Chart References
    this.charts = {
      balance: null,
      category: null,
      projection: null
    };

    // Category Color Mapping (HSL)
    this.categoryColors = {
      Housing: 'hsl(262, 80%, 58%)',
      Groceries: 'hsl(142, 70%, 45%)',
      Utilities: 'hsl(200, 80%, 50%)',
      Entertainment: 'hsl(350, 80%, 60%)',
      Transport: 'hsl(38, 85%, 50%)',
      Salary: 'hsl(160, 60%, 40%)',
      Investments: 'hsl(180, 75%, 45%)',
      Other: 'hsl(240, 10%, 60%)'
    };

    // Core Constants
    this.STORAGE_KEY = 'zenith_dashboard_state';
  }

  // --- INITIALIZE APPLICATION ---
  init() {
    this.loadState();
    this.registerEventListeners();
    this.applyTheme();
    this.switchView(this.state.activeView);
    this.updateDashboardMetrics();
    this.renderTransactionsTable();
    this.renderBudgetsView();
    this.renderGoalsView();
    this.calcProjections();
    this.checkSmartInsights();
  }

  // --- LOCALSTORAGE PERSISTENCE SYSTEM ---
  loadState() {
    const rawData = localStorage.getItem(this.STORAGE_KEY);
    if (rawData) {
      try {
        this.state = JSON.parse(rawData);
        // Sync active UI filters on start
        this.state.txFilter = 'all';
        this.state.searchQuery = '';
      } catch (e) {
        console.error("State parsing corrupted, loading mock data instead.", e);
        this.loadMockData();
      }
    } else {
      this.loadMockData();
    }
  }

  saveState() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
  }

  loadMockData() {
    const currentDateStr = new Date().toISOString().split('T')[0];
    const prevDateStr = (daysAgo) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      return d.toISOString().split('T')[0];
    };

    this.state.transactions = [
      { id: 'tx-1', name: 'Premium Salary', type: 'income', amount: 5500, category: 'Salary', date: prevDateStr(14) },
      { id: 'tx-2', name: 'Penthouse Apartment Rent', type: 'expense', amount: 1800, category: 'Housing', date: prevDateStr(12) },
      { id: 'tx-3', name: 'Organic Supermarket Store', type: 'expense', amount: 320, category: 'Groceries', date: prevDateStr(9) },
      { id: 'tx-4', name: 'Cyberpunk OLED Screen', type: 'expense', amount: 450, category: 'Entertainment', date: prevDateStr(6) },
      { id: 'tx-5', name: 'Fiber Electric Grid bill', type: 'expense', amount: 180, category: 'Utilities', date: prevDateStr(4) },
      { id: 'tx-6', name: 'Apex Investment Index ETF', type: 'expense', amount: 800, category: 'Investments', date: prevDateStr(3) },
      { id: 'tx-7', name: 'High-speed Supercharger charging', type: 'expense', amount: 75, category: 'Transport', date: prevDateStr(1) }
    ];

    this.state.budgets = {
      Housing: 2000,
      Groceries: 500,
      Utilities: 250,
      Entertainment: 600,
      Transport: 150,
      Other: 400
    };

    this.state.goals = [
      { id: 'goal-1', name: 'Futuristic Studio Workspace', target: 3000, current: 1800 },
      { id: 'goal-2', name: 'Crypto & Stock Security Vault', target: 12000, current: 4000 },
      { id: 'goal-3', name: 'Japan Alpine Retreat Journey', target: 6000, current: 5200 }
    ];

    this.state.theme = 'dark';
    this.state.activeView = 'dashboard';
    this.saveState();
  }

  // --- SYSTEM THEME CONTROLLER ---
  toggleTheme() {
    this.state.theme = this.state.theme === 'dark' ? 'light' : 'dark';
    this.applyTheme();
    this.saveState();
    this.showToast(`Switched to ${this.state.theme} mode`, 'success');
  }

  applyTheme() {
    document.body.setAttribute('data-theme', this.state.theme);
    // Refresh graphs to adapt colors
    this.renderDashboardCharts();
    this.calcProjections();
  }

  // --- SINGLE PAGE ROUTING ENGINE ---
  switchView(viewName) {
    this.state.activeView = viewName;
    this.saveState();

    // Toggle View DOM active states
    document.querySelectorAll('.view-panel').forEach(panel => {
      panel.classList.remove('active');
    });
    const activePanel = document.getElementById(`view-${viewName}`);
    if (activePanel) activePanel.classList.add('active');

    // Toggle Nav Link DOM active states
    document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('data-view') === viewName) {
        item.classList.add('active');
      }
    });

    // Update Header breadcrumbs title
    const viewTitleEl = document.getElementById('view-title');
    const titles = {
      dashboard: 'Financial Dashboard Overview',
      transactions: 'Transaction Ledger Ledger',
      budgets: 'Smart Budgeting Allocations',
      goals: 'Financial Goals Vaults',
      projections: 'Wealth Growth Simulator'
    };
    if (viewTitleEl) viewTitleEl.textContent = titles[viewName] || 'Overview';

    // Specialized page redraw callbacks
    if (viewName === 'dashboard') {
      this.updateDashboardMetrics();
    } else if (viewName === 'projections') {
      setTimeout(() => this.calcProjections(), 100); // Wait for transition animation layout settles
    }
  }

  // --- REGISTER INTERACTION EVENT LISTENERS ---
  registerEventListeners() {
    // Nav Click binding
    document.querySelectorAll('.sidebar-menu .menu-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const view = item.getAttribute('data-view');
        if (view) this.switchView(view);
      });
    });

    // Theme Toggle
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => this.toggleTheme());
    }

    // Bell Notification Trigger
    const bellTrigger = document.getElementById('bell-trigger');
    const bellDropdown = document.getElementById('bell-dropdown');
    if (bellTrigger && bellDropdown) {
      bellTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isDisplayed = bellDropdown.style.display === 'flex';
        bellDropdown.style.display = isDisplayed ? 'none' : 'flex';
      });

      document.addEventListener('click', () => {
        bellDropdown.style.display = 'none';
      });
    }

    // Global Search Binding
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.state.searchQuery = e.target.value.toLowerCase();
        if (this.state.activeView === 'transactions') {
          this.renderTransactionsTable();
        } else if (this.state.activeView === 'dashboard') {
          this.updateDashboardMetrics();
        }
      });
    }
  }

  // --- VIEW 1: CENTRAL DASHBOARD MATH & RENDERING ---
  updateDashboardMetrics() {
    const summary = this.computeFinancials();

    // Stats card updates
    const balEl = document.getElementById('stat-total-balance');
    const incEl = document.getElementById('stat-total-income');
    const expEl = document.getElementById('stat-total-expenses');
    const savEl = document.getElementById('stat-savings-rate');

    if (balEl) balEl.textContent = this.formatCurrency(summary.balance);
    if (incEl) incEl.textContent = this.formatCurrency(summary.totalIncome);
    if (expEl) expEl.textContent = this.formatCurrency(summary.totalExpenses);
    if (savEl) savEl.textContent = `${summary.savingsRate}%`;

    // Dynamic metrics descriptions
    const savDesc = document.getElementById('stat-savings-desc');
    if (savDesc) {
      savDesc.innerHTML = summary.savingsRate >= 20 
        ? `<span class="text-green">Outstanding saving capacity</span>` 
        : summary.savingsRate > 0 
          ? `<span class="text-gold">Healthy structural stability</span>` 
          : `<span class="text-red">Outflow exceeds standard capacity</span>`;
    }

    this.renderDashboardRecentActivity();
    this.renderDashboardBudgetMeters();
    this.renderDashboardGoalsPreview();
    this.renderDashboardCharts();
  }

  computeFinancials() {
    let totalIncome = 0;
    let totalExpenses = 0;

    this.state.transactions.forEach(t => {
      if (t.type === 'income') {
        totalIncome += Number(t.amount);
      } else {
        totalExpenses += Number(t.amount);
      }
    });

    // Compute balance minus goals allocation holds
    const totalGoalsSaved = this.state.goals.reduce((acc, g) => acc + Number(g.current), 0);
    const rawBalance = totalIncome - totalExpenses;
    
    // Balance represents liquid capital minus goals savings allocations
    const balance = rawBalance - totalGoalsSaved;

    const savingsRate = totalIncome > 0 
      ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100)) 
      : 0;

    return {
      balance,
      rawBalance,
      totalIncome,
      totalExpenses,
      savingsRate
    };
  }

  renderDashboardRecentActivity() {
    const container = document.getElementById('dash-recent-transactions');
    if (!container) return;

    // Filter recent transactions
    let filtered = [...this.state.transactions];
    if (this.state.searchQuery) {
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(this.state.searchQuery) ||
        t.category.toLowerCase().includes(this.state.searchQuery)
      );
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Slice first 5 items
    const recents = filtered.slice(0, 5);

    if (recents.length === 0) {
      container.innerHTML = `<div class="empty-state-text" style="font-size:0.8rem; padding: 2rem 0;">No operations recorded</div>`;
      return;
    }

    container.innerHTML = recents.map(t => {
      const isInc = t.type === 'income';
      const colorClass = isInc ? 'text-green' : 'text-red';
      const typeSign = isInc ? '+' : '-';
      const colorVal = this.categoryColors[t.category] || 'var(--text-muted)';

      return `
        <div class="trans-item">
          <div class="trans-details">
            <div class="trans-category-icon" style="background: hsla(${colorVal.replace(/[^0-9,]/g, '')}, 0.08);">
              <svg style="fill: ${colorVal}" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
            </div>
            <div class="trans-info">
              <span class="trans-name">${t.name}</span>
              <span class="trans-date">${this.formatDate(t.date)}</span>
            </div>
          </div>
          <span class="trans-amount ${colorClass}">${typeSign}${this.formatCurrency(t.amount)}</span>
        </div>
      `;
    }).join('');
  }

  renderDashboardBudgetMeters() {
    const container = document.getElementById('dash-budget-meters');
    if (!container) return;

    // Calculate actual expenses per category
    const categoryTotals = this.getCategoryTotals();
    const categories = Object.keys(this.state.budgets);

    if (categories.length === 0) {
      container.innerHTML = `<div class="empty-state-text" style="font-size:0.8rem; padding: 2rem 0;">No active budget parameters</div>`;
      return;
    }

    container.innerHTML = categories.slice(0, 4).map(cat => {
      const limit = Number(this.state.budgets[cat]) || 0;
      const spent = categoryTotals[cat] || 0;
      const percent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
      const spentFormatted = this.formatCurrency(spent);
      const limitFormatted = this.formatCurrency(limit);
      const accent = this.categoryColors[cat] || 'var(--accent-primary)';

      return `
        <div class="budget-meter">
          <div class="budget-meter-header">
            <span>${cat}</span>
            <span class="text-muted">${spentFormatted} / <span style="font-weight:700; color:var(--text-main);">${limitFormatted}</span></span>
          </div>
          <div class="budget-track">
            <div class="budget-fill" style="width: ${percent}%; background: linear-gradient(90deg, ${accent}, var(--accent-secondary));"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderDashboardGoalsPreview() {
    const container = document.getElementById('dash-savings-goals');
    if (!container) return;

    if (this.state.goals.length === 0) {
      container.innerHTML = `<div class="empty-state-text" style="font-size:0.8rem; padding: 2rem 0;">No dynamic savings vaults</div>`;
      return;
    }

    container.innerHTML = this.state.goals.slice(0, 3).map(g => {
      const percent = Math.min(100, Math.round((g.current / g.target) * 100));
      return `
        <div class="budget-meter" style="cursor: pointer;" onclick="app.switchView('goals')">
          <div class="budget-meter-header">
            <span>${g.name}</span>
            <span style="color:var(--accent-primary); font-weight:700;">${percent}%</span>
          </div>
          <div class="budget-track">
            <div class="budget-fill" style="width: ${percent}%;"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  renderDashboardCharts() {
    const isDark = this.state.theme === 'dark';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
    const textColor = isDark ? 'hsl(240, 10%, 80%)' : 'hsl(222, 47%, 20%)';

    // 1. Balance Trend Chart (Spline Curve)
    const ctxBal = document.getElementById('balanceChart');
    if (ctxBal) {
      if (this.charts.balance) this.charts.balance.destroy();

      // Aggregate cumulative balance history over transaction timelines
      const sortedTxs = [...this.state.transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
      let cumBalance = 0;
      
      const labels = [];
      const dataPoints = [];

      sortedTxs.forEach((tx) => {
        if (tx.type === 'income') {
          cumBalance += Number(tx.amount);
        } else {
          cumBalance -= Number(tx.amount);
        }
        labels.push(this.formatDate(tx.date, true));
        dataPoints.push(cumBalance);
      });

      // Default plot fallback if no transactions
      if (dataPoints.length === 0) {
        labels.push('Now');
        dataPoints.push(0);
      }

      this.charts.balance = new Chart(ctxBal.getContext('2d'), {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Net Balance Growth',
            data: dataPoints,
            borderColor: 'hsl(262, 83%, 58%)',
            backgroundColor: 'rgba(139, 92, 246, 0.06)',
            fill: true,
            tension: 0.4,
            borderWidth: 3,
            pointBackgroundColor: 'hsl(180, 80%, 45%)',
            pointBorderColor: '#fff',
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            x: {
              grid: { color: gridColor },
              ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 10 } }
            },
            y: {
              grid: { color: gridColor },
              ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 10 } }
            }
          }
        }
      });
    }

    // 2. Category Doughnut Chart
    const ctxCat = document.getElementById('categoryChart');
    if (ctxCat) {
      if (this.charts.category) this.charts.category.destroy();

      const totals = this.getCategoryTotals();
      const categories = Object.keys(totals).filter(cat => cat !== 'Salary');
      const dataPoints = categories.map(cat => totals[cat]);
      const colors = categories.map(cat => this.categoryColors[cat] || 'hsl(240, 10%, 50%)');

      this.charts.category = new Chart(ctxCat.getContext('2d'), {
        type: 'doughnut',
        data: {
          labels: categories,
          datasets: [{
            data: dataPoints,
            backgroundColor: colors,
            borderWidth: isDark ? 2 : 1,
            borderColor: isDark ? 'hsl(240, 12%, 10%)' : '#fff',
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: {
                color: textColor,
                font: { family: 'Plus Jakarta Sans', weight: 600, size: 11 },
                boxWidth: 12
              }
            }
          },
          cutout: '70%'
        }
      });
    }
  }

  getCategoryTotals() {
    const totals = {};
    this.state.transactions.forEach(t => {
      if (t.type === 'expense') {
        totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
      }
    });
    return totals;
  }

  // --- VIEW 2: DYNAMIC TRANSACTION LEDGER & CRUD ---
  filterTransactions(filterType) {
    this.state.txFilter = filterType;
    document.querySelectorAll('.ledger-controls .filter-tab').forEach(btn => {
      btn.classList.remove('active');
    });

    const activeBtn = document.getElementById(`tab-${filterType}-txs`);
    if (activeBtn) activeBtn.classList.add('active');

    this.renderTransactionsTable();
  }

  renderTransactionsTable() {
    const tbody = document.getElementById('tx-table-body');
    const table = document.getElementById('tx-table');
    const emptyState = document.getElementById('tx-empty-state');
    if (!tbody) return;

    let filtered = [...this.state.transactions];

    // 1. Inflow vs Outflow filter mapping
    if (this.state.txFilter === 'income') {
      filtered = filtered.filter(t => t.type === 'income');
    } else if (this.state.txFilter === 'expense') {
      filtered = filtered.filter(t => t.type === 'expense');
    }

    // 2. Global search criteria query
    if (this.state.searchQuery) {
      filtered = filtered.filter(t => 
        t.name.toLowerCase().includes(this.state.searchQuery) ||
        t.category.toLowerCase().includes(this.state.searchQuery)
      );
    }

    // 3. Date sorting descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      if (table) table.style.display = 'none';
      if (emptyState) emptyState.style.display = 'flex';
      return;
    }

    if (table) table.style.display = 'table';
    if (emptyState) emptyState.style.display = 'none';

    tbody.innerHTML = filtered.map(t => {
      const isInc = t.type === 'income';
      const colorVal = this.categoryColors[t.category] || 'var(--text-muted)';
      const textSign = isInc ? '+' : '-';
      const colorClass = isInc ? 'text-green' : 'text-red';

      return `
        <tr>
          <td style="font-weight: 700;">${t.name}</td>
          <td>
            <span style="font-size:0.75rem; font-weight:700;" class="${colorClass}">
              ${isInc ? 'INFLOW' : 'DEDUCTION'}
            </span>
          </td>
          <td>
            <span style="display:inline-flex; align-items:center; gap:0.4rem; font-weight:600;">
              <span style="width:8px; height:8px; border-radius:50%; background-color:${colorVal};"></span>
              ${t.category}
            </span>
          </td>
          <td class="text-muted">${this.formatDate(t.date)}</td>
          <td class="${colorClass}" style="font-weight: 800;">
            ${textSign}${this.formatCurrency(t.amount)}
          </td>
          <td>
            <div class="actions-cell">
              <button class="action-btn" onclick="app.openTxModal('edit', '${t.id}')" aria-label="Edit Ledger Record">
                <svg viewBox="0 0 24 24" style="width:16px; height:16px; fill:var(--text-muted);"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
              </button>
              <button class="action-btn delete" onclick="app.deleteTransaction('${t.id}')" aria-label="Delete Record">
                <svg viewBox="0 0 24 24" style="width:16px; height:16px; fill:currentColor;"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  openTxModal(mode, txId = null) {
    const modal = document.getElementById('tx-modal');
    const form = document.getElementById('tx-form');
    const titleEl = document.getElementById('tx-modal-title');
    const txIdField = document.getElementById('tx-id');

    if (!modal || !form) return;

    if (mode === 'add') {
      titleEl.textContent = 'Record Financial Operation';
      form.reset();
      txIdField.value = '';
      document.getElementById('tx-date').value = new Date().toISOString().split('T')[0];
    } else {
      titleEl.textContent = 'Edit Operation Record';
      const target = this.state.transactions.find(t => t.id === txId);
      if (!target) return;

      txIdField.value = target.id;
      document.getElementById('tx-name').value = target.name;
      document.getElementById('tx-type').value = target.type;
      document.getElementById('tx-amount').value = target.amount;
      document.getElementById('tx-category').value = target.category;
      document.getElementById('tx-date').value = target.date;
    }

    this.handleTxTypeChange(); // align categories lists
    modal.classList.add('active');
  }

  closeTxModal() {
    const modal = document.getElementById('tx-modal');
    if (modal) modal.classList.remove('active');
  }

  handleTxTypeChange() {
    const type = document.getElementById('tx-type').value;
    const catSelect = document.getElementById('tx-category');
    if (!catSelect) return;

    // Filter valid categories based on type
    if (type === 'income') {
      catSelect.innerHTML = `
        <option value="Salary">Salary (Inflow)</option>
        <option value="Investments">Investments / Dividends</option>
        <option value="Other">Other Inflow</option>
      `;
    } else {
      catSelect.innerHTML = `
        <option value="Housing">Housing</option>
        <option value="Groceries">Groceries</option>
        <option value="Utilities">Utilities</option>
        <option value="Entertainment">Entertainment</option>
        <option value="Transport">Transport</option>
        <option value="Other">Other Expenses</option>
      `;
    }
  }

  handleTxSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('tx-id').value;
    const name = document.getElementById('tx-name').value;
    const type = document.getElementById('tx-type').value;
    const amount = Number(document.getElementById('tx-amount').value);
    const category = document.getElementById('tx-category').value;
    const date = document.getElementById('tx-date').value;

    if (id) {
      // Edit operation flow
      const idx = this.state.transactions.findIndex(t => t.id === id);
      if (idx !== -1) {
        this.state.transactions[idx] = { id, name, type, amount, category, date };
        this.showToast('Transaction details updated', 'success');
      }
    } else {
      // Add operation flow
      const newTx = {
        id: `tx-${Date.now()}`,
        name, type, amount, category, date
      };
      this.state.transactions.push(newTx);
      this.showToast('New transaction committed', 'success');
    }

    this.saveState();
    this.closeTxModal();
    this.updateDashboardMetrics();
    this.renderTransactionsTable();
    this.checkSmartInsights();
  }

  deleteTransaction(txId) {
    if (confirm('Are you sure you want to permanently delete this financial record?')) {
      this.state.transactions = this.state.transactions.filter(t => t.id !== txId);
      this.saveState();
      this.showToast('Record removed successfully', 'danger');
      this.updateDashboardMetrics();
      this.renderTransactionsTable();
      this.checkSmartInsights();
    }
  }

  // --- VIEW 3: REACTIVE BUDGET INTERACTION ---
  renderBudgetsView() {
    const container = document.getElementById('budgets-container');
    if (!container) return;

    const categoryTotals = this.getCategoryTotals();

    container.innerHTML = Object.keys(this.state.budgets).map(cat => {
      const limit = Number(this.state.budgets[cat]) || 0;
      const spent = categoryTotals[cat] || 0;
      const percent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
      const remaining = Math.max(0, limit - spent);
      const isOver = spent > limit;
      const colorVal = this.categoryColors[cat] || 'var(--accent-primary)';

      return `
        <div class="budget-card glass-panel ${isOver ? 'glowing-danger' : ''}">
          <div class="budget-card-header">
            <div class="budget-category-box">
              <span style="width:12px; height:12px; border-radius:50%; background-color:${colorVal};"></span>
              <h3 style="font-weight:700;">${cat}</h3>
            </div>
            ${isOver ? `
              <div class="budget-warning-alert">
                <svg viewBox="0 0 24 24" style="width:14px; height:14px; fill:currentColor;"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                Limit Breached
              </div>
            ` : ''}
          </div>

          <div class="budget-info-row">
            <span class="budget-spent">${this.formatCurrency(spent)}</span>
            <span class="budget-limit">of ${this.formatCurrency(limit)}</span>
          </div>

          <div class="budget-track">
            <div class="budget-fill" style="width: ${percent}%; background: ${isOver ? 'var(--accent-danger)' : `linear-gradient(90deg, ${colorVal}, var(--accent-secondary))`};"></div>
          </div>

          <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-muted);">
            <span>Spent percentage: ${percent}%</span>
            <span>Unallocated: ${this.formatCurrency(remaining)}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  openBudgetModal() {
    const modal = document.getElementById('budget-modal');
    if (!modal) return;

    this.loadCurrentBudgetLimit();
    modal.classList.add('active');
  }

  closeBudgetModal() {
    const modal = document.getElementById('budget-modal');
    if (modal) modal.classList.remove('active');
  }

  loadCurrentBudgetLimit() {
    const cat = document.getElementById('budget-category').value;
    const limitInput = document.getElementById('budget-limit');
    if (limitInput) {
      limitInput.value = this.state.budgets[cat] || 0;
    }
  }

  handleBudgetSubmit(e) {
    e.preventDefault();
    const cat = document.getElementById('budget-category').value;
    const limit = Number(document.getElementById('budget-limit').value);

    this.state.budgets[cat] = limit;
    this.saveState();
    this.closeBudgetModal();
    this.showToast(`Budget threshold updated for ${cat}`, 'success');
    this.updateDashboardMetrics();
    this.renderBudgetsView();
    this.checkSmartInsights();
  }

  // --- VIEW 4: PHYSICAL SAVINGS GOAL VAULTS ---
  renderGoalsView() {
    const container = document.getElementById('goals-container');
    if (!container) return;

    if (this.state.goals.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-text">No active wealth vaults. Create a vault target above!</div>
        </div>
      `;
      return;
    }

    container.innerHTML = this.state.goals.map(g => {
      const percent = Math.min(100, Math.round((g.current / g.target) * 100));
      return `
        <div class="goal-jar-card glass-panel ${percent >= 100 ? 'glowing-primary' : ''}">
          <div class="jar-neck"></div>
          <div class="jar-container">
            <div class="jar-liquid" style="height: ${percent}%;"></div>
          </div>

          <div class="goal-details">
            <h3 class="goal-title">${g.name}</h3>
            <div class="goal-numbers">
              <span style="font-weight:700; color:var(--text-main);">${this.formatCurrency(g.current)}</span> 
              / ${this.formatCurrency(g.target)}
            </div>
            <div class="goal-percentage">${percent}%</div>
          </div>

          <div class="goal-actions">
            <button class="filter-tab active" onclick="app.openGoalFundModal('${g.id}')">Manage Capital</button>
            <button class="action-btn delete" onclick="app.deleteGoal('${g.id}')" aria-label="Delete Goal Vault">
              <svg viewBox="0 0 24 24" style="width:14px; height:14px; fill:currentColor;"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  openGoalModal(mode, goalId = null) {
    const modal = document.getElementById('goal-modal');
    const form = document.getElementById('goal-form');
    const title = document.getElementById('goal-modal-title');
    const idField = document.getElementById('goal-id');

    // Field displays togglers
    const nameField = document.getElementById('goal-field-name');
    const targetField = document.getElementById('goal-field-target');
    const curField = document.getElementById('goal-field-current');
    const txField = document.getElementById('goal-field-transaction');
    const txAmtField = document.getElementById('goal-field-trans-amount');

    if (!modal || !form) return;

    form.reset();

    if (mode === 'add') {
      title.textContent = 'Create Capital Goal Vault';
      idField.value = '';

      nameField.style.display = 'block';
      targetField.style.display = 'block';
      curField.style.display = 'block';
      txField.style.display = 'none';
      txAmtField.style.display = 'none';
    }
    
    modal.classList.add('active');
  }

  openGoalFundModal(goalId) {
    const modal = document.getElementById('goal-modal');
    const form = document.getElementById('goal-form');
    const title = document.getElementById('goal-modal-title');
    const idField = document.getElementById('goal-id');

    const nameField = document.getElementById('goal-field-name');
    const targetField = document.getElementById('goal-field-target');
    const curField = document.getElementById('goal-field-current');
    const txField = document.getElementById('goal-field-transaction');
    const txAmtField = document.getElementById('goal-field-trans-amount');

    const target = this.state.goals.find(g => g.id === goalId);
    if (!target || !modal) return;

    idField.value = target.id;
    title.textContent = `Fund Vault: ${target.name}`;

    nameField.style.display = 'none';
    targetField.style.display = 'none';
    curField.style.display = 'none';
    
    txField.style.display = 'block';
    txAmtField.style.display = 'block';

    const txAmtInput = document.getElementById('goal-trans-amount');
    if (txAmtInput) {
      txAmtInput.setAttribute('required', 'true');
      txAmtInput.value = '';
    }

    modal.classList.add('active');
  }

  closeGoalModal() {
    const modal = document.getElementById('goal-modal');
    if (modal) modal.classList.remove('active');
  }

  handleGoalSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('goal-id').value;

    if (id) {
      // Top-up fund allocation operation
      const goalIndex = this.state.goals.findIndex(g => g.id === id);
      if (goalIndex === -1) return;

      const action = document.getElementById('goal-trans-type').value;
      const amount = Number(document.getElementById('goal-trans-amount').value);
      const targetGoal = this.state.goals[goalIndex];

      const summary = this.computeFinancials();

      if (action === 'deposit') {
        if (amount > summary.balance) {
          this.showToast('Insufficient available liquid balance to commit vault capital', 'warning');
          return;
        }
        targetGoal.current += amount;
        this.showToast(`Allocated ${this.formatCurrency(amount)} into ${targetGoal.name}`, 'success');
      } else {
        if (amount > targetGoal.current) {
          this.showToast('Cannot withdraw more than vault current assets', 'warning');
          return;
        }
        targetGoal.current -= amount;
        this.showToast(`Returned ${this.formatCurrency(amount)} to available assets`, 'success');
      }
    } else {
      // Create new goal operation
      const name = document.getElementById('goal-name').value;
      const target = Number(document.getElementById('goal-target').value);
      const current = Number(document.getElementById('goal-current').value);

      const summary = this.computeFinancials();
      if (current > summary.balance) {
        this.showToast('Initial deposit exceeds available balance', 'warning');
        return;
      }

      this.state.goals.push({
        id: `goal-${Date.now()}`,
        name,
        target,
        current
      });
      this.showToast(`Vault ${name} successfully launched`, 'success');
    }

    this.saveState();
    this.closeGoalModal();
    this.updateDashboardMetrics();
    this.renderGoalsView();
    this.checkSmartInsights();
  }

  deleteGoal(goalId) {
    const target = this.state.goals.find(g => g.id === goalId);
    if (!target) return;

    if (confirm(`Dissolve ${target.name} vault? All capital saved (${this.formatCurrency(target.current)}) will be returned to your main cash reserves.`)) {
      this.state.goals = this.state.goals.filter(g => g.id !== goalId);
      this.saveState();
      this.showToast(`Vault ${target.name} dissolved`, 'danger');
      this.updateDashboardMetrics();
      this.renderGoalsView();
      this.checkSmartInsights();
    }
  }

  // --- VIEW 5: COMPOUND WEALTH PROJECTIONS FORECAST ---
  calcProjections() {
    const capital = Number(document.getElementById('slider-capital').value);
    const monthly = Number(document.getElementById('slider-monthly').value);
    const ratePercent = Number(document.getElementById('slider-yield').value);
    const years = Number(document.getElementById('slider-years').value);

    // Update Slider indicators text
    document.getElementById('val-capital').textContent = this.formatCurrency(capital);
    document.getElementById('val-monthly').textContent = this.formatCurrency(monthly);
    document.getElementById('val-yield').textContent = `${ratePercent}%`;
    document.getElementById('val-years').textContent = `${years} Years`;

    const r = ratePercent / 100 / 12; // Monthly rate
    const n = years * 12; // Total periods

    const labels = [];
    const balances = [];
    const interests = [];

    let cumBalance = capital;
    let cumContributions = capital;

    labels.push('Year 0');
    balances.push(capital);
    interests.push(0);

    for (let m = 1; m <= n; m++) {
      const interestEarned = cumBalance * r;
      cumBalance = cumBalance + interestEarned + monthly;
      cumContributions += monthly;

      // Log stats yearly
      if (m % 12 === 0) {
        const year = m / 12;
        labels.push(`Year ${year}`);
        balances.push(Math.round(cumBalance));
        interests.push(Math.round(cumBalance - cumContributions));
      }
    }

    const finalValue = balances[balances.length - 1];
    const totalInterest = interests[interests.length - 1];

    document.getElementById('proj-final-wealth').textContent = this.formatCurrency(finalValue);
    document.getElementById('proj-total-interest').textContent = this.formatCurrency(totalInterest);

    // Render curves
    const ctx = document.getElementById('projectionChart');
    if (ctx) {
      if (this.charts.projection) this.charts.projection.destroy();

      const isDark = this.state.theme === 'dark';
      const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
      const textColor = isDark ? 'hsl(240, 10%, 80%)' : 'hsl(222, 47%, 20%)';

      this.charts.projection = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Total Asset Wealth',
              data: balances,
              borderColor: 'hsl(262, 83%, 58%)',
              backgroundColor: 'rgba(139, 92, 246, 0.1)',
              fill: true,
              tension: 0.35,
              borderWidth: 3
            },
            {
              label: 'Interest Compounds Profit',
              data: interests,
              borderColor: 'hsl(180, 80%, 45%)',
              backgroundColor: 'rgba(0, 242, 254, 0.05)',
              fill: true,
              tension: 0.35,
              borderWidth: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: textColor, font: { family: 'Plus Jakarta Sans', weight: 600 } }
            }
          },
          scales: {
            x: {
              grid: { color: gridColor },
              ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } }
            },
            y: {
              grid: { color: gridColor },
              ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } }
            }
          }
        }
      });
    }
  }

  // --- SYSTEM INSIGHTS & ALERT ENGINE ---
  checkSmartInsights() {
    const list = document.getElementById('insights-list');
    const badge = document.getElementById('bell-badge');
    if (!list) return;

    const insights = [];
    const categoryTotals = this.getCategoryTotals();
    const summary = this.computeFinancials();

    // 1. Budget checking
    Object.keys(this.state.budgets).forEach(cat => {
      const limit = this.state.budgets[cat];
      const spent = categoryTotals[cat] || 0;
      if (spent >= limit) {
        insights.push({
          type: 'danger',
          title: `Overbudget Alert: ${cat}`,
          message: `Category allocations have reached 100%. Limit: ${this.formatCurrency(limit)}. Spent: ${this.formatCurrency(spent)}.`
        });
      } else if (spent >= limit * 0.8) {
        insights.push({
          type: 'warning',
          title: `Approaching Limits: ${cat}`,
          message: `Category allocations have filled 80% of budget capacity.`
        });
      }
    });

    // 2. Savings rate feedback
    if (summary.savingsRate > 30) {
      insights.push({
        type: 'success',
        title: 'Wealth Capital Health Status',
        message: `Your savings rate is highly robust at ${summary.savingsRate}%. Excellent wealth velocity.`
      });
    } else if (summary.savingsRate < 10 && summary.totalIncome > 0) {
      insights.push({
        type: 'danger',
        title: 'Capital Run-rate Threshold Alert',
        message: `Savings rate is down to ${summary.savingsRate}%. Review dynamic subscriptions.`
      });
    }

    // 3. Vault recommendations
    const incompleteGoal = this.state.goals.find(g => g.current < g.target);
    if (incompleteGoal && summary.balance > 1000) {
      insights.push({
        type: 'warning',
        title: 'Goal Accelerators Advice',
        message: `Unallocated surplus cash balance detected. Consider moving capital to vault: ${incompleteGoal.name}.`
      });
    }

    // Bind badge visibility
    if (badge) {
      badge.style.display = insights.length > 0 ? 'block' : 'none';
    }

    if (insights.length === 0) {
      list.innerHTML = `<div class="empty-state-text" style="font-size:0.75rem; text-align:center; padding:1.5rem 0;">No active system insights</div>`;
      return;
    }

    list.innerHTML = insights.map((ins, i) => {
      const typeColor = ins.type === 'danger' 
        ? 'var(--accent-danger)' 
        : ins.type === 'warning' 
          ? 'var(--accent-warning)' 
          : 'var(--accent-success)';

      return `
        <div class="notification-item" style="border-left: 3px solid ${typeColor}">
          <span style="font-weight: 700; color: ${typeColor}; font-size: 0.8rem;">${ins.title}</span>
          <span>${ins.message}</span>
          <span class="time">Calculated Just Now</span>
        </div>
      `;
    }).join('');
  }

  // --- FLOATING TRANSIENT NOTIFICATION (TOAST) ---
  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Map status symbols
    const svgMap = {
      success: '<svg viewBox="0 0 24 24" style="width:16px; height:16px; fill:var(--accent-success);"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
      warning: '<svg viewBox="0 0 24 24" style="width:16px; height:16px; fill:var(--accent-warning);"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
      danger: '<svg viewBox="0 0 24 24" style="width:16px; height:16px; fill:var(--accent-danger);"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>'
    };

    toast.innerHTML = `
      ${svgMap[type] || ''}
      <span>${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove logic
    setTimeout(() => {
      toast.style.animation = 'panelFadeIn 0.3s ease reverse forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // --- GENERAL CONVERSIONS UTILITIES ---
  formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  }

  formatDate(dateStr, short = false) {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    
    if (short) {
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
}

// Instantiate and Boot App!
const app = new ZenithApp();
window.addEventListener('DOMContentLoaded', () => app.init());
