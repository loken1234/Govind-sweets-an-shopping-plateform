import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          {/* Brand */}
          <div className={styles.brand}>
            <div className={styles.logo}>
              <span>🍬</span>
              <span className={styles.logoText}>Govind Sweets</span>
            </div>
            <p className={styles.tagline}>Pure Sweets, Pure Love</p>
            <p className={styles.desc}>Handcrafted Indian sweets made with the finest ingredients and traditional recipes passed down through generations.</p>
          </div>

          {/* Quick Links */}
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Quick Links</h4>
            <ul className={styles.linkList}>
              <li><Link to="/products" className={styles.link}>All Products</Link></li>
              <li><Link to="/cart" className={styles.link}>My Cart</Link></li>
              <li><Link to="/login" className={styles.link}>Login</Link></li>
              <li><Link to="/register" className={styles.link}>Register</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Contact Us</h4>
            <ul className={styles.contactList}>
              <li><span>📞</span> +91 98765 43210</li>
              <li><span>📧</span> info@govindsweets.com</li>
              <li><span>📍</span> Main Market, Jabalpur, MP 482001</li>
              <li><span>🕐</span> Mon–Sat: 9:00 AM – 9:00 PM</li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} Govind Sweets. All rights reserved. Made with ❤️ in India.</p>
          <div className={styles.social}>
            <a href="#" className={styles.socialLink} aria-label="Facebook">📘</a>
            <a href="#" className={styles.socialLink} aria-label="Instagram">📸</a>
            <a href="#" className={styles.socialLink} aria-label="WhatsApp">💬</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
