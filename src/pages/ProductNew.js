import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';
import { handleApiError } from '../utils/errorHandler';
import { useAppContext } from '../state/AppContext';
import './ProductsPage.css';

const ProductNew = () => {
  const navigate = useNavigate();
  const { showNotification } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    unitPrice: '',
    availableStock: '',
    category: 'ELECTRONICS',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.name.trim()) {
      setError('Le nom est requis');
      return;
    }

    if (formData.unitPrice <= 0) {
      setError('Le prix doit être supérieur à 0');
      return;
    }

    if (formData.availableStock < 0) {
      setError('Le stock ne peut pas être négatif');
      return;
    }

    setLoading(true);

    try {
      const productData = {
        ...formData,
        unitPrice: parseFloat(formData.unitPrice),
        availableStock: parseInt(formData.availableStock, 10),
      };

      await productService.createProduct(productData);
      showNotification('Produit créé avec succès', 'success');
      navigate('/products');
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Nouveau Produit</h1>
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
            <small>Prix hors taxes</small>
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
              disabled={loading}
            >
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Création...' : 'Créer le produit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductNew;
