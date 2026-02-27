import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { clientService } from '../services/clientService';
import Loading from '../components/Loading';
import { handleApiError } from '../utils/errorHandler';
import { validateEmail } from '../utils/validations';
import { useAppContext } from '../state/AppContext';
import '../pages/ProductsPage.css';

const ClientEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showNotification } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
  });

  const fetchClient = useCallback(async () => {
    try {
      setLoading(true);
      const client = await clientService.getClientById(id);
      setFormData({
        email: client.email || '',
      });
    } catch (err) {
      setError(handleApiError(err));
      showNotification(handleApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showNotification]);

  useEffect(() => {
    fetchClient();
  }, [fetchClient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(formData.email)) {
      setError('Email invalide');
      return;
    }

    setSubmitting(true);

    try {
      await clientService.updateClient(id, formData);
      showNotification('Client modifié avec succès', 'success');
      navigate(`/clients/${id}`);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Modifier le Client</h1>
      </div>

      <div className="form-container">
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate(`/clients/${id}`)}
              disabled={submitting}
            >
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Modification...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClientEdit;
