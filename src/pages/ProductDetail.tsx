import React, { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Star, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { EnhancedProduct, enhanceProduct, mockAddToCartAsync } from '../utils/productUtils';
import styles from './ProductDetail.module.scss';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<EnhancedProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // UI state
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Fetch product detail
  useEffect(() => {
    const fetchProductDetail = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://fakestoreapi.com/products/${id}`);
        if (!response.ok) {
          throw new Error('Product not found.');
        }
        const data = await response.json();
        if (!data) {
          throw new Error('Product not found.');
        }
        const enhanced = enhanceProduct(data);
        setProduct(enhanced);
        setSelectedImage(enhanced.image);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch product details.');
      } finally {
        setLoading(false);
      }
    };

    fetchProductDetail();
  }, [id]);

  // Sync selected variant with URL Search Params
  const colorParam = searchParams.get('color');
  const sizeParam = searchParams.get('size');

  // Find currently active color & size
  const activeColor = product?.colors.find((c) => c.name === colorParam) || product?.colors[0];
  const activeSize = product?.sizes.find((s) => s === sizeParam) || product?.sizes[0];

  // Update search params in URL when selection changes
  const handleColorChange = (colorName: string) => {
    setSearchParams(
      (prev) => {
        prev.set('color', colorName);
        return prev;
      },
      { replace: true }
    );
  };

  const handleSizeChange = (size: string) => {
    setSearchParams(
      (prev) => {
        prev.set('size', size);
        return prev;
      },
      { replace: true }
    );
  };

  // Find stock for selected variant
  const currentVariant = product?.variants.find(
    (v) => v.colorName === activeColor?.name && v.size === activeSize
  );

  const stock = currentVariant ? currentVariant.stock : 0;
  const isSoldOut = stock === 0;

  // Reset quantity if it exceeds available stock for new variant
  useEffect(() => {
    if (stock > 0 && quantity > stock) {
      setQuantity(stock);
    } else if (stock === 0) {
      setQuantity(1);
    }
  }, [stock, quantity]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  };

  const handleAddToCart = async () => {
    if (!product || !activeColor || !activeSize || isSoldOut) return;

    setIsAdding(true);
    try {
      // Simulate API call with random failure
      await mockAddToCartAsync(product.id, {
        colorName: activeColor.name,
        size: activeSize,
      });

      // Add to local state context
      addToCart({
        id: product.id,
        title: product.title,
        image: product.image,
        brand: product.brand,
        colorName: activeColor.name,
        colorHex: activeColor.hex,
        size: activeSize,
        price: product.price,
        maxStock: stock,
      }, quantity);

      showToast('success', `Added ${quantity} item(s) to your cart!`);
    } catch (err: any) {
      showToast('error', err.message || 'Failed to add item to cart. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} />
        <p>Fetching product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className={styles.errorContainer}>
        <h3>Product details unavailable</h3>
        <p>{error || 'Product could not be retrieved.'}</p>
        <Link to="/" className={styles.backLink}>
          Back to Catalog
        </Link>
      </div>
    );
  }

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <main className={styles.page}>
      <Link to="/" className={styles.backBtn}>
        <ArrowLeft size={16} />
        <span>Back to Catalog</span>
      </Link>

      <div className={styles.container}>
        {/* Media Gallery */}
        <section className={styles.mediaSection}>
          <div className={styles.primaryImageWrapper}>
            <img
              src={selectedImage}
              alt={product.title}
              className={styles.primaryImage}
            />
          </div>

          <div className={styles.thumbnails}>
            {product.images.map((imgUrl, index) => {
              return (
                <button
                  key={index}
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`${styles.thumbnailBtn} ${
                    selectedImage === imgUrl ? styles.active : ''
                  }`}
                  aria-label={`View thumbnail ${index + 1}`}
                >
                  <img src={imgUrl} alt="" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Product Details & Purchase Controls */}
        <section className={styles.infoSection}>
          <span className={styles.brand}>{product.brand}</span>
          <h1 className={styles.title}>{product.title}</h1>

          {/* Rating */}
          <div className={styles.rating}>
            <div className={styles.stars}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.round(product.rating.rate) ? 'currentColor' : 'none'}
                />
              ))}
            </div>
            <span>{product.rating.rate}</span>
            <span className={styles.count}>({product.rating.count} reviews)</span>
          </div>

          {/* Price */}
          <div className={styles.priceContainer}>
            <span className={styles.price}>{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <>
                <span className={styles.originalPrice}>
                  {formatPrice(product.originalPrice)}
                </span>
                <span className={styles.discountBadge}>
                  Save {Math.round((1 - product.price / product.originalPrice) * 100)}%
                </span>
              </>
            )}
          </div>

          {/* Color swatches */}
          <div className={styles.swatchGroup}>
            <div className={styles.label}>
              <span>Color</span>
              <span className={styles.selectedValue}>{activeColor?.name}</span>
            </div>
            <div className={styles.swatches}>
              {product.colors.map((color) => (
                <button
                  key={color.name}
                  onClick={() => handleColorChange(color.name)}
                  className={`${styles.colorSwatch} ${
                    activeColor?.name === color.name ? styles.active : ''
                  }`}
                  title={color.name}
                  aria-label={`Select color ${color.name}`}
                >
                  <span
                    className={styles.innerDot}
                    style={{ backgroundColor: color.hex }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Size Buttons */}
          <div className={styles.swatchGroup}>
            <div className={styles.label}>
              <span>Size</span>
              <span className={styles.selectedValue}>{activeSize}</span>
            </div>
            <div className={styles.swatches}>
              {product.sizes.map((size) => {
                // Find stock for this size and the active color
                const sizeVariant = product.variants.find(
                  (v) => v.colorName === activeColor?.name && v.size === size
                );
                const sizeStock = sizeVariant ? sizeVariant.stock : 0;
                const isSizeSoldOut = sizeStock === 0;
                const isSizeLowStock = sizeStock > 0 && sizeStock <= 3;

                return (
                  <button
                    key={size}
                    onClick={() => !isSizeSoldOut && handleSizeChange(size)}
                    disabled={isSizeSoldOut}
                    className={`${styles.sizeSwatch} ${
                      activeSize === size ? styles.active : ''
                    } ${isSizeSoldOut ? styles.soldOut : ''} ${
                      isSizeLowStock ? styles.lowStock : ''
                    }`}
                    aria-label={`Select size ${size}`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock Alert Status */}
          <div
            className={`${styles.stockAlert} ${
              isSoldOut
                ? styles.soldOut
                : stock <= 3
                ? styles.lowStock
                : styles.available
            }`}
          >
            {isSoldOut ? (
              <span>Sold out for this combination</span>
            ) : stock <= 3 ? (
              <span>Only {stock} items left in stock!</span>
            ) : (
              <span>In stock and ready to ship</span>
            )}
          </div>

          {/* Quantity selector */}
          <div className={styles.qtySection}>
            <span className={styles.qtyLabel}>Quantity</span>
            <div className={styles.qtyControl}>
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || isSoldOut}
                className={styles.qtyBtn}
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className={styles.qtyVal}>{isSoldOut ? 0 : quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                disabled={quantity >= stock || isSoldOut}
                className={styles.qtyBtn}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {/* Add to Cart button */}
          <button
            onClick={handleAddToCart}
            disabled={isSoldOut || isAdding}
            className={styles.addToCartBtn}
          >
            {isAdding ? (
              <>
                <span className={styles.spinner} />
                <span>Adding to Cart...</span>
              </>
            ) : isSoldOut ? (
              <span>Sold Out</span>
            ) : (
              <>
                <ShoppingBag size={18} />
                <span>Add to Cart</span>
              </>
            )}
          </button>

          {/* Description */}
          <div className={styles.description}>
            <h3>Product Details</h3>
            <p>{product.description}</p>
          </div>
        </section>
      </div>

      {toast && (
        <div className={`${styles.toast} ${styles[toast.type]}`}>
          <span>{toast.message}</span>
        </div>
      )}
    </main>
  );
};

export default ProductDetail;
