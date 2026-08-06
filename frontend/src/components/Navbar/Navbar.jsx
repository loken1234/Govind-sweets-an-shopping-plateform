import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { clearCart } from '../../redux/slices/cartSlice';
import { cartService } from '../../services/cartService';
import { setCart } from '../../redux/slices/cartSlice';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, token } = useSelector((s) => s.auth);
  const { items } = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  useEffect(() => {
    if (token) {
      cartService.getCart()
        .then(res => dispatch(setCart(res.data.data)))
        .catch(() => {});
    }
  }, [token]);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCart());
    navigate('/login');
  };

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        {/* Logo */}
        <Link to="/products" className={styles.logo}>
          <span className={styles.logoIcon}>🍬</span>
          <div>
            <span className={styles.logoText}>Govind Sweets</span>
            <span className={styles.logoTagline}>Pure. Fresh. Handmade.</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className={styles.nav}>
          <Link to="/products" className={`${styles.navLink} ${location.pathname === '/products' ? styles.active : ''}`}>
            Products
          </Link>
          {token && (
            <Link to="/addresses" className={`${styles.navLink} ${location.pathname === '/addresses' ? styles.active : ''}`}>
              My Addresses
            </Link>
          )}
        </div>

        {/* Right Actions */}
        <div className={styles.actions}>
          {token && (
            <Link to="/cart" className={styles.cartBtn}>
              <span>🛒</span>
              {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
            </Link>
          )}

          {token ? (
            <div className={styles.userMenu}>
              <button className={styles.userBtn}>
                <span className={styles.userAvatar}>{user?.name?.charAt(0).toUpperCase()}</span>
                <span className={styles.userName}>{user?.name?.split(' ')[0]}</span>
                <span className={styles.chevron}>▾</span>
              </button>
              <div className={styles.dropdown}>
                <div className={styles.dropdownHeader}>
                  <strong>{user?.name}</strong>
                  <span>{user?.email}</span>
                </div>
                <div className={styles.dropdownDivider} />
                <Link to="/addresses" className={styles.dropdownItem}>📍 My Addresses</Link>
                <button onClick={handleLogout} className={`${styles.dropdownItem} ${styles.logoutBtn}`}>
                  🚪 Logout
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.authBtns}>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}

          {/* Hamburger */}
          <button className={styles.hamburger} onClick={() => setMenuOpen(!menuOpen)}>
            <span className={`${styles.ham} ${menuOpen ? styles.hamOpen : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <Link to="/products" className={styles.mobileLink}>🏪 Products</Link>
          {token && <Link to="/cart" className={styles.mobileLink}>🛒 Cart {cartCount > 0 && `(${cartCount})`}</Link>}
          {token && <Link to="/addresses" className={styles.mobileLink}>📍 My Addresses</Link>}
          <div className={styles.mobileDivider} />
          {token ? (
            <button onClick={handleLogout} className={styles.mobileLogout}>🚪 Logout</button>
          ) : (
            <>
              <Link to="/login" className={styles.mobileLink}>🔐 Login</Link>
              <Link to="/register" className={styles.mobileLink}>📝 Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
