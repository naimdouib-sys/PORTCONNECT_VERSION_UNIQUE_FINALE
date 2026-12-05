import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchOwners,
  createOwner,
  updateOwner,
  deleteOwner,
} from '../../features/partners/partnersSlice';
import { fetchBoats } from '../../features/fleet/fleetSlice';

const OwnersPage = () => {
  const dispatch = useDispatch();
  const { owners, loading, error } = useSelector((state) => state.partners);
  const { boats } = useSelector((state) => state.fleet);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', boats: [] });

  useEffect(() => {
    dispatch(fetchOwners());
    dispatch(fetchBoats());
  }, [dispatch]);

  const resetForm = () => {
    setForm({ name: '', phone: '', email: '', boats: [] });
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (owner) => {
    setForm({
      name: owner.name,
      phone: owner.phone,
      email: owner.email,
      boats: owner.boats ?? [],
    });
    setEditing(owner);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await dispatch(updateOwner({ id: editing.id, ...form }));
    } else {
      await dispatch(createOwner(form));
    }
    resetForm();
  };

  const handleDelete = async (owner) => {
    if (!window.confirm(`Delete ${owner.name}?`)) return;
    await dispatch(deleteOwner(owner.id));
  };

  if (loading) return <div className="spinner-border" role="status"><span className="visually-hidden">Loading...</span></div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Owners</h2>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          <i className="bi bi-plus-lg me-1"></i> Add Owner
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5>{editing ? 'Edit Owner' : 'New Owner'}</h5>
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <input className="form-control" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="col-md-4">
                  <input className="form-control" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="col-md-4">
                  <input className="form-control" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                {/* Association obligatoire, dans le MÊME formulaire */}
                <div className="col-12">
                  <label className="form-label fw-semibold">Boats</label>
                  <select
                    className="form-select"
                    multiple
                    required
                    size={Math.min(Math.max(boats.length, 1), 5)}
                    value={form.boats.map(String)}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        boats: Array.from(e.target.selectedOptions).map((o) => Number(o.value)),
                      })
                    }
                  >
                    {boats.length === 0 && (
                      <option value="" disabled>
                        No boats available yet. Create them in Fleet Management first.
                      </option>
                    )}
                    {boats.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.imo})
                      </option>
                    ))}
                  </select>
                  <div className="form-text">Select the boat(s) of this owner (Ctrl/Cmd + click for multiple).</div>
                </div>
              </div>
              <div className="mt-3 d-flex gap-2">
                <button className="btn btn-success" type="submit">{editing ? 'Update' : 'Create'}</button>
                <button className="btn btn-secondary" type="button" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {owners.length === 0 ? (
        <p className="text-muted">No owners registered yet.</p>
      ) : (
        <table className="table table-hover">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Boats</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {owners.map((o) => (
              <tr key={o.id}>
                <td>{o.name}</td>
                <td>{o.phone || '—'}</td>
                <td>{o.email || '—'}</td>
                <td>{o.boat_count ?? o.boats?.length ?? 0}</td>
                <td>
                  <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(o)}>
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(o)}>
                    <i className="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default OwnersPage;
