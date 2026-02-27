import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { productService } from '../services/productService';
import { clientService } from '../services/clientService';
import { handleApiError } from '../utils/errorHandler';
import { validatePromoCode, validateStock } from '../utils/validations';
import { calculateOrderTotals, formatCurrency } from '../utils/calculations';
import { useAppContext } from '../state/AppContext';
import Loading from '../components/Loading';
import './OrdersPage.css';
import '../pages/ProductsPage.css';

const OrderNew = () => {
  const navigate = useNavigate();
  const { showNotification } = useAppContext();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedClient, setSelectedClient] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [clientsData, productsData] = await Promise.all([
        clientService.getAllClients(),
        productService.getAllProducts(),
      ]);
      setClients(clientsData);
      const activeProducts = productsData.filter((p) => !p.deleted && p.availableStock > 0);
      setProducts(activeProducts);
    } catch (err) {
      showNotification(handleApiError(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (selectedClientId) {
      const client = clients.find((c) => c.id === parseInt(selectedClientId));
      setSelectedClient(client);
    } else {
      setSelectedClient(null);
    }
  }, [selectedClientId, clients]);

  const handleAddProduct = () => {
    if (!selectedProductId) {
      setError('Sélectionnez un produit');
      return;
    }

    const product = products.find((p) => p.id === parseInt(selectedProductId));
    if (!product) return;

    // Vérifier si le produit est déjà dans la liste
    const existingItem = orderItems.find((item) => item.productId === product.id);
    if (existingItem) {
      setError('Ce produit est déjà dans la commande');
      return;
    }

    // Validation du stock
    if (!validateStock(quantity, product.availableStock)) {
      setError(`Stock insuffisant. Disponible: ${product.availableStock}`);
      return;
    }

    setOrderItems([
      ...orderItems,
      {
        productId: product.id,
        product,
        quantity,
        unitPrice: product.unitPrice,
      },
    ]);

    setSelectedProductId('');
    setQuantity(1);
    setError('');
  };

  const handleRemoveProduct = (productId) => {
    setOrderItems(orderItems.filter((item) => item.productId !== productId));
  };

  const handleQuantityChange = (productId, newQuantity) => {
    const item = orderItems.find((i) => i.productId === productId);
    if (!item) return;

    const qty = parseInt(newQuantity, 10);
    if (isNaN(qty) || qty <= 0) return;

    if (!validateStock(qty, item.product.availableStock)) {
      setError(`Stock insuffisant pour ${item.product.name}. Disponible: ${item.product.availableStock}`);
      return;
    }

    setOrderItems(
      orderItems.map((i) =>
        i.productId === productId ? { ...i, quantity: qty } : i
      )
    );
    setError('');
  };

  const calculateTotals = () => {
    if (orderItems.length === 0 || !selectedClient) {
      return {
        subtotal: 0,
        loyaltyDiscount: 0,
        promoDiscount: 0,
        amountHTAfterDiscounts: 0,
        tva: 0,
        totalTTC: 0,
      };
    }

    const promoPercentage = promoCode && validatePromoCode(promoCode) ? 15 : 0;

    return calculateOrderTotals({
      items: orderItems,
      loyaltyTier: selectedClient?.loyaltyTier || 'BRONZE',
      promoPercentage,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedClientId) {
      setError('Sélectionnez un client');
      return;
    }

    if (orderItems.length === 0) {
      setError('Ajoutez au moins un produit');
      return;
    }

    if (promoCode && !validatePromoCode(promoCode)) {
      setError('Code promo invalide (format: PROMO-XXXX)');
      return;
    }

    setSubmitting(true);

    try {
      const orderData = {
        clientId: parseInt(selectedClientId),
        items: orderItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        promoCode: promoCode || null,
      };

      const createdOrder = await orderService.createOrder(orderData);
      showNotification('Commande créée avec succès', 'success');
      navigate(`/orders/${createdOrder.id}`);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading />;

  const totals = calculateTotals();

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Nouvelle Commande</h1>
      </div>

      <div className="form-container" style={{ maxWidth: '800px' }}>
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Sélection du client */}
          <div className="form-group">
            <label htmlFor="client">Client *</label>
            <select
              id="client"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              required
            >
              <option value="">-- Sélectionnez un client --</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.username} ({client.email}) - {client.loyaltyTier || 'BRONZE'}
                </option>
              ))}
            </select>
          </div>

          {/* Ajout de produits */}
          <div className="form-group">
            <label>Ajouter des produits</label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'end' }}>
              <div style={{ flex: 1 }}>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                >
                  <option value="">-- Sélectionnez un produit --</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} - {formatCurrency(product.unitPrice)} (Stock: {product.availableStock})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value, 10))}
                  className="quantity-input"
                  placeholder="Qté"
                />
              </div>
              <button
                type="button"
                onClick={handleAddProduct}
                className="btn-primary"
              >
                Ajouter
              </button>
            </div>
          </div>

          {/* Liste des produits ajoutés */}
          {orderItems.length > 0 && (
            <div className="product-selector">
              <h3>Produits commandés ({orderItems.length})</h3>
              {orderItems.map((item) => (
                <div key={item.productId} className="product-item">
                  <div className="product-item-info">
                    <strong>{item.product.name}</strong>
                    <p style={{ color: '#666', fontSize: '14px', margin: '5px 0 0 0' }}>
                      {formatCurrency(item.unitPrice)} x {item.quantity} = {formatCurrency(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                  <div className="product-item-actions">
                    <input
                      type="number"
                      min="1"
                      max={item.product.availableStock}
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.productId, e.target.value)}
                      className="quantity-input"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(item.productId)}
                      className="btn-remove"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Code promo */}
          <div className="form-group">
            <label htmlFor="promoCode">Code promo (optionnel)</label>
            <input
              id="promoCode"
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              placeholder="PROMO-XXXX"
              maxLength="10"
            />
            <small>Format: PROMO-XXXX (ex: PROMO-A1B2)</small>
          </div>

          {/* Récapitulatif */}
          {orderItems.length > 0 && selectedClient && (
            <div className="order-summary">
              <h3>Récapitulatif</h3>
              <div className="summary-row">
                <span>Sous-total HT:</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.loyaltyDiscount > 0 && (
                <div className="summary-row discount">
                  <span>Remise fidélité ({selectedClient.loyaltyTier}):</span>
                  <span>-{formatCurrency(totals.loyaltyDiscount)}</span>
                </div>
              )}
              {totals.promoDiscount > 0 && (
                <div className="summary-row discount">
                  <span>Remise promo ({promoCode}):</span>
                  <span>-{formatCurrency(totals.promoDiscount)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>HT après remises:</span>
                <span>{formatCurrency(totals.amountHTAfterDiscounts)}</span>
              </div>
              <div className="summary-row">
                <span>TVA (20%):</span>
                <span>{formatCurrency(totals.tva)}</span>
              </div>
              <div className="summary-row total">
                <strong>Total TTC:</strong>
                <strong>{formatCurrency(totals.totalTTC)}</strong>
              </div>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate('/orders')}
              disabled={submitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting || orderItems.length === 0}
            >
              {submitting ? 'Création...' : 'Créer la commande'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderNew;
