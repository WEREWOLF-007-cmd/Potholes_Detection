import { useEffect, useState } from 'react';
import { fetchPotholes, fetchStats } from './api';
import type { Pothole } from './api';
import Map from './components/Map';
import { 
  AlertTriangle, CheckCircle, Activity, MapPin, 
  Search, RefreshCw, AlertOctagon, FileText
} from 'lucide-react';

type DashboardView = 'dashboard' | 'map' | 'reports';

function App() {
  const [potholes, setPotholes] = useState<Pothole[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'high', 'medium', 'low'
  const [view, setView] = useState<DashboardView>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');

  const center: [number, number] = [20.5937, 78.9629]; // India center

  const loadData = async () => {
    setLoading(true);
    try {
      const [potholesData, statsData] = await Promise.all([
        fetchPotholes(),
        fetchStats()
      ]);
      setPotholes(potholesData);
      setStats(statsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredPotholes = potholes.filter((pothole) => 
    (filter === 'all' ? true : pothole.severity === filter) &&
    `${pothole.severity} ${pothole.location.latitude} ${pothole.location.longitude}`
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())
  );

  const MapSection = ({ fullHeight = false }: { fullHeight?: boolean }) => (
    <div className={`map-section ${fullHeight ? 'map-section-full' : ''}`}>
      <div className="section-header">
        <h2>{fullHeight ? 'Live Pothole Map' : 'City Map Overview'}</h2>
        <div className="filters">
          {(['all', 'high', 'medium', 'low'] as const).map((severity) => (
            <button
              key={severity}
              className={`filter-btn ${filter === severity ? severity === 'all' ? 'active' : `active-${severity === 'low' ? 'amber' : severity === 'medium' ? 'orange' : 'red'}` : ''}`}
              onClick={() => setFilter(severity)}>
              {severity[0].toUpperCase() + severity.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="map-wrapper">
        <Map potholes={filteredPotholes} center={center} />
      </div>
    </div>
  );

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <AlertOctagon className="brand-icon" size={28} />
          <h1>RoadGuardian</h1>
          <span className="badge">City Admin</span>
        </div>

        <div className="nav-section">
          <h3>Overview</h3>
          <nav>
            <button type="button" className={view === 'dashboard' ? 'active' : ''} onClick={() => setView('dashboard')}><Activity size={18} /> Dashboard</button>
            <button type="button" className={view === 'map' ? 'active' : ''} onClick={() => setView('map')}><MapPin size={18} /> Live Map</button>
            <button type="button" className={view === 'reports' ? 'active' : ''} onClick={() => setView('reports')}><FileText size={18} /> Reports</button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header">
          <div className="search-bar">
            <Search size={18} className="icon" />
            <input type="text" placeholder="Search severity or coordinates..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          </div>
          <div className="actions">
            <button className="btn-icon" onClick={loadData} disabled={loading}>
              <RefreshCw size={18} className={loading ? 'spin' : ''} />
            </button>
            <div className="profile">
              <img src="https://ui-avatars.com/api/?name=Admin&background=0274DF&color=fff" alt="Profile" />
            </div>
          </div>
        </header>

        {view === 'dashboard' && <div className="dashboard-grid">
          {/* Stats Cards */}
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-icon bg-blue">
                <AlertTriangle size={24} color="#3B82F6" />
              </div>
              <div className="stat-info">
                <p>Total Reports</p>
                <h3>{stats?.totalReports || 0}</h3>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon bg-green">
                <CheckCircle size={24} color="#10B981" />
              </div>
              <div className="stat-info">
                <p>Verified Potholes</p>
                <h3>{stats?.verifiedPotholes || potholes.length || 0}</h3>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon bg-red">
                <AlertOctagon size={24} color="#EF4444" />
              </div>
              <div className="stat-info">
                <p>Critical Zones</p>
                <h3>{stats?.criticalZones || 0}</h3>
              </div>
            </div>
          </div>

          <MapSection />
        </div>}

        {view === 'map' && <MapSection fullHeight />}

        {view === 'reports' && (
          <section className="reports-section">
            <div className="section-header">
              <h2>Reports</h2>
              <span>{filteredPotholes.length} result{filteredPotholes.length === 1 ? '' : 's'}</span>
            </div>
            {filteredPotholes.length === 0 ? (
              <p className="empty-state">No pothole reports match the selected filters.</p>
            ) : (
              <div className="reports-list">
                {filteredPotholes.map((pothole) => (
                  <article className="report-row" key={pothole._id}>
                    <span className={`severity-dot severity-${pothole.severity}`} />
                    <div><strong>{pothole.severity.toUpperCase()} severity</strong><p>{pothole.location.latitude.toFixed(5)}, {pothole.location.longitude.toFixed(5)}</p></div>
                    <span>{pothole.isVerified ? 'Verified' : 'Pending'}</span>
                    <time>{new Date(pothole.createdAt).toLocaleDateString()}</time>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
