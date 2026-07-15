import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import styles from './Navbar.module.scss';

const Navbar: React.FC = () => {
  const { cartCount, setCartOpen } = useCart();

  const categories = [
    { name: 'electronics', label: 'Electronics' },
    { name: 'jewelery', label: 'Jewelry' },
    { name: "men's clothing", label: "Men's Fashion" },
    { name: "women's clothing", label: "Women's Fashion" },
  ];

  return (
    <header className={styles.navbar}>
      <div className={styles.navContainer}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          RUBAB<span>Store</span>
        </Link>

        {/* Hover Dropdown Navbar Options */}
        <nav className={styles.navLinks}>
          <Link to="/" className={styles.navItem}>
            Home
          </Link>
          <div className={styles.navItem}>
            <span>Categories</span>
            <ChevronDown size={14} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
            
            <div className={styles.dropdown}>
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  to={`/?category=${encodeURIComponent(cat.name)}`}
                  className={styles.dropdownLink}
                >
                  {cat.label}
                </Link>
              ))}
            </div>
          </div>
          <Link to="/" className={styles.navItem}>
            New Arrivals
          </Link>
          <Link to="/" className={styles.navItem}>
            Journal
          </Link>
        </nav>

        {/* Cart Action */}
        <div className={styles.actions}>
          <button
            onClick={() => setCartOpen(true)}
            className={styles.cartBtn}
            aria-label="Open cart"
          >
            <ShoppingBag size={20} strokeWidth={2} />
            {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
