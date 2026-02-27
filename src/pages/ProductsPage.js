import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { productService } from '../services/productService';
import Table from '../components/Table';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import Loading from '../components/Loading';
import { formatCurrency } from '../utils/calculations';
import { handleApiError } from '../utils/errorHandler';
import { useAppContext } from '../state/AppContext';
import './ProductsPage.css';

const ProductsPage = () => {
  const navigate = useNavigate();
  const { showNotification } = useAppContext();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await productService.getAllProducts();
      // Filtrer les produits non supprimés (soft delete)
      const activeProducts = data.filter((p) => !p.deleted);
      setProducts(activeProducts);
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      return;
    }

    try {
      await productService.deleteProduct(id);
      showNotification('Produit supprimé avec succès', 'success');
      fetchProducts();
    } catch (error) {
      showNotification(handleApiError(error), 'error');
    }
  };

  // Filtrage par recherche
  const filteredProducts = products.filter(
    (product) =>
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const columns = [
    { key: 'id', label: 'ID', width: '80px' },
    { key: 'name', label: 'Nom' },
    { key: 'category', label: 'Catégorie', width: '150px' },
    {
      key: 'unitPrice',
      label: 'Prix HT',
      width: '120px',
      render: (value) => formatCurrency(value),
    },
    {
      key: 'availableStock',
      label: 'Stock',
      width: '100px',
      render: (value) => (
        <span className={value > 0 ? 'stock-ok' : 'stock-low'}>
          {value}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '150px',
      render: (_, product) => (
        <div className="action-buttons">
          <button
            className="btn-edit"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/products/${product.id}/edit`);
            }}
          >
            ✏️
          </button>
          <button
            className="btn-delete"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(product.id);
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
        <h1>Produits</h1>
        <button className="btn-primary" onClick={() => navigate('/products/new')}>
          + Nouveau Produit
        </button>
      </div>

      <div className="page-filters">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Rechercher un produit..."
        />
        <div className="results-count">
          {filteredProducts.length} produit(s) trouvé(s)
        </div>
      </div>

      <Table
        columns={columns}
        data={paginatedProducts}
        onRowClick={(product) => navigate(`/products/${product.id}`)}
        emptyMessage="Aucun produit trouvé"
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};

export default ProductsPage;
