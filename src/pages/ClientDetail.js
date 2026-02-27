import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { clientService } from '../services/clientService';
import { orderService } from '../services/orderService';
import Loading from '../components/Loading';
import Table from '../components/Table';
import { formatCurrency } from '../utils/calculations';
import { handleApiError } from '../utils/errorHandler';
import { useAppContext } from '../state/AppContext';
import './ClientsPage.css';

const ClientDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showNotification } = useAppContext();
  const [client, setClient] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchClientData = useCallback(async () => {
    try {
      setLoading(true);
      const [clientData, ordersData] = await Promise.all([
        clientService.getClientById(id),
        orderService.getOrdersByClientId(id),
      ]);
      setClient(clientData);
      setOrders(ordersData || []);
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showNotification]);

  useEffect(() => {
    fetchClientData();
  }, [fetchClientData]);

  const getOrderStatistics = () => {
    const confirmedOrders = orders.filter((o) => o.status === 'CONFIRMED');
    const firstOrder = orders.length > 0 ? orders[orders.length - 1] : null;
    const lastOrder = orders.length > 0 ? orders[0] : null;

    return {
      confirmedCount: confirmedOrders.length,
      totalSpent: confirmedOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
      firstOrderDate: firstOrder?.orderDate,
      lastOrderDate: lastOrder?.orderDate,
    };
  };

  if (loading) return <Loading />;
  if (!client) return <div>Client non trouvé</div>;

  const stats = getOrderStatistics();

  const orderColumns = [
    { key: 'id', label: 'ID', width: '80px' },
    {
      key: 'orderDate',
      label: 'Date',
      width: '120px',
      render: (value) => new Date(value).toLocaleDateString('fr-FR'),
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
      key: 'totalAmount',
      label: 'Total TTC',
      width: '120px',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'remainingAmount',
      label: 'Reste',
      width: '120px',
      render: (value) => formatCurrency(value),
    },
  ];

  return (
    <div className="client-detail">
      <div className="page-header">
        <h1>Détails du Client</h1>
        <button
          className="btn-primary"
          onClick={() => navigate(`/clients/${id}/edit`)}
        >
          Modifier
        </button>
      </div>

      <div className="client-info-card">
        <div className="client-info-header">
          <div>
            <h2>{client.username}</h2>
            <p className="client-email">{client.email}</p>
          </div>
          <span
            className={`loyalty-badge loyalty-${
              client.loyaltyTier?.toLowerCase() || 'bronze'
            }`}
          >
            {client.loyaltyTier || 'BRONZE'}
          </span>
        </div>

        <div className="client-stats">
          <div className="stat-card">
            <div className="stat-label">Commandes confirmées</div>
            <div className="stat-value">{stats.confirmedCount}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Total dépensé</div>
            <div className="stat-value">{formatCurrency(stats.totalSpent)}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Première commande</div>
            <div className="stat-value">
              {stats.firstOrderDate
                ? new Date(stats.firstOrderDate).toLocaleDateString('fr-FR')
                : '-'}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Dernière commande</div>
            <div className="stat-value">
              {stats.lastOrderDate
                ? new Date(stats.lastOrderDate).toLocaleDateString('fr-FR')
                : '-'}
            </div>
          </div>
        </div>
      </div>

      <div className="client-info-card">
        <h3 className="section-title">Historique des commandes ({orders.length})</h3>
        <Table
          columns={orderColumns}
          data={orders}
          onRowClick={(order) => navigate(`/orders/${order.id}`)}
          emptyMessage="Aucune commande pour ce client"
        />
      </div>
    </div>
  );
};

export default ClientDetail;
