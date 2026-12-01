/* ============================================================
   SMART CAMPUS ENERGY OPTIMISATION SYSTEM – JAVASCRIPT
   Features: Auth (Login/SignUp/Roles), Dynamic Filters,
   Subsystem Controls, Interactive Charts, Building Modal,
   What-If Simulator, Alerts Workflow, Audit Log, CSV Export
   ============================================================ */

// ===================== STORAGE KEYS =====================
const STORAGE_KEYS = {
    USERS: 'sce_users_v2',
    SESSION: 'sce_session_v2',
    SYSTEMS: 'sce_systems_v2',
    BUILDINGS: 'sce_buildings_v2',
    ALERTS: 'sce_alerts_v2',
    TIPS: 'sce_tips_v2',
    AUDIT: 'sce_audit_v2'
};

// ===================== DEFAULT SEED DATA =====================
const DEFAULT_USERS = [
    {
        name: 'Dr. Rajesh Kumar',
        email: 'admin@campus.edu',
        password: 'Admin@123',
        role: 'Administrator',
        department: 'Facilities & Energy Cell'
    },
    {
        name: 'Priya Nair',
        email: 'auditor@campus.edu',
        password: 'Audit@123',
        role: 'Energy Auditor',
        department: 'Electrical Engineering'
    },
    {
        name: 'Campus Viewer',
        email: 'viewer@campus.edu',
        password: 'View@123',
        role: 'Viewer',
        department: 'Academic General'
    }
];

const DEFAULT_SYSTEMS = [
    { id: 'hvac',     name: 'HVAC Chiller Plant',      location: 'Central Utility',  kw: 185, active: true,  statusText: 'Active (23°C)' },
    { id: 'solar',    name: 'Rooftop Solar Array',     location: 'All Academic Roofs', kw: -142, active: true, statusText: 'Generating' },
    { id: 'lighting', name: 'Smart Corridor Lighting', location: 'Campus Wide',      kw: 68,  active: true,  statusText: 'Auto Dimming' },
    { id: 'battery',  name: 'Battery Storage Bank',    location: 'Substation B',     kw: -35, active: true,  statusText: '78% Charged' },
    { id: 'ev',       name: 'EV Charging Stations',    location: 'Block D Parking',  kw: 44,  active: false, statusText: 'Maintenance' },
    { id: 'heaters',  name: 'Hostel Solar Water Heaters', location: 'Hostel A & B',  kw: 72,  active: true,  statusText: 'Scheduled Mode' }
];

const DEFAULT_BUILDINGS = [
    { id: 'admin',   name: 'Admin Block',    type: 'Administrative',   today: 185, month: 4620,  rating: 'A', status: 'Normal',     hvacShare: 46, lightShare: 24, equipShare: 30, peakHour: '2:00 PM' },
    { id: 'science', name: 'Science Block',  type: 'Academic / Labs',  today: 310, month: 7850,  rating: 'B', status: 'Normal',     hvacShare: 42, lightShare: 20, equipShare: 38, peakHour: '11:30 AM' },
    { id: 'library', name: 'Library',        type: 'Academic',         today: 142, month: 3540,  rating: 'A', status: 'Normal',     hvacShare: 50, lightShare: 28, equipShare: 22, peakHour: '3:00 PM' },
    { id: 'hostelA', name: 'Hostel A',       type: 'Residential',      today: 420, month: 10200, rating: 'C', status: 'High Usage', hvacShare: 38, lightShare: 27, equipShare: 35, peakHour: '9:30 PM' },
    { id: 'hostelB', name: 'Hostel B',       type: 'Residential',      today: 395, month: 9870,  rating: 'B', status: 'Normal',     hvacShare: 36, lightShare: 29, equipShare: 35, peakHour: '9:00 PM' },
    { id: 'cafe',    name: 'Cafeteria',      type: 'Services',         today: 230, month: 5750,  rating: 'B', status: 'Normal',     hvacShare: 30, lightShare: 18, equipShare: 52, peakHour: '1:00 PM' },
    { id: 'sports',  name: 'Sports Complex', type: 'Recreational',     today: 175, month: 3620,  rating: 'A', status: 'Normal',     hvacShare: 28, lightShare: 54, equipShare: 18, peakHour: '6:30 PM' }
];

const DEFAULT_ALERTS = [
    { id: 1, level: 'warning', title: 'High Usage Alert – Hostel A',        message: 'Consumption exceeded baseline threshold by 22% today.', time: 'Today, 2:34 PM',      resolved: false },
    { id: 2, level: 'info',    title: 'EV Chargers – Block D Offline',      message: 'Scheduled firmware & load-balancer maintenance underway.', time: 'Today, 10:00 AM',   resolved: false },
    { id: 3, level: 'success', title: 'Solar Output Peak Reached',          message: 'Rooftop solar array generated 148 kW peak output today.', time: 'Today, 12:45 PM',   resolved: true },
    { id: 4, level: 'warning', title: 'Lighting Sensor Delay – Science F2', message: 'Corridor PIR sensors responding slowly; manual schedule active.', time: 'Yesterday, 9:15 PM', resolved: false }
];

const DEFAULT_TIPS = [
    { id: 1, title: 'HVAC After-Hours Scheduling',     desc: 'Turn off chillers in academic blocks after 6:00 PM. Estimated saving: 18% cooling load.', implemented: false },
    { id: 2, title: 'LED Retrofit – Hostel A',         desc: 'Replace legacy tube fixtures in Hostel A corridors. Estimated saving: ₹24,000/month.', implemented: false },
    { id: 3, title: 'Rooftop Solar Expansion (+50 kW)',desc: 'Add PV panels on Library & Cafeteria roofs to raise renewable share to 45%.', implemented: false },
    { id: 4, title: 'Occupancy-Based PIR Lighting',    desc: 'Automate classrooms and washrooms with motion sensors. Saving: 12% lighting cost.', implemented: true },
    { id: 5, title: 'Off-Peak Water Heating Shift',    desc: 'Schedule electric boilers & EV charging between 10 PM – 6 AM.', implemented: false },
    { id: 6, title: 'Smart Lab Power Strips',          desc: 'Eliminate overnight phantom standby loads in computer & electronics labs.', implemented: true }
];

// ===================== APPLICATION STATE =====================
let state = {
    users: [],
    currentUser: null,
    systems: [],
    buildings: [],
    alerts: [],
    tips: [],
    auditLog: [],
    timeframe: 'month',
    buildingScope: 'all',
    searchQuery: '',
    statusFilter: 'all',
    sortKey: 'month',
    sortAsc: false,
    alertFilter: 'all',
    selectedBuildingId: null
};

let charts = {};

// ===================== STORAGE HELPERS =====================
function loadState() {
    state.users     = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS))     || structuredClone(DEFAULT_USERS);
    state.systems   = JSON.parse(localStorage.getItem(STORAGE_KEYS.SYSTEMS))   || structuredClone(DEFAULT_SYSTEMS);
    state.buildings = JSON.parse(localStorage.getItem(STORAGE_KEYS.BUILDINGS)) || structuredClone(DEFAULT_BUILDINGS);
    state.alerts    = JSON.parse(localStorage.getItem(STORAGE_KEYS.ALERTS))    || structuredClone(DEFAULT_ALERTS);
    state.tips      = JSON.parse(localStorage.getItem(STORAGE_KEYS.TIPS))      || structuredClone(DEFAULT_TIPS);
    state.auditLog  = JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT))     || [
        { actor: 'System', action: 'Telemetry gateway synchronised across 7 buildings.', time: 'Today, 09:00 AM' }
    ];

    const savedSession = localStorage.getItem(STORAGE_KEYS.SESSION) || sessionStorage.getItem(STORAGE_KEYS.SESSION);
    if (savedSession) {
        state.currentUser = JSON.parse(savedSession);
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function addAuditEntry(action) {
    const actor = state.currentUser ? `${state.currentUser.name} (${state.currentUser.role})` : 'System';
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
    state.auditLog.unshift({ actor, action, time: `Today, ${time}` });
    if (state.auditLog.length > 25) state.auditLog.pop();
    saveData(STORAGE_KEYS.AUDIT, state.auditLog);
    renderAuditLog();
}

// ===================== TOAST HELPER =====================
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'warning' ? 'toast-warning' : type === 'error' ? 'toast-error' : ''}`;
    const icon = type === 'error' ? 'fa-exclamation-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-check-circle';
    toast.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

// ===================== AUTHENTICATION LOGIC =====================
function initAuthUI() {
    const authTabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');

            const target = tab.dataset.tab;
            loginForm.classList.toggle('active', target === 'login');
            signupForm.classList.toggle('active', target === 'signup');
            document.getElementById('login-error').textContent = '';
            document.getElementById('signup-error').textContent = '';
        });
    });

    // Password visibility toggles
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.target);
            const isPwd = input.type === 'password';
            input.type = isPwd ? 'text' : 'password';
            btn.innerHTML = `<i class="fas ${isPwd ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
        });
    });

    // Login Submit
    loginForm.addEventListener('submit', e => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim().toLowerCase();
        const password = document.getElementById('login-password').value;
        const remember = document.getElementById('remember-me').checked;
        const errEl = document.getElementById('login-error');

        const user = state.users.find(u => u.email.toLowerCase() === email && u.password === password);
        if (!user) {
            errEl.textContent = 'Invalid email or password. Try Demo Admin or Create Account.';
            return;
        }
        errEl.textContent = '';
        loginUser(user, remember);
    });

    // Sign Up Submit
    signupForm.addEventListener('submit', e => {
        e.preventDefault();
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim().toLowerCase();
        const role = document.getElementById('signup-role').value;
        const department = document.getElementById('signup-dept').value.trim() || 'General';
        const password = document.getElementById('signup-password').value;
        const confirm = document.getElementById('signup-confirm').value;
        const errEl = document.getElementById('signup-error');

        if (!name || !email || !password) {
            errEl.textContent = 'Please complete all required fields.';
            return;
        }
        if (!email.includes('@')) {
            errEl.textContent = 'Please enter a valid institutional email address.';
            return;
        }
        if (password.length < 6) {
            errEl.textContent = 'Password must be at least 6 characters long.';
            return;
        }
        if (password !== confirm) {
            errEl.textContent = 'Passwords do not match.';
            return;
        }
        if (state.users.some(u => u.email.toLowerCase() === email)) {
            errEl.textContent = 'An account with this email already exists.';
            return;
        }

        const newUser = { name, email, password, role, department };
        state.users.push(newUser);
        saveData(STORAGE_KEYS.USERS, state.users);
        errEl.textContent = '';
        showToast(`Account created for ${name} (${role}).`);
        loginUser(newUser, true);
    });

    // Demo Quick Logins
    document.getElementById('demo-admin-btn').addEventListener('click', () => {
        loginUser(state.users[0], true);
    });

    document.getElementById('demo-viewer-btn').addEventListener('click', () => {
        const viewer = state.users.find(u => u.role === 'Viewer') || DEFAULT_USERS[2];
        loginUser(viewer, true);
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        addAuditEntry('Signed out of dashboard.');
        state.currentUser = null;
        localStorage.removeItem(STORAGE_KEYS.SESSION);
        sessionStorage.removeItem(STORAGE_KEYS.SESSION);
        showAuthView();
        showToast('Signed out successfully.');
    });
}

function loginUser(user, remember) {
    state.currentUser = { name: user.name, email: user.email, role: user.role, department: user.department };
    if (remember) {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(state.currentUser));
    } else {
        sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(state.currentUser));
    }
    showAppView();
    addAuditEntry('Signed in to portal.');
    showToast(`Welcome, ${user.name} (${user.role})`);
}

function showAuthView() {
    document.getElementById('auth-view').classList.remove('hidden');
    document.getElementById('app-view').classList.add('hidden');
}

function showAppView() {
    document.getElementById('auth-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');

    document.getElementById('nav-user-name').textContent = state.currentUser.name;
    document.getElementById('nav-user-role').textContent = state.currentUser.role;

    const canControl = isControlAuthorized();
    document.getElementById('control-permission-hint').textContent = canControl
        ? `Controls unlocked (${state.currentUser.role})`
        : 'Read-only mode (Viewer role cannot toggle loads)';

    renderAll();
}

function isControlAuthorized() {
    return state.currentUser && (state.currentUser.role === 'Administrator' || state.currentUser.role === 'Energy Auditor');
}

// ===================== DATE & TIME =====================
function updateDateTime() {
    const now = new Date();
    const dateEl = document.getElementById('current-date');
    const timeEl = document.getElementById('current-time');
    if (dateEl) {
        dateEl.textContent = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    if (timeEl) {
        timeEl.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    }
}

// ===================== METRICS & TELEMETRY =====================
const TIMEFRAME_MULTIPLIER = {
    today: 0.04,
    week:  0.26,
    month: 1.0,
    year:  11.8
};

function computeDashboardMetrics() {
    const scopedBuildings = state.buildingScope === 'all'
        ? state.buildings
        : state.buildings.filter(b => b.name === state.buildingScope);

    const baseMonthKwh = scopedBuildings.reduce((acc, b) => acc + b.month, 0);
    const mult = TIMEFRAME_MULTIPLIER[state.timeframe];

    // Factor in active systems load adjustments
    const hvacSys = state.systems.find(s => s.id === 'hvac');
    const lightSys = state.systems.find(s => s.id === 'lighting');
    const solarSys = state.systems.find(s => s.id === 'solar');

    let loadFactor = 1.0;
    if (hvacSys && !hvacSys.active) loadFactor -= 0.14;
    if (lightSys && !lightSys.active) loadFactor -= 0.06;

    const totalConsumption = Math.round(baseMonthKwh * mult * loadFactor);
    const solarShareBase = state.buildingScope === 'all' ? 0.305 : 0.28;
    const solarActiveFactor = solarSys && solarSys.active ? 1 : 0.1;
    const solarGen = Math.round(totalConsumption * solarShareBase * solarActiveFactor);

    const netGridKwh = Math.max(0, totalConsumption - solarGen);
    const costInr = Math.round(netGridKwh * 9.5); // ₹9.50 blended institutional tariff
    const carbonTonnes = (solarGen * 0.00082).toFixed(2);

    // Live kW readout from active systems
    const netLiveKw = state.systems.reduce((sum, s) => sum + (s.active ? s.kw : 0), 0) + 294;

    return { totalConsumption, solarGen, costInr, carbonTonnes, netLiveKw: Math.max(85, netLiveKw) };
}

function renderMetrics() {
    const m = computeDashboardMetrics();
    document.getElementById('total-consumption').textContent = `${m.totalConsumption.toLocaleString('en-IN')} kWh`;
    document.getElementById('solar-generation').textContent = `${m.solarGen.toLocaleString('en-IN')} kWh`;
    document.getElementById('monthly-cost').textContent = `₹${m.costInr.toLocaleString('en-IN')}`;
    document.getElementById('carbon-saved').textContent = `${m.carbonTonnes} Tonnes`;
    document.getElementById('live-load-readout').textContent = `Current Net Load: ${m.netLiveKw} kW`;
}

// ===================== LIVE SYSTEMS & CONTROLS =====================
function renderSystems() {
    const grid = document.getElementById('systems-grid');
    const canControl = isControlAuthorized();

    grid.innerHTML = state.systems.map(sys => {
        const dotClass = sys.active ? 'online' : (sys.id === 'ev' ? 'offline' : 'warning');
        const kwText = sys.kw < 0
            ? `${Math.abs(sys.kw)} kW Supply`
            : `${sys.kw} kW Load`;

        return `
            <div class="system-card">
                <div class="system-info">
                    <div class="system-title-row">
                        <span class="status-dot ${dotClass}"></span>
                        <span>${sys.name}</span>
                    </div>
                    <span class="system-meta">${sys.location} &bull; ${sys.active ? kwText : 'Standby (0 kW)'} &bull; ${sys.active ? sys.statusText : 'Disabled'}</span>
                </div>
                <div class="system-controls">
                    <label class="switch" title="${canControl ? 'Toggle subsystem' : 'Administrator or Auditor required'}">
                        <input type="checkbox" class="system-toggle-input" data-id="${sys.id}" ${sys.active ? 'checked' : ''} ${canControl ? '' : 'disabled'}>
                        <span class="slider-toggle"></span>
                    </label>
                </div>
            </div>
        `;
    }).join('');

    grid.querySelectorAll('.system-toggle-input').forEach(input => {
        input.addEventListener('change', () => {
            const sys = state.systems.find(s => s.id === input.dataset.id);
            if (!sys) return;
            sys.active = input.checked;
            saveData(STORAGE_KEYS.SYSTEMS, state.systems);
            renderSystems();
            renderMetrics();
            updateCharts();
            addAuditEntry(`${sys.active ? 'Enabled' : 'Disabled'} ${sys.name}.`);
            showToast(`${sys.name} ${sys.active ? 'activated' : 'placed on standby'}.`);
        });
    });
}

// ===================== CHARTS (CHART.JS) =====================
const COLORS = {
    navy:       '#1a3c5e',
    blue:       '#2a5a8a',
    steel:      '#5b8db8',
    green:      '#2e7d32',
    lightGreen: '#66bb6a',
    amber:      '#b45309'
};

function getChartScaleFactor() {
    const scopeFactor = state.buildingScope === 'all' ? 1 : 0.16;
    const tfFactor = TIMEFRAME_MULTIPLIER[state.timeframe];
    return { scopeFactor, tfFactor };
}

function initCharts() {
    const dailyCtx = document.getElementById('dailyChart').getContext('2d');
    charts.daily = new Chart(dailyCtx, {
        type: 'bar',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
                { label: 'Grid (kWh)', data: [], backgroundColor: COLORS.navy, borderRadius: 3 },
                { label: 'Solar (kWh)', data: [], backgroundColor: COLORS.green, borderRadius: 3 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: {
                x: { stacked: true },
                y: { stacked: true, beginAtZero: true, title: { display: true, text: 'kWh' } }
            }
        }
    });

    const sourceCtx = document.getElementById('sourceChart').getContext('2d');
    charts.source = new Chart(sourceCtx, {
        type: 'doughnut',
        data: {
            labels: ['Grid Electricity', 'Solar PV', 'Battery Storage', 'DG Backup'],
            datasets: [{
                data: [52, 30, 12, 6],
                backgroundColor: [COLORS.navy, COLORS.green, COLORS.steel, COLORS.amber],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed}%` } }
            }
        }
    });

    const monthlyCtx = document.getElementById('monthlyChart').getContext('2d');
    charts.monthly = new Chart(monthlyCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [
                {
                    label: 'Total Consumption',
                    data: [],
                    borderColor: COLORS.navy,
                    backgroundColor: 'rgba(26, 60, 94, 0.08)',
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'Solar Generation',
                    data: [],
                    borderColor: COLORS.green,
                    backgroundColor: 'rgba(46, 125, 50, 0.08)',
                    fill: true,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: { y: { beginAtZero: true, title: { display: true, text: 'kWh' } } }
        }
    });

    const hourlyCtx = document.getElementById('hourlyChart').getContext('2d');
    charts.hourly = new Chart(hourlyCtx, {
        type: 'line',
        data: {
            labels: ['12 AM', '2 AM', '4 AM', '6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM'],
            datasets: [
                {
                    label: 'Campus Load (kW)',
                    data: [],
                    borderColor: COLORS.blue,
                    backgroundColor: 'rgba(42, 90, 138, 0.1)',
                    fill: true,
                    tension: 0.38
                },
                {
                    label: 'Solar Output (kW)',
                    data: [],
                    borderColor: COLORS.lightGreen,
                    backgroundColor: 'rgba(102, 187, 106, 0.1)',
                    fill: true,
                    tension: 0.38
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: { y: { beginAtZero: true, title: { display: true, text: 'kW' } } }
        }
    });

    updateCharts();
}

function updateCharts() {
    if (!charts.daily) return;
    const { scopeFactor } = getChartScaleFactor();
    const solarSys = state.systems.find(s => s.id === 'solar');
    const solarOn = solarSys ? solarSys.active : true;
    const batterySys = state.systems.find(s => s.id === 'battery');
    const batOn = batterySys ? batterySys.active : true;

    const baseGridDaily = [980, 1020, 950, 1100, 1050, 620, 540];
    const baseSolarDaily = [520, 480, 550, 510, 530, 400, 390];

    charts.daily.data.datasets[0].data = baseGridDaily.map(v => Math.round(v * scopeFactor));
    charts.daily.data.datasets[1].data = baseSolarDaily.map(v => solarOn ? Math.round(v * scopeFactor) : 0);
    charts.daily.update();

    const solarPct = solarOn ? 30 : 4;
    const batPct = batOn ? 12 : 2;
    const dgPct = 6;
    const gridPct = 100 - solarPct - batPct - dgPct;
    charts.source.data.datasets[0].data = [gridPct, solarPct, batPct, dgPct];
    charts.source.update();

    const baseMonthly = [48200, 46800, 45900, 47500, 51200, 52400, 48800, 47100, 45600, 45100, 45450, 43900];
    const baseMonthlySolar = [10200, 11400, 12800, 14100, 14900, 14200, 12600, 13100, 13800, 14200, 13850, 13200];
    charts.monthly.data.datasets[0].data = baseMonthly.map(v => Math.round(v * scopeFactor));
    charts.monthly.data.datasets[1].data = baseMonthlySolar.map(v => solarOn ? Math.round(v * scopeFactor) : 0);
    charts.monthly.update();

    const baseHourly = [120, 95, 85, 110, 320, 480, 520, 540, 490, 350, 260, 180];
    const baseHourlySolar = [0, 0, 0, 5, 45, 110, 140, 148, 120, 50, 5, 0];
    charts.hourly.data.datasets[0].data = baseHourly.map(v => Math.round(v * scopeFactor));
    charts.hourly.data.datasets[1].data = baseHourlySolar.map(v => solarOn ? Math.round(v * scopeFactor) : 0);
    charts.hourly.update();
}

// ===================== BUILDINGS TABLE & DETAIL MODAL =====================
function renderBuildingsTable() {
    const tbody = document.getElementById('buildings-tbody');
    const query = state.searchQuery.toLowerCase();

    let rows = state.buildings.filter(b => {
        const matchesSearch = b.name.toLowerCase().includes(query) || b.type.toLowerCase().includes(query);
        const matchesStatus = state.statusFilter === 'all' || b.status === state.statusFilter;
        return matchesSearch && matchesStatus;
    });

    rows.sort((a, b) => {
        const valA = a[state.sortKey];
        const valB = b[state.sortKey];
        if (typeof valA === 'string') {
            return state.sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return state.sortAsc ? valA - valB : valB - valA;
    });

    if (rows.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:1.5rem;">No buildings match the current filter.</td></tr>`;
        return;
    }

    tbody.innerHTML = rows.map(b => {
        const ratingClass = b.rating === 'A' ? 'good' : b.rating === 'B' ? 'average' : 'poor';
        const badgeClass = b.status === 'High Usage' ? 'high' : b.status === 'Eco Mode' ? 'eco' : 'normal';
        const isEco = b.status === 'Eco Mode';
        const canControl = isControlAuthorized();
        return `
            <tr>
                <td><strong>${b.name}</strong></td>
                <td>${b.type}</td>
                <td>${b.today.toLocaleString('en-IN')}</td>
                <td>${b.month.toLocaleString('en-IN')}</td>
                <td><span class="rating ${ratingClass}">${b.rating}</span></td>
                <td><span class="badge ${badgeClass}">${b.status}</span></td>
                <td>
                    <div style="display:flex;gap:0.4rem;align-items:center;">
                        <button type="button" class="btn btn-outline-primary btn-sm inspect-building-btn" data-id="${b.id}">
                            <i class="fas fa-eye"></i> Inspect
                        </button>
                        <button type="button" class="btn btn-sm ${isEco ? 'btn-outline-dark' : 'btn-outline-primary'} toggle-eco-row-btn" data-id="${b.id}" ${canControl ? '' : 'disabled'} title="${canControl ? (isEco ? 'Turn off Eco Mode' : 'Enable Eco Mode') : 'Administrator or Auditor required'}">
                            <i class="fas ${isEco ? 'fa-power-off' : 'fa-leaf'}"></i> ${isEco ? 'Eco Off' : 'Eco On'}
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    tbody.querySelectorAll('.inspect-building-btn').forEach(btn => {
        btn.addEventListener('click', () => openBuildingModal(btn.dataset.id));
    });

    tbody.querySelectorAll('.toggle-eco-row-btn').forEach(btn => {
        btn.addEventListener('click', () => toggleBuildingEcoMode(btn.dataset.id));
    });
}

function toggleBuildingEcoMode(buildingId) {
    if (!isControlAuthorized()) {
        showToast('Only Administrators or Auditors can change Eco Mode.', 'warning');
        return;
    }
    const b = state.buildings.find(item => item.id === buildingId);
    if (!b) return;

    if (b.status !== 'Eco Mode') {
        b.baseline = { status: b.status, rating: b.rating, today: b.today, month: b.month };
        b.status = 'Eco Mode';
        b.today = Math.round(b.today * 0.88);
        b.month = Math.round(b.month * 0.92);
        b.rating = 'A';
        addAuditEntry(`Enabled Eco Mode profile on ${b.name}.`);
        showToast(`Eco Mode enabled for ${b.name}.`);
    } else {
        const fallback = DEFAULT_BUILDINGS.find(item => item.id === b.id);
        const restore = b.baseline || fallback;
        b.status = restore && restore.status !== 'Eco Mode' ? restore.status : 'Normal';
        b.rating = restore ? restore.rating : 'B';
        b.today = restore ? restore.today : Math.round(b.today / 0.88);
        b.month = restore ? restore.month : Math.round(b.month / 0.92);
        delete b.baseline;
        addAuditEntry(`Disabled Eco Mode profile on ${b.name}.`);
        showToast(`Eco Mode turned off for ${b.name}.`);
    }

    saveData(STORAGE_KEYS.BUILDINGS, state.buildings);
    renderBuildingsTable();
    renderMetrics();
    updateCharts();
}

function openBuildingModal(buildingId) {
    const b = state.buildings.find(item => item.id === buildingId);
    if (!b) return;
    state.selectedBuildingId = buildingId;

    document.getElementById('modal-building-title').textContent = `${b.name} – Telemetry Profile`;
    document.getElementById('modal-building-body').innerHTML = `
        <div class="modal-stats">
            <div class="modal-stat-box"><small>Facility Type</small><strong>${b.type}</strong></div>
            <div class="modal-stat-box"><small>Current Status</small><strong>${b.status} (Rating ${b.rating})</strong></div>
            <div class="modal-stat-box"><small>Today's Usage</small><strong>${b.today} kWh</strong></div>
            <div class="modal-stat-box"><small>Peak Demand Hour</small><strong>${b.peakHour}</strong></div>
        </div>
        <h4 style="font-size:0.9rem;color:#1a3c5e;margin-bottom:0.6rem;">Load Breakdown by Subsystem</h4>
        <div class="breakdown-bar-row">
            <div class="breakdown-label"><span>HVAC &amp; Cooling</span><strong>${b.hvacShare}%</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${b.hvacShare}%"></div></div>
        </div>
        <div class="breakdown-bar-row">
            <div class="breakdown-label"><span>Lighting &amp; Fixtures</span><strong>${b.lightShare}%</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${b.lightShare}%;background:#2a5a8a;"></div></div>
        </div>
        <div class="breakdown-bar-row">
            <div class="breakdown-label"><span>Equipment &amp; Plug Loads</span><strong>${b.equipShare}%</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${b.equipShare}%;background:#2e7d32;"></div></div>
        </div>
    `;

    const ecoBtn = document.getElementById('modal-eco-btn');
    const isEco = b.status === 'Eco Mode';
    ecoBtn.disabled = !isControlAuthorized();
    ecoBtn.className = `btn btn-sm ${isEco ? 'btn-outline-dark' : 'btn-primary'}`;
    ecoBtn.innerHTML = isEco
        ? '<i class="fas fa-power-off"></i> Turn Off Eco Mode'
        : '<i class="fas fa-leaf"></i> Apply Eco Mode Profile';

    document.getElementById('building-modal').classList.remove('hidden');
}

function closeBuildingModal() {
    document.getElementById('building-modal').classList.add('hidden');
    state.selectedBuildingId = null;
}

// ===================== OPTIMISATION SIMULATOR & RECOMMENDATIONS =====================
function updateSimulator() {
    const hvac = Number(document.getElementById('sim-hvac').value);
    const led = Number(document.getElementById('sim-led').value);
    const solar = Number(document.getElementById('sim-solar').value);
    const offpeak = Number(document.getElementById('sim-offpeak').value);

    document.getElementById('sim-hvac-val').textContent = `${hvac} °C`;
    document.getElementById('sim-led-val').textContent = `${led}%`;
    document.getElementById('sim-solar-val').textContent = `${solar} kW`;
    document.getElementById('sim-offpeak-val').textContent = `${offpeak}%`;

    const hvacSaving = Math.max(0, (hvac - 20) * 195);
    const ledSaving = Math.round(led * 11.5);
    const solarSaving = Math.round(solar * 118);
    const offpeakSaving = Math.round(offpeak * 18);

    const totalKwhSaved = hvacSaving + ledSaving + solarSaving + offpeakSaving;
    const costSaved = Math.round(totalKwhSaved * 9.5);
    const co2Saved = (totalKwhSaved * 0.00082).toFixed(2);
    const effGain = Math.min(48, (totalKwhSaved / 45450) * 100).toFixed(1);

    document.getElementById('sim-kwh-saved').textContent = `${totalKwhSaved.toLocaleString('en-IN')} kWh / mo`;
    document.getElementById('sim-cost-saved').textContent = `₹${costSaved.toLocaleString('en-IN')} / mo`;
    document.getElementById('sim-co2-saved').textContent = `${co2Saved} Tonnes / mo`;
    document.getElementById('sim-eff-gain').textContent = `+${effGain}%`;
}

function renderTips() {
    const grid = document.getElementById('tips-grid');
    grid.innerHTML = state.tips.map((tip, idx) => `
        <div class="tip-card ${tip.implemented ? 'implemented' : ''}">
            <div class="tip-number">${idx + 1}</div>
            <div class="tip-content">
                <div class="tip-header">
                    <h4>${tip.title}</h4>
                    <span class="badge ${tip.implemented ? 'normal' : 'eco'}">${tip.implemented ? 'Implemented' : 'Recommended'}</span>
                </div>
                <p>${tip.desc}</p>
                <button type="button" class="btn btn-sm ${tip.implemented ? 'btn-outline-dark' : 'btn-outline-primary'} toggle-tip-btn" data-id="${tip.id}">
                    ${tip.implemented ? 'Revert Status' : 'Mark as Implemented'}
                </button>
            </div>
        </div>
    `).join('');

    grid.querySelectorAll('.toggle-tip-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!isControlAuthorized()) {
                showToast('Only Administrators or Auditors can update implementation status.', 'warning');
                return;
            }
            const tip = state.tips.find(t => t.id === Number(btn.dataset.id));
            if (!tip) return;
            tip.implemented = !tip.implemented;
            saveData(STORAGE_KEYS.TIPS, state.tips);
            renderTips();
            addAuditEntry(`${tip.implemented ? 'Implemented' : 'Reverted'} recommendation: ${tip.title}.`);
            showToast(`Updated: ${tip.title}`);
        });
    });
}

// ===================== ALERTS & AUDIT LOG =====================
function renderAlerts() {
    const list = document.getElementById('alerts-list');
    const activeCount = state.alerts.filter(a => !a.resolved).length;
    document.getElementById('nav-alert-count').textContent = activeCount;

    const filtered = state.alerts.filter(a => {
        if (state.alertFilter === 'active') return !a.resolved;
        if (state.alertFilter === 'resolved') return a.resolved;
        return true;
    });

    if (filtered.length === 0) {
        list.innerHTML = `<div class="alert-item alert-info"><div class="alert-left"><i class="fas fa-check-circle"></i><div class="alert-content"><strong>No alerts in this view</strong><p>All monitored systems are operating within normal thresholds.</p></div></div></div>`;
        return;
    }

    list.innerHTML = filtered.map(a => {
        const icon = a.level === 'warning' ? 'fa-exclamation-triangle' : a.level === 'success' ? 'fa-check-circle' : 'fa-info-circle';
        return `
            <div class="alert-item alert-${a.level} ${a.resolved ? 'resolved' : ''}">
                <div class="alert-left">
                    <i class="fas ${icon}"></i>
                    <div class="alert-content">
                        <strong>${a.title} ${a.resolved ? '(Resolved)' : ''}</strong>
                        <p>${a.message}</p>
                        <span class="alert-time">${a.time}</span>
                    </div>
                </div>
                <button type="button" class="btn btn-sm ${a.resolved ? 'btn-outline-dark' : 'btn-outline-primary'} resolve-alert-btn" data-id="${a.id}">
                    ${a.resolved ? 'Reopen' : 'Acknowledge'}
                </button>
            </div>
        `;
    }).join('');

    list.querySelectorAll('.resolve-alert-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const alertObj = state.alerts.find(a => a.id === Number(btn.dataset.id));
            if (!alertObj) return;
            alertObj.resolved = !alertObj.resolved;
            saveData(STORAGE_KEYS.ALERTS, state.alerts);
            renderAlerts();
            addAuditEntry(`${alertObj.resolved ? 'Acknowledged' : 'Reopened'} alert: ${alertObj.title}`);
        });
    });
}

function renderAuditLog() {
    const list = document.getElementById('audit-log-list');
    list.innerHTML = state.auditLog.map(entry => `
        <li class="audit-entry">
            <strong>${entry.actor}</strong>: ${entry.action}
            <small>${entry.time}</small>
        </li>
    `).join('');
}

// ===================== CSV EXPORT =====================
function exportBuildingsCSV() {
    const header = ['Building', 'Type', 'Today (kWh)', 'This Month (kWh)', 'Efficiency Rating', 'Status'];
    const lines = [header.join(',')];
    state.buildings.forEach(b => {
        lines.push([`"${b.name}"`, `"${b.type}"`, b.today, b.month, b.rating, `"${b.status}"`].join(','));
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Campus_Energy_Report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    addAuditEntry('Exported Building Energy CSV report.');
    showToast('CSV report downloaded.');
}

// ===================== EVENT BINDINGS =====================
function bindDashboardEvents() {
    // Mobile nav toggle
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.getElementById('nav-links');
    navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));

    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            navLinks.classList.remove('open');
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                const top = target.getBoundingClientRect().top + window.scrollY - 72;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // Active nav highlight on scroll
    const sections = document.querySelectorAll('.section[id], .hero[id]');
    const navItems = document.querySelectorAll('.nav-link');
    window.addEventListener('scroll', () => {
        let current = 'dashboard';
        sections.forEach(sec => {
            if (window.scrollY >= sec.offsetTop - 95) current = sec.id;
        });
        navItems.forEach(item => {
            item.classList.toggle('active', item.getAttribute('href') === '#' + current);
        });
    });

    // Filters
    document.getElementById('timeframe-filter').addEventListener('change', e => {
        state.timeframe = e.target.value;
        renderMetrics();
        updateCharts();
    });

    document.getElementById('building-filter').addEventListener('change', e => {
        state.buildingScope = e.target.value;
        renderMetrics();
        updateCharts();
    });

    // Building Search, Status Filter, Sort
    document.getElementById('building-search').addEventListener('input', e => {
        state.searchQuery = e.target.value;
        renderBuildingsTable();
    });

    document.getElementById('status-filter').addEventListener('change', e => {
        state.statusFilter = e.target.value;
        renderBuildingsTable();
    });

    document.querySelectorAll('.data-table th.sortable').forEach(th => {
        th.addEventListener('click', () => {
            const key = th.dataset.sort;
            if (state.sortKey === key) {
                state.sortAsc = !state.sortAsc;
            } else {
                state.sortKey = key;
                state.sortAsc = true;
            }
            renderBuildingsTable();
        });
    });

    // Modal Controls
    document.getElementById('close-modal-btn').addEventListener('click', closeBuildingModal);
    document.getElementById('modal-dismiss-btn').addEventListener('click', closeBuildingModal);
    document.getElementById('building-modal').addEventListener('click', e => {
        if (e.target.id === 'building-modal') closeBuildingModal();
    });
    document.getElementById('modal-eco-btn').addEventListener('click', () => {
        if (!state.selectedBuildingId || !isControlAuthorized()) return;
        toggleBuildingEcoMode(state.selectedBuildingId);
        closeBuildingModal();
    });

    // Simulator Sliders
    ['sim-hvac', 'sim-led', 'sim-solar', 'sim-offpeak'].forEach(id => {
        document.getElementById(id).addEventListener('input', updateSimulator);
    });
    document.getElementById('apply-sim-btn').addEventListener('click', () => {
        const kwh = document.getElementById('sim-kwh-saved').textContent;
        addAuditEntry(`Saved simulated optimisation policy target (${kwh}).`);
        showToast(`Policy target logged (${kwh}).`);
    });

    // Alert Filters & Simulation
    document.querySelectorAll('.filter-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            state.alertFilter = pill.dataset.alertFilter;
            renderAlerts();
        });
    });

    document.getElementById('simulate-alert-btn').addEventListener('click', () => {
        const newAlert = {
            id: Date.now(),
            level: 'warning',
            title: 'Peak Demand Spike – Science Block',
            message: 'Simulated load exceeded 92% of transformer capacity. Load shedding advised.',
            time: 'Just now',
            resolved: false
        };
        state.alerts.unshift(newAlert);
        saveData(STORAGE_KEYS.ALERTS, state.alerts);
        renderAlerts();
        addAuditEntry('Simulated threshold breach alert (Science Block).');
        showToast('Threshold breach alert triggered.', 'warning');
    });

    // Export & Print
    document.getElementById('export-csv-btn').addEventListener('click', exportBuildingsCSV);
    document.getElementById('print-report-btn').addEventListener('click', () => window.print());
}

function renderAll() {
    renderMetrics();
    renderSystems();
    if (!charts.daily) {
        initCharts();
    } else {
        updateCharts();
    }
    renderBuildingsTable();
    updateSimulator();
    renderTips();
    renderAlerts();
    renderAuditLog();
}

// ===================== BOOTSTRAP =====================
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    initAuthUI();
    bindDashboardEvents();
    updateDateTime();
    setInterval(updateDateTime, 1000);

    if (state.currentUser) {
        showAppView();
    } else {
        showAuthView();
    }
});
