import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { orderService } from '../services/orderService';
import { paymentService } from '../services/paymentService';
import Loading from '../components/Loading';
import { formatCurrency } from '../utils/calculations';
import { validatePaymentAmount, validateCashPayment } from '../utils/validations';
import { handleApiError } from '../utils/errorHandler';
import { useAppContext } from '../state/AppContext';
import './OrdersPage.css';
import './ClientsPage.css';

const OrderDetail = () => {
  const { id } = useParams();
  const { showNotification } = useAppContext();
  const [order, setOrder] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentData, setPaymentData] = useState({
    amount: '',
    paymentType: 'CASH',
    checkNumber: '',
    bankName: '',
    referenceNumber: '',
    dueDate: '',
  });
  const [paymentError, setPaymentError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchOrderData = useCallback(async () => {
    try {
      setLoading(true);
      const orderData = await orderService.getOrderById(id);
      setOrder(orderData);
      // Try to fetch payments if endpoint exists
      try {
        const paymentsData = await paymentService.getPaymentsByOrderId(id);
        setPayments(paymentsData || []);
      } catch (err) {
        // Payment list endpoint might not exist, that's okay
        setPayments([]);
      }
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showNotification]);

  useEffect(() => {
    fetchOrderData();
  }, [fetchOrderData]);

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setPaymentError('');

    const amount = parseFloat(paymentData.amount);

    // Validations
    if (!validatePaymentAmount(amount, order.remainingAmount)) {
      setPaymentError(`Le montant doit être entre 0 et ${formatCurrency(order.remainingAmount)}`);
      return;
    }

    if (paymentData.paymentType === 'CASH' && !validateCashPayment(amount)) {
      setPaymentError('Le paiement en espèces est limité à 20 000 DH');
      return;
    }

    if (paymentData.paymentType === 'CHECK' && (!paymentData.checkNumber || !paymentData.bankName)) {
      setPaymentError('Numéro de chèque et banque requis');
      return;
    }

    if (paymentData.paymentType === 'TRANSFER' && (!paymentData.referenceNumber || !paymentData.bankName)) {
      setPaymentError('Référence et banque requises');
      return;
    }

    setSubmitting(true);

    try {
      const paymentPayload = {
        orderId: parseInt(id),
        amount,
        paymentType: paymentData.paymentType,
      };

      // Add specific fields based on payment type
      if (paymentData.paymentType === 'CHECK') {
        paymentPayload.checkNumber = paymentData.checkNumber;
        paymentPayload.bankName = paymentData.bankName;
        if (paymentData.dueDate) {
          paymentPayload.dueDate = paymentData.dueDate;
        }
      } else if (paymentData.paymentType === 'TRANSFER') {
        paymentPayload.referenceNumber = paymentData.referenceNumber;
        paymentPayload.bankName = paymentData.bankName;
      }

      await paymentService.createPayment(paymentPayload);
      showNotification('Paiement enregistré avec succès', 'success');
      
      // Reset form and refresh data
      setShowPaymentForm(false);
      setPaymentData({
        amount: '',
        paymentType: 'CASH',
        checkNumber: '',
        bankName: '',
        referenceNumber: '',
        dueDate: '',
      });
      fetchOrderData();
    } catch (err) {
      setPaymentError(handleApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (!window.confirm('Confirmer cette commande ?')) return;

    try {
      await orderService.confirmOrder(id);
      showNotification('Commande confirmée avec succès', 'success');
      fetchOrderData();
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Annuler cette commande ?')) return;

    try {
      await orderService.cancelOrder(id);
      showNotification('Commande annulée avec succès', 'success');
      fetchOrderData();
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    }
  };

  if (loading) return <Loading />;
  if (!order) return <div>Commande non trouvée</div>;

  return (
    <div className="client-detail">
      <div className="page-header">
        <h1>Commande #{order.id}</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          {order.status === 'PENDING' && order.remainingAmount === 0 && (
            <button className="btn-primary" onClick={handleConfirmOrder}>
              Confirmer la commande
            </button>
          )}
          {order.status === 'PENDING' && (
            <button className="btn-secondary" onClick={handleCancelOrder}>
              Annuler
            </button>
          )}
        </div>
      </div>

      {/* Informations générales */}
      <div className="client-info-card">
        <div className="client-info-header">
          <div>
            <h2>Client: {order.client?.username}</h2>
            <p className="client-email">{order.client?.email}</p>
            <p style={{ marginTop: '5px', color: '#666' }}>
              Date: {new Date(order.orderDate).toLocaleDateString('fr-FR')}
            </p>
          </div>
          <span className={`status-badge status-${order.status?.toLowerCase()}`}>
            {order.status}
          </span>
        </div>

        {/* Produits */}
        <div style={{ marginTop: '20px' }}>
          <h3 className="section-title">Produits commandés</h3>
          {order.items && order.items.map((item, index) => (
            <div key={index} className="product-item">
              <div className="product-item-info">
                <strong>{item.product?.name || `Produit #${item.productId}`}</strong>
                <p style={{ color: '#666', fontSize: '14px', margin: '5px 0 0 0' }}>
                  {formatCurrency(item.unitPrice)} x {item.quantity}
                </p>
              </div>
              <div style={{ fontWeight: '700', fontSize: '16px' }}>
                {formatCurrency(item.unitPrice * item.quantity)}
              </div>
            </div>
          ))}
        </div>

        {/* Récapitulatif financier */}
        <div className="order-summary">
          <h3>Récapitulatif financier</h3>
          <div className="summary-row">
            <span>Sous-total HT:</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.badgeDiscount > 0 && (
            <div className="summary-row discount">
              <span>Remise fid\u00e9lit\u00e9:</span>
              <span>-{formatCurrency(order.badgeDiscount)}</span>
            </div>
          )}
          {order.promoDiscount > 0 && (
            <div className="summary-row discount">
              <span>Remise promo ({order.promoCode?.code}):</span>
              <span>-{formatCurrency(order.promoDiscount)}</span>
            </div>
          )}
          <div className="summary-row">
            <span>HT apr\u00e8s remises:</span>
            <span>{formatCurrency(order.amountAfterDiscounts || (order.subtotal - (order.badgeDiscount || 0) - (order.promoDiscount || 0)))}</span>
          </div>
          <div className="summary-row">
            <span>TVA (20%):</span>
            <span>{formatCurrency(order.taxAmount)}</span>
          </div>
          <div className="summary-row total">
            <strong>Total TTC:</strong>
            <strong>{formatCurrency(order.totalAmount)}</strong>
          </div>
          {order.remainingAmount > 0 && (
            <div className="summary-row" style={{ color: '#dc3545', borderTop: '2px dashed #ddd', paddingTop: '10px', marginTop: '10px' }}>
              <strong>Reste à payer:</strong>
              <strong>{formatCurrency(order.remainingAmount)}</strong>
            </div>
          )}
          {order.remainingAmount === 0 && order.status === 'PENDING' && (
            <div style={{ marginTop: '15px', padding: '12px', background: '#d4edda', color: '#155724', borderRadius: '6px' }}>
              ✓ Commande entièrement payée - Prête à être confirmée
            </div>
          )}
        </div>
      </div>

      {/* Paiements */}
      <div className="client-info-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 className="section-title" style={{ marginBottom: 0 }}>
            Paiements ({payments.length})
          </h3>
          {order.status === 'PENDING' && order.remainingAmount > 0 && (
            <button
              className="btn-primary"
              onClick={() => {
                setShowPaymentForm(!showPaymentForm);
                setPaymentData({ ...paymentData, amount: order.remainingAmount.toFixed(2) });
              }}
            >
              {showPaymentForm ? 'Annuler' : '+ Ajouter un paiement'}
            </button>
          )}
        </div>

        {/* Formulaire de paiement */}
        {showPaymentForm && (
          <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
            {paymentError && <div className="error-message">{paymentError}</div>}
            <form onSubmit={handlePaymentSubmit}>
              <div className="form-group">
                <label>Montant (DH) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={paymentData.amount}
                  onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                  required
                />
                <small>Maximum: {formatCurrency(order.remainingAmount)}</small>
              </div>

              <div className="form-group">
                <label>Mode de paiement *</label>
                <select
                  value={paymentData.paymentType}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentType: e.target.value })}
                >
                  <option value="CASH">Espèces (max 20 000 DH)</option>
                  <option value="CARD">Carte bancaire</option>
                  <option value="CHECK">Chèque</option>
                  <option value="TRANSFER">Virement</option>
                </select>
              </div>

              {paymentData.paymentType === 'CHECK' && (
                <>
                  <div className="form-group">
                    <label>Numéro de chèque *</label>
                    <input
                      type="text"
                      value={paymentData.checkNumber}
                      onChange={(e) => setPaymentData({ ...paymentData, checkNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Banque *</label>
                    <input
                      type="text"
                      value={paymentData.bankName}
                      onChange={(e) => setPaymentData({ ...paymentData, bankName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Date d'échéance</label>
                    <input
                      type="date"
                      value={paymentData.dueDate}
                      onChange={(e) => setPaymentData({ ...paymentData, dueDate: e.target.value })}
                    />
                  </div>
                </>
              )}

              {paymentData.paymentType === 'TRANSFER' && (
                <>
                  <div className="form-group">
                    <label>Référence *</label>
                    <input
                      type="text"
                      value={paymentData.referenceNumber}
                      onChange={(e) => setPaymentData({ ...paymentData, referenceNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Banque *</label>
                    <input
                      type="text"
                      value={paymentData.bankName}
                      onChange={(e) => setPaymentData({ ...paymentData, bankName: e.target.value })}
                      required
                    />
                  </div>
                </>
              )}

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Enregistrement...' : 'Enregistrer le paiement'}
              </button>
            </form>
          </div>
        )}

        {/* Liste des paiements */}
        {payments.length > 0 ? (
          <div>
            {payments.map((payment, index) => (
              <div key={index} className="product-item">
                <div className="product-item-info">
                  <strong>{payment.paymentType}</strong>
                  <p style={{ color: '#666', fontSize: '14px', margin: '5px 0' }}>
                    {new Date(payment.paymentDate).toLocaleString('fr-FR')}
                  </p>
                  {payment.checkNumber && <small>Chèque: {payment.checkNumber}</small>}
                  {payment.referenceNumber && <small>Réf: {payment.referenceNumber}</small>}
                  {payment.bankName && <small> - {payment.bankName}</small>}
                </div>
                <div style={{ fontWeight: '700', fontSize: '18px', color: '#28a745' }}>
                  {formatCurrency(payment.amount)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
            Aucun paiement enregistré
          </p>
        )}
      </div>
    </div>
  );
};

export default OrderDetail;
