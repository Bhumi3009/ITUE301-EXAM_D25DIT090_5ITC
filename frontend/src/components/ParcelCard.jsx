// Presentational component: receives data + callback, never calls the API.
const STATUS_COLORS = {
  booked: '#2563eb',             // blue
  'in-transit': '#f97316',       // orange
  'out-for-delivery': '#7c3aed', // purple
  delivered: '#16a34a',          // green
  cancelled: '#6b7280',          // grey
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>{trackingId}</h3>
        <span className="pill" style={{ background: STATUS_COLORS[status] }}>{status}</span>
      </div>

      {serviceType === 'express' && <span className="express">EXPRESS</span>}

      <p><b>Destination:</b> {destinationCity}</p>
      <p><b>Weight:</b> {weightKg} kg</p>
      <p><b>Service:</b> {serviceType}</p>
      <p><b>Charge:</b> ₹{charge}</p>

      {status === 'booked' && (
        <button className="btn danger" onClick={() => onCancel(trackingId)}>Cancel</button>
      )}
    </div>
  );
}
