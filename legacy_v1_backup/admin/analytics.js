/* ============================================================
   ANALYTICS.JS — Data processing and Chart.js integration
   ============================================================ */

const ADMIN_TOKEN_KEY = 'adminToken';

(async () => {
    // 1. Auth check
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
        window.location.replace('../user dashboard/user-login.html');
        return;
    }

    // 2. Load Data
    try {
        const res = await fetch('../api/get_applicants.php', {
            headers: { 'x-admin-token': token }
        });
        if (!res.ok) throw new Error('Auth failed');
        const applicants = await res.json();
        
        renderAnalytics(applicants);
    } catch (err) {
        console.error('Analytics Error:', err);
        window.location.replace('../user dashboard/user-login.html');
    }
    
    // Sidebar toggle for mobile
    const hamburger = document.getElementById('admin-hamburger');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    
    if (hamburger && sidebar && overlay) {
        hamburger.onclick = () => {
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
        };
        overlay.onclick = () => {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
        };
    }
})();

function renderAnalytics(data) {
    // 0. Update report date
    // document.getElementById('report-date').textContent = 'Generated on ' + new Date().toLocaleString();

    // 1. DATA PROCESSING
    const total = data.length;
    
    // Average Applications (Last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentApps = data.filter(a => new Date(a.applied_date) >= sevenDaysAgo);
    const avg = (recentApps.length / 7).toFixed(1);

    // Top Workplace Location
    const workMap = {};
    data.forEach(a => { if(a.workplace) workMap[a.workplace] = (workMap[a.workplace] || 0) + 1; });
    const sortedWork = Object.entries(workMap).sort((a,b) => b[1] - a[1]);
    const topWork = sortedWork[0] ? sortedWork[0][0] : '—';

    // Top Role
    const roleMap = {};
    data.forEach(a => { if(a.role) roleMap[a.role] = (roleMap[a.role] || 0) + 1; });
    const sortedRoles = Object.entries(roleMap).sort((a,b) => b[1] - a[1]);
    const topRole = sortedRoles[0] ? sortedRoles[0][0] : '—';

    // Trend Calculation (Today vs Yesterday)
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yestStr = yesterday.toISOString().split('T')[0];

    const todayApps = data.filter(a => a.applied_date && a.applied_date.startsWith(today)).length;
    const yestApps = data.filter(a => a.applied_date && a.applied_date.startsWith(yestStr)).length;
    
    let trend = 0;
    if (yestApps > 0) {
        trend = ((todayApps - yestApps) / yestApps) * 100;
    } else if (todayApps > 0) {
        trend = 100;
    }
    
    const trendEl = document.getElementById('kpi-trend');
    trendEl.textContent = `${trend >= 0 ? '+' : ''}${trend.toFixed(1)}% vs yesterday`;
    trendEl.style.color = trend >= 0 ? '#10b981' : '#ef4444';

    // Update KPI Elements
    document.getElementById('kpi-total').textContent = total.toLocaleString();
    document.getElementById('kpi-avg').textContent = avg;
    document.getElementById('kpi-location').textContent = topWork;
    document.getElementById('kpi-position').textContent = topRole;

    // Chart.js Global Configuration
    Chart.defaults.font.family = "'Inter', system-ui, -apple-system, sans-serif";
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.plugins.legend.labels.usePointStyle = true;

    // A. Daily Applications (Line)
    const dailyData = {};
    // Last 7 days labels
    for(let i=6; i>=0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const ds = d.toISOString().split('T')[0];
        dailyData[ds] = 0;
    }
    data.forEach(a => {
        const ds = a.applied_date ? a.applied_date.split(' ')[0] : null;
        if(ds && dailyData[ds] !== undefined) dailyData[ds]++;
    });

    new Chart(document.getElementById('dailyChart'), {
        type: 'line',
        data: {
            labels: Object.keys(dailyData),
            datasets: [{
                label: 'Applications',
                data: Object.values(dailyData),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { precision: 0 } },
                x: { grid: { display: false } }
            }
        }
    });

    // B. Applications by Location (Bar)
    const topWorkData = sortedWork.slice(0, 8);
    new Chart(document.getElementById('locationChart'), {
        type: 'bar',
        data: {
            labels: topWorkData.map(x => x[0]),
            datasets: [{
                label: 'Applications',
                data: topWorkData.map(x => x[1]),
                backgroundColor: '#10b981',
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                x: { grid: { display: false } }
            }
        }
    });

    // C. Preferred Work Locations (Pie)
    const prefMap = {};
    data.forEach(a => { if(a.pref_location) prefMap[a.pref_location] = (prefMap[a.pref_location] || 0) + 1; });
    const sortedPref = Object.entries(prefMap).sort((a,b) => b[1] - a[1]);
    const topPrefData = sortedPref.slice(0, 5);

    new Chart(document.getElementById('prefLocationChart'), {
        type: 'pie',
        data: {
            labels: topPrefData.map(x => x[0]),
            datasets: [{
                data: topPrefData.map(x => x[1]),
                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { 
                legend: { position: 'right', labels: { padding: 20 } }
            }
        }
    });

    // D. Preferred Job Positions (Horizontal Bar)
    const topRoleData = sortedRoles.slice(0, 6);
    new Chart(document.getElementById('roleChart'), {
        type: 'bar',
        data: {
            labels: topRoleData.map(x => x[0]),
            datasets: [{
                label: 'Applications',
                data: topRoleData.map(x => x[1]),
                backgroundColor: '#f59e0b',
                borderRadius: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                y: { grid: { display: false } }
            }
        }
    });

    // 2. RENDER TABLES
    const locBody = document.getElementById('top-locations-body');
    locBody.innerHTML = sortedWork.slice(0, 6).map(item => {
        const pct = ((item[1] / total) * 100).toFixed(1);
        return `
            <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 12px 0; font-weight: 600; color: #0f172a;">${item[0]}</td>
                <td style="padding: 12px 0; text-align: right; color: #64748b;">${item[1]}</td>
                <td style="padding: 12px 0; text-align: right; color: #64748b;">${pct}%</td>
            </tr>
        `;
    }).join('');

    const prefBody = document.getElementById('top-pref-locations-body');
    prefBody.innerHTML = sortedPref.slice(0, 6).map(item => {
        const pct = ((item[1] / total) * 100).toFixed(1);
        return `
            <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 12px 0; font-weight: 600; color: #0f172a;">${item[0]}</td>
                <td style="padding: 12px 0; text-align: right; color: #64748b;">${item[1]}</td>
                <td style="padding: 12px 0; text-align: right; color: #64748b;">${pct}%</td>
            </tr>
        `;
    }).join('');
}
