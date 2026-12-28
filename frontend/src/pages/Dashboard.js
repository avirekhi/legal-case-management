import Icon from "../components/Icon";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStatsApi } from "../api/services";
import StatusBadge from "../components/StatusBadge";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await getStatsApi();
        setStats(data);
      } catch (err) {
        setError("Failed to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-wrap">
          <span className="spinner"></span> Loading dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your firm's cases, clients, and hearings</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {stats && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue"><Icon name="folder" /></div>
              <div>
                <div className="stat-value">{stats.totalCases}</div>
                <div className="stat-label">Total Cases</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon amber"><Icon name="clock" /></div>
              <div>
                <div className="stat-value">{stats.activeCases}</div>
                <div className="stat-label">Active Cases</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><Icon name="check" /></div>
              <div>
                <div className="stat-value">{stats.closedCases}</div>
                <div className="stat-label">Closed Cases</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple"><Icon name="users" /></div>
              <div>
                <div className="stat-value">{stats.totalClients}</div>
                <div className="stat-label">Total Clients</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon gold"><Icon name="scale" /></div>
              <div>
                <div className="stat-value">{stats.totalLawyers}</div>
                <div className="stat-label">Total Lawyers</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red"><Icon name="calendar" /></div>
              <div>
                <div className="stat-value">{stats.upcomingHearings}</div>
                <div className="stat-label">Upcoming Hearings</div>
              </div>
            </div>
          </div>

          <div className="two-col-grid">
            <div className="panel">
              <div className="panel-header">
                <h3>Recent Cases</h3>
                <Link to="/cases" className="btn btn-outline btn-sm">
                  View All
                </Link>
              </div>
              <div className="table-wrap">
                {stats.recentCases.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📁</div>
                    No cases yet. Add your first case to get started.
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Case No.</th>
                        <th>Title</th>
                        <th>Client</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentCases.map((c) => (
                        <tr key={c._id}>
                          <td>
                            <Link to={`/cases/${c._id}`} style={{ color: "var(--info)", fontWeight: 600 }}>
                              {c.caseNumber}
                            </Link>
                          </td>
                          <td>{c.title}</td>
                          <td>{c.client?.name || "—"}</td>
                          <td>
                            <StatusBadge status={c.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="panel">
              <div className="panel-header">
                <h3>Upcoming Hearings</h3>
                <Link to="/hearings" className="btn btn-outline btn-sm">
                  View All
                </Link>
              </div>
              <div className="panel-body" style={{ padding: "8px 20px" }}>
                {stats.nextHearings.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📅</div>
                    No upcoming hearings scheduled.
                  </div>
                ) : (
                  stats.nextHearings.map((h) => (
                    <div key={h._id} className="doc-item">
                      <div>
                        <div className="doc-name">
                          {h.case?.caseNumber} — {h.case?.title}
                        </div>
                        <div className="doc-desc">
                          {formatDate(h.hearingDate)} at {h.hearingTime}
                          {h.courtRoom ? ` · ${h.courtRoom}` : ""}
                        </div>
                      </div>
                      <StatusBadge status={h.status} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
