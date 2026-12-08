import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';
import { calculateCharge } from '../utils/charge.js';

export default function BookParcelPage() {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);

  // load hubs for the dropdown
  useEffect(() => {
    apiFetch('/hubs')
      .then((data) => setHubs(data.hubs))
      .catch(() => setError('Could not load hubs'));
  }, []);

  // derived during render (NOT stored in state)
  const weight = parseFloat(weightKg);
  const estimate = !isNaN(weight) && weight > 0 ? calculateCharge(weight, serviceType) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBooked(null);
    setSubmitting(true);
    try {
      const data = await apiFetch('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: weight, serviceType },
      });
      setBooked(data.parcel);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      setError(err.errors ? err.errors.join(', ') : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="panel narrow">
      <h2>Book a Parcel</h2>
      <form onSubmit={handleSubmit}>
        <label>Origin hub</label>
        <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
          <option value="">-- select hub --</option>
          {hubs.map((h) => (
            <option key={h._id} value={h._id}>
              {h.name} ({h.city}){h.isOperational ? '' : ' - not operational'}
            </option>
          ))}
        </select>

        <label>Destination city</label>
        <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />

        <label>Weight (kg)</label>
        <input type="number" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required />

        <label>Service type</label>
        <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>

        <h3 className="estimate">Estimated charge: ₹{estimate !== null ? estimate : '___'}</h3>

        {error && <p className="error">{error}</p>}
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Booking...' : 'Book Parcel'}
        </button>
      </form>

      {booked && (
        <div className="success-box">
          Parcel booked! Tracking ID: <b>{booked.trackingId}</b> (Charge: ₹{booked.charge})
        </div>
      )}
    </div>
  );
}
