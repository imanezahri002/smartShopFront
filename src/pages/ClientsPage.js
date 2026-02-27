import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { clientService } from '../services/clientService';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import Loading from '../components/Loading';
import { formatCurrency } from '../utils/calculations';
import { handleApiError } from '../utils/errorHandler';
import { useAppContext } from '../state/AppContext';
import './ClientsPage.css';

const ClientsPage = () => {
  const navigate = useNavigate();
  const { showNotification } = useAppContext();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchClients = useCallback(async () => {
    try {
      setLoading(true);
      const data = await clientService.getAllClients();
      setClients(data);
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      return;
    }

    try {
      await clientService.deleteClient(id);
      showNotification('Client supprimé avec succès', 'success');
      fetchClients();
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    }
  };

  // Filtrage
  const filteredClients = clients.filter(
    (client) =>
      client.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedClients = filteredClients.slice(startIndex, startIndex + itemsPerPage);

  const columns = [
    { key: 'id', label: 'ID', width: '80px' },
    { key: 'username', label: 'Nom' },
    { key: 'email', label: 'Email' },
    {
      key: 'loyaltyTier',
      label: 'Fidélité',
      width: '120px',
      render: (value) => (
        <span className={`loyalty-badge loyalty-${value?.toLowerCase() || 'bronze'}`}>
          {value || 'BRONZE'}
        </span>
      ),
    },
    {
      key: 'totalOrders',
      label: 'Commandes',
      width: '100px',
      render: (value) => value || 0,
    },
    {
      key: 'totalSpent',
      label: 'Total dépensé',
      width: '150px',
      render: (value) => formatCurrency(value || 0),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '150px',
      render: (_, client) => (
        <div className="action-buttons">
          <button
            className="btn-edit"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/clients/${client.id}/edit`);
            }}
          >
            ✏️
          </button>
          <button
            className="btn-delete"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(client.id);
            }}
          >
            🗑️
          </button>
        </div>
      ),
    },
  ];

  if (loading) return <Loading />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Clients</h1>
        <button className="btn-primary" onClick={() => navigate('/clients/new')}>
          + Nouveau Client
        </button>
      </div>

      <div className="page-filters">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Rechercher un client..."
        />
        <div className="results-count">
          {filteredClients.length} client(s) trouvé(s)
        </div>
      </div>

      <Table
        columns={columns}
        data={paginatedClients}
        onRowClick={(client) => navigate(`/clients/${client.id}`)}
        emptyMessage="Aucun client trouvé"
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default ClientsPage;
