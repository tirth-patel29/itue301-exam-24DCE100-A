import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

import { API_URL } from '../utils/api';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  if (role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  if (role === 'agent') {
    return <Navigate to="/agent" replace />;
  }

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function loadParcels() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!res.ok) {
          throw new Error('Fetch failed');
        }

        const data = await res.json();
        if (!ignore) {
          setParcels(data.parcels || []);
        }
      } catch {
        if (!ignore) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel parcel.');
      }

      // Update only the cancelled parcel in state without re-fetching the whole list
      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? data.parcel : p))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  // Filter already-fetched parcels at render time without making a new API request
  const visibleParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="page-subtitle">Track active shipments and manage your bookings.</p>
        </div>

        <div className="filter-bar">
          <label htmlFor="statusFilter" style={{ fontSize: '0.88rem', fontWeight: 600 }}>
            Status:
          </label>
          <select
            id="statusFilter"
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card empty-state">Loading your parcels...</div>
      ) : visibleParcels.length === 0 ? (
        <div className="card empty-state">
          <p style={{ margin: '0 0 1rem' }}>
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No parcels match status "${statusFilter}".`}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn btn-primary">
              Book Your First Parcel
            </Link>
          )}
        </div>
      ) : (
        <div className="parcel-grid">
          {visibleParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              originHubName={
                parcel.originHubId
                  ? `${parcel.originHubId.name} (${parcel.originHubId.city})`
                  : ''
              }
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
