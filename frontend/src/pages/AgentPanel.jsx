import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

export default function AgentPanel() {
  const { token, role } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Role guard: non-agents cannot stay on /agent
  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  useEffect(() => {
    let ignore = false;

    async function loadAgentData() {
      setLoading(true);
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/hubs`),
        ]);

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        if (!ignore) {
          if (parcelsRes.ok) setParcels(parcelsData.parcels || []);
          if (hubsRes.ok) setHubs(hubsData.hubs || []);
        }
      } catch {
        if (!ignore) setError('Failed to load agent operations data.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadAgentData();
    return () => {
      ignore = true;
    };
  }, [token]);

  async function handleAdvanceStatus(parcelId) {
    setError('');
    try {
      const res = await fetch(`${API_URL}/parcels/${parcelId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Status update failed');

      setParcels((prev) => prev.map((p) => (p._id === parcelId ? data.parcel : p)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleHub(hubId) {
    setError('');
    try {
      const res = await fetch(`${API_URL}/hubs/${hubId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Hub toggle failed');

      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="section-stack">
      <div className="page-header">
        <div>
          <h1>Delivery Agent Operations Panel</h1>
          <p className="page-subtitle">
            Advance parcel statuses along the delivery flow and manage hub availability.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Parcel Status Updates</h2>
        {loading ? (
          <p>Loading parcels...</p>
        ) : parcels.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No parcels found.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Destination</th>
                  <th>Weight / Type</th>
                  <th>Current Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {parcels.map((p) => {
                  const nextStep = NEXT_STATUS[p.status];
                  return (
                    <tr key={p._id}>
                      <td>
                        <code>{p.trackingId}</code>
                      </td>
                      <td>{p.destinationCity}</td>
                      <td>
                        {p.weightKg} kg ({p.serviceType})
                      </td>
                      <td>
                        <strong>{p.status}</strong>
                      </td>
                      <td>
                        {nextStep ? (
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleAdvanceStatus(p._id)}
                          >
                            Move to {nextStep}
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            Terminal state
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Hub Operational Controls (Invalidates Cache)</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Hub Name</th>
                <th>City</th>
                <th>Pincode</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {hubs.map((hub) => (
                <tr key={hub._id}>
                  <td>{hub.name}</td>
                  <td>{hub.city}</td>
                  <td>{hub.pincode}</td>
                  <td>{hub.isOperational ? 'Operational' : 'Offline'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => handleToggleHub(hub._id)}
                    >
                      {hub.isOperational ? 'Mark Offline' : 'Mark Operational'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
