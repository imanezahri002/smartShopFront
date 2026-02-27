import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/productService';
import { clientService } from '../services/clientService';
import { orderService } from '../services/orderService';
import Loading from '../components/Loading';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    products: 0,
    clients: 0,
    orders: 0,
    pendingOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [products, clients, orders] = await Promise.all([
        productService.getAllProducts(),
        clientService.getAllClients(),
        orderService.getAllOrders(),
      ]);

      const activeProducts = products.filter(p => !p.deleted);
      const pendingOrders = orders.filter(o => o.status === 'PENDING');

      setStats({
        products: activeProducts.length,
        clients: clients.length,
        orders: orders.length,
        pendingOrders: pendingOrders.length,
      });
    } catch (error) {
      console.error('Erreur chargement stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="dashboard">
      <h1>Tableau de bord</h1>
      <p className="dashboard-subtitle">Vue d'ensemble de votre activité</p>

      <div className="stats-grid">
        <Link to="/products" className="stat-card card-products">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <h3>Produits actifs</h3>
            <p className="stat-number">{stats.products}</p>
          </div>
        </Link>

        <Link to="/clients" className="stat-card card-clients">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>Clients</h3>
            <p className="stat-number">{stats.clients}</p>
          </div>
        </Link>

        <Link to="/orders" className="stat-card card-orders">
          <div className="stat-icon">📋</div>
          <div className="stat-info">
            <h3>Commandes</h3>
            <p className="stat-number">{stats.orders}</p>
          </div>
        </Link>

        <Link to="/orders" className="stat-card card-pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <h3>En attente</h3>
            <p className="stat-number">{stats.pendingOrders}</p>
          </div>
        </Link>
      </div>

      <div className="quick-actions">
        <h2>Actions rapides</h2>
        <div className="actions-grid">
          <Link to="/products/new" className="action-button">
            <span className="action-icon">➕</span>
            <span>Nouveau produit</span>
          </Link>
          <Link to="/clients/new" className="action-button">
            <span className="action-icon">👤</span>
            <span>Nouveau client</span>
          </Link>
          <Link to="/orders/new" className="action-button">
            <span className="action-icon">🛒</span>
            <span>Nouvelle commande</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
