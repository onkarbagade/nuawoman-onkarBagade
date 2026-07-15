import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { EnhancedProduct, mockAddToCartAsync } from '../utils/productUtils';
import styles from './ProductCard.module.scss';

interface ProductCardProps {
  product: EnhancedProduct;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onError, onSuccess }) => {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);

  // Find first variant that has stock
  const availableVariant = product.variants.find((v) => v.stock > 0);
  const isSoldOut = !availableVariant;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isSoldOut || !availableVariant) return;

    setIsAdding(true);
    try {
      // Simulate API call with random failure
      await mockAddToCartAsync(product.id, {
        colorName: availableVariant.colorName,
        size: availableVariant.size,
      });

      // If successful, add to local Cart Context
      addToCart({
        id: product.id,
        title: product.title,
        image: product.image,
        brand: product.brand,
        colorName: availableVariant.colorName,
        colorHex: availableVariant.color,
        size: availableVariant.size,
        price: product.price,
        maxStock: availableVariant.stock,
      });

      onSuccess(`Added ${product.title} (${availableVariant.colorName} / ${availableVariant.size}) to cart!`);
    } catch (err: any) {
      onError(err.message || 'Failed to add item. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <div className={styles.card}>
      <Link to={`/product/${product.id}`} className={styles.link}>
        <div className={styles.imageWrapper}>
          {product.originalPrice && (
            <span className={styles.badge}>Sale</span>
          )}
          {isSoldOut && (
            <span className={styles.soldOutBadge}>Sold Out</span>
          )}
          <img
            src={product.image}
            alt={product.title}
            className={styles.image}
            loading="lazy"
          />
        </div>

        <div className={styles.info}>
          <span className={styles.brand}>{product.brand}</span>
          <h3 className={styles.title}>{product.title}</h3>
          <div className={styles.priceContainer}>
            <span className={styles.price}>{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className={styles.originalPrice}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className={styles.actions}>
        <button
          onClick={handleQuickAdd}
          disabled={isSoldOut || isAdding}
          className={styles.quickAdd}
        >
          {isAdding ? (
            <>
              <span className={styles.spinner} />
              <span>Adding...</span>
            </>
          ) : isSoldOut ? (
            <span>Sold Out</span>
          ) : (
            <>
              <ShoppingCart size={16} />
              <span>Quick Add</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
