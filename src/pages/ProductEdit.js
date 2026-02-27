import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '../services/productService';
import Loading from '../components/Loading';
import { handleApiError } from '../utils/errorHandler';
import { useAppContext } from '../state/AppContext';
import './ProductsPage.css';

const ProductEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showNotification } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    unitPrice: '',
    availableStock: '',
    category: '',
  });

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const product = await productService.getProductById(id);
      setFormData({
        name: product.name || '',
        description: product.description || '',
        unitPrice: product.unitPrice || '',
        availableStock: product.availableStock || '',
        category: product.category || 'ELECTRONICS',
      });
    } catch (err) {
      setError(handleApiError(err));
      showNotification(handleApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showNotification]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    setSubmitting(true);

    try {
      const productData = {
        ...formData,
        unitPrice: parseFloat(formData.unitPrice),
        availableStock: parseInt(formData.availableStock, 10),
      };

      await productService.updateProduct(id, productData);
      showNotification('Produit modifié avec succès', 'success');
      navigate('/products');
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
        <h1>Modifier le Produit</h1>
      </div>

      <div className="form-container">
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Nom du produit *</label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Catégorie *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="ELECTRONICS">Électronique</option>
              <option value="CLOTHING">Vêtements</option>
              <option value="FOOD">Alimentation</option>
              <option value="BOOKS">Livres</option>
              <option value="HOME">Maison</option>
              <option value="OTHER">Autre</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="unitPrice">Prix HT (DH) *</label>
            <input
              id="unitPrice"
              name="unitPrice"
              type="number"
              step="0.01"
              value={formData.unitPrice}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="availableStock">Stock disponible *</label>
            <input
              id="availableStock"
              name="availableStock"
              type="number"
              value={formData.availableStock}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate('/products')}
              disabled={submitting}
            >
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Modification...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductEdit;
