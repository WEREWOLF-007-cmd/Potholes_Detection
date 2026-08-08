import { useEffect, useState } from 'react';
import { fetchPotholes, fetchStats } from './api';
import type { Pothole } from './api';
import Map from './components/Map';
import { 
  AlertTriangle, CheckCircle, Activity, MapPin, 
  Search, RefreshCw, AlertOctagon 
} from 'lucide-react';

function App() {
  const [potholes, setPotholes] = useState<Pothole[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'high', 'medium', 'low'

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

  const filteredPotholes = potholes.filter(p => 
    filter === 'all' ? true : p.severity === filter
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
            <a href="#" className="active"><Activity size={18} /> Dashboard</a>
            <a href="#"><MapPin size={18} /> Live Map</a>
            <a href="#"><AlertTriangle size={18} /> Reports</a>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="header">
          <div className="search-bar">
            <Search size={18} className="icon" />
            <input type="text" placeholder="Search areas, roads..." />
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

        <div className="dashboard-grid">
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

          {/* Map Section */}
          <div className="map-section">
            <div className="section-header">
              <h2>City Map Overview</h2>
              <div className="filters">
                <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
                <button className={`filter-btn ${filter === 'high' ? 'active-red' : ''}`} onClick={() => setFilter('high')}>High</button>
                <button className={`filter-btn ${filter === 'medium' ? 'active-orange' : ''}`} onClick={() => setFilter('medium')}>Medium</button>
                <button className={`filter-btn ${filter === 'low' ? 'active-amber' : ''}`} onClick={() => setFilter('low')}>Low</button>
              </div>
            </div>
            
            <div className="map-wrapper">
              <Map potholes={filteredPotholes} center={center} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
