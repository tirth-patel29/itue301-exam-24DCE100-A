import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../utils/api';

export default function AdminPanel() {
  const { token, role } = useAuth();
  const [users, setUsers] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // New hub form state
  const [hubName, setHubName] = useState('');
  const [hubCity, setHubCity] = useState('');
  const [hubPincode, setHubPincode] = useState('');

  if (role !== 'admin') {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/admin/overview`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load admin overview');

        if (!ignore) {
          setUsers(data.users || []);
          setHubs(data.hubs || []);
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadOverview();
    return () => {
      ignore = true;
    };
  }, [token]);

  async function handleRoleChange(userId, nextRole) {
    setError('');
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to update role');

      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateHub(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/hubs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: hubName,
          city: hubCity,
          pincode: hubPincode,
          isOperational: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.errors?.join(', ') || data.message || 'Failed to add hub');

      setHubs((prev) => [...prev, data.hub]);
      setHubName('');
      setHubCity('');
      setHubPincode('');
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
      if (!res.ok) throw new Error(data.message || 'Failed to toggle hub');

      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="section-stack">
      <div className="page-header">
        <div>
          <h1>Admin Control Panel</h1>
          <p className="page-subtitle">
            Manage user roles (Customer, Agent, Admin), hubs, and view all shipments.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>User Role Management ({users.length})</h2>
        {loading ? (
          <p>Loading users...</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Change Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <strong style={{ textTransform: 'capitalize' }}>{u.role}</strong>
                    </td>
                    <td>
                      <select
                        className="form-control"
                        style={{ width: 'auto', padding: '0.35rem 0.6rem' }}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      >
                        <option value="customer">customer</option>
                        <option value="agent">agent</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Add New Hub</h2>
        <form
          onSubmit={handleCreateHub}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}
        >
          <input
            type="text"
            className="form-control"
            placeholder="Hub Name (e.g. Anand Hub)"
            value={hubName}
            onChange={(e) => setHubName(e.target.value)}
            required
          />
          <input
            type="text"
            className="form-control"
            placeholder="City (e.g. Anand)"
            value={hubCity}
            onChange={(e) => setHubCity(e.target.value)}
            required
          />
          <input
            type="text"
            className="form-control"
            placeholder="6-digit Pincode"
            value={hubPincode}
            onChange={(e) => setHubPincode(e.target.value)}
            pattern="\d{6}"
            required
          />
          <button type="submit" className="btn btn-primary">
            Add Hub
          </button>
        </form>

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

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>All Parcels ({parcels.length})</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Customer</th>
                <th>Destination</th>
                <th>Charge</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {parcels.map((p) => (
                <tr key={p._id}>
                  <td>
                    <code>{p.trackingId}</code>
                  </td>
                  <td>{p.customerId?.name || p.customerId?.email || '—'}</td>
                  <td>{p.destinationCity}</td>
                  <td>₹{p.charge}</td>
                  <td>{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
