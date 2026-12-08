import React from 'react';

// Colour-map object for parcel status pill badges (light-theme friendly)
const STATUS_STYLES = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8', border: '1px solid #bfdbfe' },
  'in-transit': { backgroundColor: '#ffedd5', color: '#c2410c', border: '1px solid #fed7aa' },
  'out-for-delivery': { backgroundColor: '#f3e8ff', color: '#7e22ce', border: '1px solid #e9d5ff' },
  delivered: { backgroundColor: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' },
  cancelled: { backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' },
};

/**
 * Presentational component for a single parcel.
 * Never makes API calls; receives all data and callbacks via props.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  originHubName,
  onCancel,
}) {
  const badgeStyle = STATUS_STYLES[status] || STATUS_STYLES.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <div className="detail-label">Tracking ID</div>
          <div className="tracking-id">{trackingId}</div>
        </div>

        <div className="badge-row">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={badgeStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="detail-item">
          <span className="detail-label">Destination</span>
          <span className="detail-value">{destinationCity}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Service Type</span>
          <span className="detail-value" style={{ textTransform: 'capitalize' }}>
            {serviceType}
          </span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Charge</span>
          <span className="detail-value">₹{charge}</span>
        </div>

        {originHubName && (
          <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
            <span className="detail-label">Origin Hub</span>
            <span className="detail-value">{originHubName}</span>
          </div>
        )}
      </div>

      <div className="parcel-card-footer">
        <span className="detail-label">
          {status === 'booked' ? 'Eligible for cancellation' : 'Status locked for customer'}
        </span>

        {status === 'booked' && onCancel && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
