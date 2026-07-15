import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { EnhancedProduct, enhanceProduct } from '../utils/productUtils';
import styles from './ProductList.module.scss';

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<EnhancedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  // Get active category from URL search params, default to 'all'
  const activeCategory = searchParams.get('category') || 'all';

  // Toast state
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://fakestoreapi.com/products');
      if (!response.ok) {
        throw new Error('Failed to load products. Server responded with an error.');
      }
      const data = await response.json();
      const enhanced = data.map((item: any) => enhanceProduct(item));
      setProducts(enhanced);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while fetching products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  };

  // Filter products by category
  const categories = ['all', ...Array.from(new Set(products.map((p) => p.category)))];

  const handleCategoryChange = (cat: string) => {
    setSearchParams(
      (prev) => {
        if (cat === 'all') {
          prev.delete('category');
        } else {
          prev.set('category', cat);
        }
        return prev;
      },
      { replace: true }
    );
  };

  const filteredProducts = activeCategory === 'all'
    ? products
    : products.filter((p) => p.category === activeCategory);

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p>Loading curated collection...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <h3>Unable to load catalog</h3>
        <p>{error}</p>
        <button onClick={fetchProducts} className={styles.retryBtn}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.hero}>
        <h1>Curated Essentials</h1>
        <p>Explore our premium collection of handpicked daily essentials, designed with minimalist aesthetics and unmatched craftsmanship.</p>
      </div>

      <div className={styles.filters}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`${styles.filterBtn} ${activeCategory === cat ? styles.active : ''}`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div className={styles.grid}>
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onSuccess={(msg) => showToast('success', msg)}
            onError={(msg) => showToast('error', msg)}
          />
        ))}
      </div>

      {toast && (
        <div className={`${styles.toast} ${styles[toast.type]}`}>
          <span>{toast.message}</span>
        </div>
      )}
    </main>
  );
};

export default ProductList;
