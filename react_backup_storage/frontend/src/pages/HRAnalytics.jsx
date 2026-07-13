import { useEffect, useState, useCallback, cloneElement } from 'react';
import AdminLayout from '../components/AdminLayout';
import '../styles/admin.css';
import { 
  Line, 
  Bar, 
  Doughnut 
} from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Users, Briefcase, Activity, Target } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const HRAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    avg: 0,
    topLocation: '—',
    topRole: '—',
    trend: 0
  });

  const [charts, setCharts] = useState({
    daily: { labels: [], data: [] },
    origins: { labels: [], data: [] },
    preferences: { labels: [], data: [] },
    roles: { labels: [], data: [] }
  });

  const [tables, setTables] = useState({
    topOrigins: [],
    topPreferences: []
  });

  const processData = useCallback((applicants) => {
    if (!applicants || !Array.isArray(applicants)) return;

    const total = applicants.length;
    const dailyMap = {};
    const originsMap = {};
    const prefMap = {};
    const roleMap = {};

    applicants.forEach(a => {
      const date = new Date(a.applied_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      dailyMap[date] = (dailyMap[date] || 0) + 1;
      const city = a.address ? a.address.split(',')[0].trim() : 'Unknown';
      originsMap[city] = (originsMap[city] || 0) + 1;
      prefMap[a.workplace] = (prefMap[a.workplace] || 0) + 1;
      roleMap[a.role] = (roleMap[a.role] || 0) + 1;
    });

    const sortedOrigins = Object.entries(originsMap).sort((a,b) => b[1] - a[1]);
    const sortedPrefs = Object.entries(prefMap).sort((a,b) => b[1] - a[1]);
    const sortedRoles = Object.entries(roleMap).sort((a,b) => b[1] - a[1]);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentCount = applicants.filter(a => new Date(a.applied_date) >= sevenDaysAgo).length;
    
    setStats({
      total,
      avg: (recentCount / 7).toFixed(1),
      topLocation: sortedPrefs[0]?.[0] || '—',
      topRole: sortedRoles[0]?.[0] || '—',
      trend: ((recentCount / total) * 100).toFixed(1)
    });

    setCharts({
      daily: { labels: Object.keys(dailyMap).slice(-7), data: Object.values(dailyMap).slice(-7) },
      origins: { labels: sortedOrigins.slice(0, 5).map(x => x[0]), data: sortedOrigins.slice(0, 5).map(x => x[1]) },
      preferences: { labels: sortedPrefs.slice(0, 4).map(x => x[0]), data: sortedPrefs.slice(0, 4).map(x => x[1]) },
      roles: { labels: sortedRoles.slice(0, 5).map(x => x[0]), data: sortedRoles.slice(0, 5).map(x => x[1]) }
    });

    setTables({
      topOrigins: sortedOrigins.slice(0, 5).map(([loc, count]) => ({ loc, count, pct: ((count / total) * 100).toFixed(1) })),
      topPreferences: sortedPrefs.slice(0, 5).map(([loc, count]) => ({ loc, count, pct: ((count / total) * 100).toFixed(1) }))
    });
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/ApplicaitonPortal_php/api/get_applicants.php');
      const applicants = await res.json();
      processData(applicants);
      setLoading(false);
    } catch (err) {
      console.error('Fetch error:', err);
      setLoading(false);
    }
  }, [processData]);

  useEffect(() => {
    const load = async () => {
      await fetchData();
    };
    load();
  }, [fetchData]);

  if (loading) return <AdminLayout><div className="p-10">Loading Intelligence...</div></AdminLayout>;

  return (
    <AdminLayout>
      <header className="top-header">
        <div className="header-main">
          <h1 className="page-title">Executive HR Analytics</h1>
          <p className="subtitle">Strategic recruitment insights and candidate metrics</p>
        </div>
      </header>

      {/* KPI Row */}
      <div className="stats-grid">
        <StatCard title="Total Applications" value={stats.total} type="total" icon={<Users />} />
        <StatCard title="Velocity" value={`${stats.avg}/day`} type="interview" icon={<Activity />} />
        <StatCard title="Top Location" value={stats.topLocation} type="pending" icon={<Target />} />
        <StatCard title="Lead Position" value={stats.topRole} type="warning" icon={<Briefcase />} />
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        <ChartBox title="Application Momentum (7D)">
          <Line 
            data={{
              labels: charts.daily.labels,
              datasets: [{ label: 'New Apps', data: charts.daily.data, borderColor: '#3b82f6', backgroundColor: 'rgba(59, 130, 246, 0.1)', fill: true, tension: 0.4 }]
            }}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
          />
        </ChartBox>

        <ChartBox title="Geographic Origins">
          <Bar 
            data={{
              labels: charts.origins.labels,
              datasets: [{ label: 'Candidates', data: charts.origins.data, backgroundColor: '#10b981', borderRadius: 8 }]
            }}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
          />
        </ChartBox>

        <ChartBox title="Workplace Distribution">
          <Doughnut 
            data={{
              labels: charts.preferences.labels,
              datasets: [{ data: charts.preferences.data, backgroundColor: ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b'], borderWidth: 0 }]
            }}
            options={{ responsive: true, maintainAspectRatio: false, cutout: '70%' }}
          />
        </ChartBox>

        <ChartBox title="Position Analysis">
          <Bar 
            data={{
              labels: charts.roles.labels,
              datasets: [{ label: 'Apps', data: charts.roles.data, backgroundColor: '#f59e0b', borderRadius: 8, indexAxis: 'y' }]
            }}
            options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
          />
        </ChartBox>
      </div>

      {/* Tables Grid */}
      <div className="charts-grid" style={{ marginTop: '24px' }}>
        <TableCard title="Application Origins (City)" data={tables.topOrigins} />
        <TableCard title="Top Work Locations" data={tables.topPreferences} />
      </div>
    </AdminLayout>
  );
};

const StatCard = ({ title, value, type, icon }) => (
  <div className={`stat-card ${type}`}>
    <div className="stat-title">{title}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-sub">{type === 'total' ? 'Total Database' : 'Performance Insight'}</div>
    <div className="stat-icon" style={{ opacity: 0.1, position: 'absolute', right: '20px', bottom: '20px' }}>
      {cloneElement(icon, { size: 48 })}
    </div>
  </div>
);

const ChartBox = ({ title, children }) => (
  <div className="chart-container">
    <h3>{title}</h3>
    <div style={{ height: '280px' }}>
      {children}
    </div>
  </div>
);

const TableCard = ({ title, data }) => (
  <div className="chart-container">
    <h3>{title}</h3>
    <div className="table-responsive">
      <table>
        <thead>
          <tr>
            <th>Loc</th>
            <th style={{ textAlign: 'right' }}>Qty</th>
            <th style={{ textAlign: 'right' }}>%</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <td><strong>{row.loc}</strong></td>
              <td style={{ textAlign: 'right' }}>{row.count}</td>
              <td style={{ textAlign: 'right', color: '#3b82f6', fontWeight: '700' }}>{row.pct}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default HRAnalytics;
