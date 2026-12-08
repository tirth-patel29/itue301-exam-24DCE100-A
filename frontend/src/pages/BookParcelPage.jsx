import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { calculateCharge } from '../utils/charge';

import { API_URL } from '../utils/api';

export default function BookParcelPage() {
  const { token, role } = useAuth();

  if (role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  if (role === 'agent') {
    return <Navigate to="/agent" replace />;
  }

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  // Derived during render from weightKg & serviceType (never stored in separate state)
  const estimate = calculateCharge(weightKg, serviceType);

  useEffect(() => {
    let ignore = false;

    async function fetchHubs() {
      try {
        const res = await fetch(`${API_URL}/hubs`);
        const data = await res.json();
        if (!ignore && res.ok && Array.isArray(data.hubs)) {
          setHubs(data.hubs);
          const firstOperational = data.hubs.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (!ignore) setError('Failed to load hubs from server.');
      } finally {
        if (!ignore) setHubsLoading(false);
      }
    }

    fetchHubs();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.errors?.join(', ') || data.message || 'Booking failed');
      }

      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ maxWidth: '620px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="page-subtitle">Select an operational origin hub and get an instant fare estimate.</p>
        </div>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        {bookedParcel && (
          <div className="alert alert-success">
            <strong>Parcel Booked!</strong> Tracking ID:{' '}
            <code style={{ fontWeight: 700 }}>{bookedParcel.trackingId}</code> — Server Charge: ₹
            {bookedParcel.charge}.{' '}
            <Link to="/my-parcels" style={{ textDecoration: 'underline', fontWeight: 600 }}>
              View My Parcels
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="originHub">Origin Hub</label>
            <select
              id="originHub"
              className="form-control"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              <option value="">{hubsLoading ? 'Loading hubs...' : 'Select an origin hub'}</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                  {hub.name} ({hub.city} - {hub.pincode}) {!hub.isOperational ? '[Offline]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              className="form-control"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Parcel Weight (kg) [0.1 – 30 kg]</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              className="form-control"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Service Type</label>
            <div className="radio-row">
              <label className={`radio-option ${serviceType === 'standard' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                Standard (1x)
              </label>

              <label className={`radio-option ${serviceType === 'express' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                Express (1.5x)
              </label>
            </div>
          </div>

          <div className="estimate-box">
            <span className="estimate-label">Estimated charge:</span>
            <span className="estimate-value">₹{estimate}</span>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting || hubsLoading}>
            {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
}
