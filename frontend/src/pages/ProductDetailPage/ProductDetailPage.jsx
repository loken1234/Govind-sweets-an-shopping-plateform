import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { productService } from '../../services/productService';
import { cartService } from '../../services/cartService';
import { setCart } from '../../redux/slices/cartSlice';
import { formatPrice, discountPercent, getErrorMsg } from '../../utils/formatters';
import styles from './ProductDetailPage.module.css';

export default function ProductDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector(s => s.auth);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    setLoading(true);
    productService.getProductById(id)
      .then(res => { setProduct(res.data.data); setSelectedVariant(0); setSelectedImage(0); })
      .catch(() => { toast.error('Product not found'); navigate('/products'); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="container" style={{ paddingTop: 40 }}>
      <div className={styles.skeletonLayout}>
        <div className={`skeleton ${styles.skeletonImg}`} />
        <div className={styles.skeletonInfo}>
          {[80, 60, 40, 100, 70].map((w, i) => (
            <div key={i} className={`skeleton ${styles.skeletonLine}`} style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    </div>
  );

  if (!product) return null;

  const variant = product.variants[selectedVariant];
  const allImages = [product.main_image, ...(variant?.images || [])].filter(Boolean);
  const discount = discountPercent(variant?.price, variant?.sale_price);
  const inStock = variant?.stock > 0;
  const maxQty = Math.min(variant?.stock || 0, 10);

  const handleAddToCart = async () => {
    if (!token) { toast.info('Please login to add to cart'); navigate('/login'); return; }
    if (!inStock) { toast.error('Out of stock'); return; }
    try {
      setAddingToCart(true);
      const res = await cartService.addToCart({ product_id: product._id, variant_index: selectedVariant, quantity });
      dispatch(setCart(res.data.data));
      toast.success(`${product.name} added to cart! 🛒`);
    } catch (err) { toast.error(getErrorMsg(err)); }
    finally { setAddingToCart(false); }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb}>
          <Link to="/products">Products</Link>
          <span>›</span>
          <span>{product.category_id?.name}</span>
          <span>›</span>
          <span>{product.name}</span>
        </nav>

        <div className={styles.layout}>
          {/* Image Gallery */}
          <div className={styles.gallery}>
            <div className={styles.mainImage}>
              <img src={allImages[selectedImage]} alt={product.name} />
              {discount > 0 && <span className={styles.discBadge}>{discount}% OFF</span>}
            </div>
            {allImages.length > 1 && (
              <div className={styles.thumbnails}>
                {allImages.map((img, i) => (
                  <button key={i} className={`${styles.thumb} ${selectedImage === i ? styles.thumbActive : ''}`}
                    onClick={() => setSelectedImage(i)}>
                    <img src={img} alt={`View ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className={styles.info}>
            <span className={styles.catBadge}>{product.category_id?.name}</span>
            <h1 className={styles.name}>{product.name}</h1>

            <div className={styles.stars}>⭐⭐⭐⭐☆ <span className={styles.ratingText}>(4.0) · Handcrafted</span></div>

            {/* Price */}
            <div className={styles.priceBox}>
              <span className={styles.salePrice}>{formatPrice(variant?.sale_price)}</span>
              {discount > 0 && (
                <>
                  <span className={styles.origPrice}>{formatPrice(variant?.price)}</span>
                  <span className={styles.savings}>Save {formatPrice(variant?.price - variant?.sale_price)}</span>
                </>
              )}
            </div>

            {/* Stock indicator */}
            <div className={styles.stockRow}>
              {inStock ? (
                <span className="badge badge-success">✓ In Stock ({variant?.stock} left)</span>
              ) : (
                <span className="badge badge-error">✗ Out of Stock</span>
              )}
            </div>

            {/* Variant Selector */}
            {product.variants.length > 1 && (
              <div className={styles.variantSection}>
                <p className={styles.variantLabel}>Select Weight:</p>
                <div className={styles.variantBtns}>
                  {product.variants.map((v, i) => (
                    <button key={i}
                      className={`${styles.variantBtn} ${selectedVariant === i ? styles.variantActive : ''} ${v.stock === 0 ? styles.variantOos : ''}`}
                      onClick={() => { setSelectedVariant(i); setQuantity(1); setSelectedImage(0); }}
                      disabled={v.stock === 0}>
                      {v.size_label}
                      {v.stock === 0 && <span className={styles.oosText}> · OOS</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            {inStock && (
              <div className={styles.qtySection}>
                <p className={styles.variantLabel}>Quantity:</p>
                <div className={styles.qtyControl}>
                  <button className={styles.qtyBtn} onClick={() => setQuantity(q => Math.max(1, q - 1))} disabled={quantity <= 1}>−</button>
                  <span className={styles.qtyVal}>{quantity}</span>
                  <button className={styles.qtyBtn} onClick={() => setQuantity(q => Math.min(maxQty, q + 1))} disabled={quantity >= maxQty}>+</button>
                </div>
              </div>
            )}

            {/* Add to cart */}
            <div className={styles.actions}>
              <button className={`btn btn-primary btn-lg ${styles.addBtn}`} onClick={handleAddToCart}
                disabled={addingToCart || !inStock}>
                {addingToCart ? <><span className="spinner" /> Adding...</> : inStock ? '🛒 Add to Cart' : 'Out of Stock'}
              </button>
              {token && (
                <Link to="/cart" className="btn btn-outline btn-lg">View Cart</Link>
              )}
            </div>

            {/* Delivery info */}
            <div className={styles.deliveryBox}>
              <div className={styles.deliveryItem}><span>🚚</span> Free delivery on orders above ₹499</div>
              <div className={styles.deliveryItem}><span>📦</span> Estimated delivery: 3–5 business days</div>
              <div className={styles.deliveryItem}><span>✅</span> Fresh & handmade daily with pure ghee</div>
              <div className={styles.deliveryItem}><span>🔒</span> 100% safe packaging</div>
            </div>

            {/* Description */}
            {product.description && (
              <div className={styles.description}>
                <h3 className={styles.descTitle}>About this product</h3>
                <p className={styles.descText}>{product.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
