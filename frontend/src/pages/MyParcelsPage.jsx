import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { apiFetch } from '../api.js';
import ParcelCard from '../components/ParcelCard.jsx';

const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiFetch('/parcels/my', { token });
        setParcels(data.parcels);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false); // reset on success AND failure
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // PATCH /parcels/:id/cancel, then update only that parcel in state
  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    try {
      const data = await apiFetch(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      setParcels((prev) => prev.map((p) => (p._id === data.parcel._id ? data.parcel : p)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      alert(err.message);
    }
  };

  // derived at render time; full array stays in state
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return <p className="center">Loading your parcels...</p>;
  if (error) return <p className="error center">{error}</p>;

  return (
    <div className="panel">
      <div className="toolbar">
        <h2>My Parcels</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {FILTERS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      {visible.length === 0 && <p>No parcels found.</p>}

      <div className="grid">
        {visible.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
