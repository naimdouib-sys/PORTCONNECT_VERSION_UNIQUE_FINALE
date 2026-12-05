import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import BoatCard from '../../components/fleet/BoatCard';
import BoatFormModal from '../../components/fleet/BoatFormModal';
import {
  fetchBoats,
  createBoat,
  updateBoat,
  deleteBoat,
} from '../../features/fleet/fleetSlice';
import {
  fetchOwners,
  fetchShippingCompanies,
} from '../../features/partners/partnersSlice';

const FleetPage = () => {
  const dispatch = useDispatch();
  const { boats, loading, error } = useSelector((state) => state.fleet);
  const { owners, shippingCompanies } = useSelector((state) => state.partners);
  const [showModal, setShowModal] = useState(false);
  const [editingBoat, setEditingBoat] = useState(null);

  useEffect(() => {
    dispatch(fetchBoats());
    dispatch(fetchOwners());
    dispatch(fetchShippingCompanies());
  }, [dispatch]);

  const handleOpenAdd = () => {
    setEditingBoat(null);
    setShowModal(true);
  };

  const handleOpenEdit = (boat) => {
    setEditingBoat(boat);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBoat(null);
  };

  const handleSubmit = async (payload) => {
    try {
      if (editingBoat) {
        await dispatch(updateBoat({ id: editingBoat.id, ...payload })).unwrap();
      } else {
        await dispatch(createBoat(payload)).unwrap();
      }
      handleCloseModal();
    } catch (err) {
      alert(`Erreur Backend:\n${JSON.stringify(err, null, 2)}`);
    }
  };

  const handleDelete = async (boat) => {
    if (!window.confirm(`Delete ${boat.name}?`)) return;
    try {
      await dispatch(deleteBoat(boat.id)).unwrap();
    } catch (err) {
      alert(`Erreur Backend:\n${JSON.stringify(err, null, 2)}`);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center h-100">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">{error}</div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Fleet Management</h2>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <i className="bi bi-plus-lg me-1"></i> Add Boat
        </button>
      </div>

      {boats.length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-ship fs-1 d-block mb-2"></i>
          <p>No boats registered yet.</p>
        </div>
      ) : (
        <div className="row g-3">
          {boats.map((boat) => (
            <div className="col-md-6 col-lg-4" key={boat.id}>
              <BoatCard
                boat={boat}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
              />
            </div>
          ))}
        </div>
      )}

      <BoatFormModal
        isOpen={showModal}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        initialData={editingBoat}
        owners={owners}
        shippingCompanies={shippingCompanies}
      />
    </div>
  );
};

export default FleetPage;