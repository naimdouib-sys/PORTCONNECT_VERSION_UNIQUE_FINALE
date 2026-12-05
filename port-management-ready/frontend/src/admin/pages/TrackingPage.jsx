import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import TrackingMap from '../../components/tracking/TrackingMap';
import { fetchBoats } from '../../features/fleet/fleetSlice';

const TrackingPage = () => {
  const dispatch = useDispatch();
  const { boats, loading, error } = useSelector((state) => state.fleet);

  useEffect(() => {
    dispatch(fetchBoats());
  }, [dispatch]);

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
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Vessel Tracking</h2>
      </div>
      <TrackingMap boats={boats} />
    </div>
  );
};

export default TrackingPage;
