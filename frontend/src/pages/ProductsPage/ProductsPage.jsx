import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../../services/productService';
import ProductCard from '../../components/ProductCard/ProductCard';
import styles from './ProductsPage.module.css';

const useDebounce = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

const SkeletonCard = () => (
  <div className={styles.skeletonCard}>
    <div className={`skeleton ${styles.skeletonImg}`} />
    <div className={styles.skeletonBody}>
      <div className={`skeleton ${styles.skeletonLine}`} style={{ width: '60%' }} />
      <div className={`skeleton ${styles.skeletonLine}`} />
      <div className={`skeleton ${styles.skeletonLine}`} style={{ width: '40%' }} />
    </div>
  </div>
);

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const page = Number(searchParams.get('page') || 1);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCat, setSelectedCat] = useState(searchParams.get('category_id') || '');
  const [selectedBrands, setSelectedBrands] = useState(searchParams.get('brand_id') ? [searchParams.get('brand_id')] : []);
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    productService.getCategories().then(r => setCategories(r.data.data)).catch(() => {});
    productService.getBrands().then(r => setBrands(r.data.data)).catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sort };
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedCat) params.category_id = selectedCat;
      if (selectedBrands.length === 1) params.brand_id = selectedBrands[0];
      const res = await productService.getProducts(params);
      setProducts(res.data.data.products);
      setTotal(res.data.data.total);
      setPages(res.data.data.pages);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  }, [page, debouncedSearch, selectedCat, selectedBrands, sort]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateParams = (updates) => {
    const current = Object.fromEntries(searchParams);
    setSearchParams({ ...current, ...updates, page: '1' });
  };

  const clearFilters = () => {
    setSearch(''); setSelectedCat(''); setSelectedBrands([]); setSort('newest');
    setSearchParams({});
  };

  const toggleBrand = (id) => {
    setSelectedBrands(prev => prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]);
  };

  const hasFilters = search || selectedCat || selectedBrands.length || sort !== 'newest';

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Our Sweets</h1>
            <p className={styles.pageSubtitle}>{total} handcrafted sweets available</p>
          </div>
          <div className={styles.headerRight}>
            <select className={`form-input ${styles.sortSelect}`} value={sort} onChange={e => setSort(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
            <button className={`btn btn-outline btn-sm ${styles.filterToggle}`} onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? '✕ Close' : '⚙️ Filters'}
              {hasFilters && <span className={styles.filterDot} />}
            </button>
          </div>
        </div>

        <div className={styles.layout}>
          {/* Sidebar */}
          <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
            <div className={styles.sidebarHeader}>
              <h3>Filters</h3>
              {hasFilters && <button className={styles.clearBtn} onClick={clearFilters}>Clear All</button>}
            </div>

            {/* Search */}
            <div className={styles.filterSection}>
              <h4 className={styles.filterTitle}>Search</h4>
              <div className={styles.searchWrap}>
                <span className={styles.searchIcon}>🔍</span>
                <input className={`form-input ${styles.searchInput}`} placeholder="Search sweets..." value={search}
                  onChange={e => setSearch(e.target.value)} />
              </div>
            </div>

            {/* Categories */}
            <div className={styles.filterSection}>
              <h4 className={styles.filterTitle}>Categories</h4>
              <ul className={styles.filterList}>
                <li>
                  <button className={`${styles.filterItem} ${!selectedCat ? styles.filterActive : ''}`} onClick={() => setSelectedCat('')}>
                    All Categories
                  </button>
                </li>
                {categories.map(cat => (
                  <li key={cat._id}>
                    <button className={`${styles.filterItem} ${selectedCat === cat._id ? styles.filterActive : ''}`}
                      onClick={() => setSelectedCat(selectedCat === cat._id ? '' : cat._id)}>
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Brands */}
            <div className={styles.filterSection}>
              <h4 className={styles.filterTitle}>Brands</h4>
              <ul className={styles.filterList}>
                {brands.map(brand => (
                  <li key={brand._id}>
                    <label className={styles.checkboxItem}>
                      <input type="checkbox" checked={selectedBrands.includes(brand._id)}
                        onChange={() => toggleBrand(brand._id)} />
                      <span>{brand.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Main content */}
          <main className={styles.main}>
            {/* Active filters chips */}
            {hasFilters && (
              <div className={styles.chips}>
                {search && <span className={styles.chip}>🔍 "{search}" <button onClick={() => setSearch('')}>✕</button></span>}
                {selectedCat && <span className={styles.chip}>{categories.find(c => c._id === selectedCat)?.name} <button onClick={() => setSelectedCat('')}>✕</button></span>}
                {sort !== 'newest' && <span className={styles.chip}>{sort === 'price_asc' ? 'Price ↑' : 'Price ↓'} <button onClick={() => setSort('newest')}>✕</button></span>}
                <button className={styles.clearChip} onClick={clearFilters}>Clear All</button>
              </div>
            )}

            {/* Grid */}
            {loading ? (
              <div className={styles.grid}>
                {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">🍬</div>
                <h3 className="empty-state__title">No sweets found</h3>
                <p className="empty-state__text">Try adjusting your filters or search term</p>
                <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
              </div>
            ) : (
              <div className={styles.grid}>
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && !loading && (
              <div className={styles.pagination}>
                <button className="btn btn-outline btn-sm" disabled={page === 1}
                  onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: page - 1 })}>
                  ← Prev
                </button>
                {Array.from({ length: pages }).map((_, i) => (
                  <button key={i} className={`btn btn-sm ${page === i + 1 ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: i + 1 })}>
                    {i + 1}
                  </button>
                ))}
                <button className="btn btn-outline btn-sm" disabled={page === pages}
                  onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), page: page + 1 })}>
                  Next →
                </button>
              </div>
            )}

            {!loading && products.length > 0 && (
              <p className={styles.showing}>Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, total)} of {total} products</p>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
