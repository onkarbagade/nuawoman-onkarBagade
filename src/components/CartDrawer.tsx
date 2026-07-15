import React, { useEffect, useRef } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import styles from './CartDrawer.module.scss';

const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
  } = useCart();

  const drawerRef = useRef<HTMLDivElement>(null);

  // Close drawer on click outside or Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
      }
    };

    if (isCartOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isCartOpen, setCartOpen]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
      setCartOpen(false);
    }
  };

  const formatPrice = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`${styles.overlay} ${isCartOpen ? styles.open : ''}`}
        onClick={handleBackdropClick}
        aria-hidden="true"
      >
        {/* Drawer */}
        <div
          ref={drawerRef}
          className={`${styles.drawer} ${isCartOpen ? styles.open : ''}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.header}>
            <h2>Shopping Cart</h2>
            <button
              onClick={() => setCartOpen(false)}
              className={styles.closeBtn}
              aria-label="Close cart"
            >
              <X size={20} />
            </button>
          </div>

          <div className={styles.itemList}>
            {cart.length === 0 ? (
              <div className={styles.emptyState}>
                <ShoppingBag size={48} strokeWidth={1} />
                <div>
                  <h3>Your cart is empty</h3>
                  <p>Add some beautiful items to begin styling.</p>
                </div>
                <button
                  onClick={() => setCartOpen(false)}
                  className={styles.shopBtn}
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={`${item.id}-${item.colorName}-${item.size}`}
                  className={styles.item}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className={styles.thumbnail}
                  />

                  <div className={styles.details}>
                    <div className={styles.top}>
                      <div>
                        <div className={styles.brand}>{item.brand}</div>
                        <h4 className={styles.name}>{item.title}</h4>
                      </div>
                      <button
                        onClick={() =>
                          removeFromCart(item.id, item.colorName, item.size)
                        }
                        className={styles.removeBtn}
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className={styles.variantInfo}>
                      <span
                        className={styles.colorDot}
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span>{item.colorName}</span>
                      <span>•</span>
                      <span>Size {item.size}</span>
                    </div>

                    <div className={styles.bottom}>
                      <div className={styles.qtyControl}>
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.colorName,
                              item.size,
                              item.quantity - 1
                            )
                          }
                          disabled={item.quantity <= 1}
                          className={styles.qtyBtn}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className={styles.qtyVal}>{item.quantity}</span>
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.colorName,
                              item.size,
                              item.quantity + 1
                            )
                          }
                          disabled={item.quantity >= item.maxStock}
                          className={styles.qtyBtn}
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <div className={styles.price}>
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className={styles.footer}>
              <div className={styles.row}>
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className={styles.row}>
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className={`${styles.row} ${styles.total}`}>
                <span>Grand Total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <button
                onClick={() => alert('Proceeding to simulated checkout...')}
                className={styles.checkoutBtn}
              >
                Checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;
