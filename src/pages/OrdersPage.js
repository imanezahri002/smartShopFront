import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import Loading from '../components/Loading';
import { formatCurrency } from '../utils/calculations';
import { handleApiError } from '../utils/errorHandler';
import { useAppContext } from '../state/AppContext';
import './OrdersPage.css';

const OrdersPage = () => {
  const navigate = useNavigate();
  const { showNotification } = useAppContext();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await orderService.getAllOrders();
      setOrders(data);
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) {
      return;
    }

    try {
      await orderService.cancelOrder(id);
      showNotification('Commande annulée avec succès', 'success');
      fetchOrders();
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    }
  };

  const handleConfirmOrder = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Êtes-vous sûr de vouloir confirmer cette commande ?')) {
      return;
    }

    try {
      await orderService.confirmOrder(id);
      showNotification('Commande confirmée avec succès', 'success');
      fetchOrders();
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    }
  };

  // Filtrage par statut
  const filteredOrders = orders.filter((order) =>
    statusFilter === 'ALL' ? true : order.status === statusFilter
  );

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedOrders = filteredOrders.slice(startIndex, startIndex + itemsPerPage);

  const columns = [
    { key: 'id', label: 'ID', width: '80px' },
    {
      key: 'client',
      label: 'Client',
      width: '200px',
      render: (client) => client?.username || '-',
    },
    {
      key: 'orderDate',
      label: 'Date',
      width: '120px',
      render: (value) => new Date(value).toLocaleDateString('fr-FR'),
    },
    {
      key: 'totalAmount',
      label: 'Total TTC',
      width: '120px',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'status',
      label: 'Statut',
      width: '120px',
      render: (value) => (
        <span className={`status-badge status-${value?.toLowerCase()}`}>
          {value}
        </span>
      ),
    },
    {
      key: 'remainingAmount',
      label: 'Reste',
      width: '120px',
      render: (value) => (
        <span className={value > 0 ? 'amount-remaining' : 'amount-paid'}>
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '150px',
      render: (_, order) => (
        <div className="action-buttons">
          {order.status === 'PENDING' && (
            <>
              {order.remainingAmount === 0 && (
                <button
                  className="btn-confirm"
                  onClick={(e) => handleConfirmOrder(order.id, e)}
                  title="Confirmer"
                >
                  ✓
                </button>
              )}
              <button
                className="btn-cancel"
                onClick={(e) => handleCancelOrder(order.id, e)}
                title="Annuler"
              >
                ✕
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  if (loading) return <Loading />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Commandes</h1>
        <button className="btn-primary" onClick={() => navigate('/orders/new')}>
          + Nouvelle Commande
        </button>
      </div>

      <div className="page-filters">
        <div className="filter-group">
          <label htmlFor="statusFilter">Statut:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="filter-select"
          >
            <option value="ALL">Tous</option>
            <option value="PENDING">En attente</option>
            <option value="CONFIRMED">Confirmé</option>
            <option value="CANCELLED">Annulé</option>
          </select>
        </div>
        <div className="results-count">
          {filteredOrders.length} commande(s) trouvée(s)
        </div>
      </div>

      <Table
        columns={columns}
        data={paginatedOrders}
        onRowClick={(order) => navigate(`/orders/${order.id}`)}
        emptyMessage="Aucune commande trouvée"
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default OrdersPage;
