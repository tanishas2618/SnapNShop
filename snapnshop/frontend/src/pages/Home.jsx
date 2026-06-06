import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, Grid2X2, LayoutList } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';

const CATEGORIES = ['all', 'clothing', 'electronics', 'accessories', 'footwear', 'home', 'beauty', 'other'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'all',
    sort: 'newest',
    minPrice: '',
    maxPrice: '',
    search: searchParams.get('search') || ''
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.category !== 'all') params.set('category', filters.category);
      if (filters.sort) params.set('sort', filters.sort);
      if (filters.minPrice) params.set('minPrice', filters.minPrice);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
      params.set('page', page);
      params.set('limit', 12);

      const { data } = await api.get(`/products?${params}`);
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const search = searchParams.get('search') || '';
    setFilters(f => ({ ...f, search }));
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [filters, page]);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters(f => ({ ...f, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] pt-20 pb-12">
      {/* Hero banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-orange-600/20 via-orange-500/10 to-transparent border-b border-[#2a2a2a] mb-8">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-3">
              Discover & Shop
              <span className="text-orange-500 block">Small Business Gems</span>
            </h1>
            <p className="text-gray-400 text-lg">
              AI-powered marketplace with virtual try-on and secure escrow payments.
            </p>
          </div>
        </div>
        {/* Decorative element */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-orange-500/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4">
        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Category tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 flex-1">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => updateFilter('category', cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  filters.category === cat
                    ? 'bg-orange-500 text-white'
                    : 'bg-[#1a1a1a] text-gray-400 hover:text-white border border-[#2a2a2a]'
                }`}
              >
                {cat === 'all' ? 'All Products' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={filters.sort}
              onChange={e => updateFilter('sort', e.target.value)}
              className="appearance-none bg-[#1a1a1a] border border-[#2a2a2a] text-gray-300 text-sm rounded-xl px-4 py-2 pr-8 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>
        </div>

        {/* Price filter */}
        <div className="flex items-center gap-3 mb-6">
          <span className="text-sm text-gray-500">Price:</span>
          <input
            type="number"
            placeholder="Min ₹"
            value={filters.minPrice}
            onChange={e => updateFilter('minPrice', e.target.value)}
            className="w-24 bg-[#1a1a1a] border border-[#2a2a2a] text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-orange-500"
          />
          <span className="text-gray-600">—</span>
          <input
            type="number"
            placeholder="Max ₹"
            value={filters.maxPrice}
            onChange={e => updateFilter('maxPrice', e.target.value)}
            className="w-24 bg-[#1a1a1a] border border-[#2a2a2a] text-white text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-orange-500"
          />
          <span className="text-xs text-gray-600 ml-2">{total} products</span>
        </div>

        {/* Products grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🛍️</div>
            <h3 className="text-xl font-medium text-gray-400 mb-2">No products found</h3>
            <p className="text-gray-600 text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-fade-in">
              {products.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                      page === p ? 'bg-orange-500 text-white' : 'bg-[#1a1a1a] text-gray-400 hover:text-white border border-[#2a2a2a]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
