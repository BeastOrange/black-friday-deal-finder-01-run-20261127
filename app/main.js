/**
 * DealPulse — Black Friday 2026 Deal Finder Application Logic
 * Pure vanilla JavaScript, zero dependencies, zero network requests at runtime.
 */

import { deals } from './deals.js';

// Application State
const state = {
  searchQuery: '',
  selectedCategory: 'ALL',
  selectedStore: 'ALL',
  minDiscount: 0,
  sortBy: 'best-verdict',
};

// Verdict Rank Map for "Best Verdict First" sorting
const VERDICT_PRIORITY = {
  'NEW LOW': 4,
  'STRONG DEAL': 3,
  'ROUTINE SALE': 2,
  'INFLATED': 1,
};

// CSS class mapping for verdict styling
const VERDICT_CLASS_MAP = {
  'NEW LOW': 'verdict-new-low',
  'STRONG DEAL': 'verdict-strong-deal',
  'ROUTINE SALE': 'verdict-routine-sale',
  'INFLATED': 'verdict-inflated',
};

// HTML escape helper to prevent any XSS
function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Compute discount percentage helper
function getDiscountPercent(usualPrice, salePrice) {
  if (!usualPrice || usualPrice <= 0) return 0;
  return Math.round(((usualPrice - salePrice) / usualPrice) * 100);
}

// Format USD currency helper
function formatCurrency(amount) {
  return '$' + Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Render a single deal card HTML
function renderCard(deal) {
  const discountPercent = getDiscountPercent(deal.usualPrice, deal.salePrice);
  const verdictClass = VERDICT_CLASS_MAP[deal.verdict] || 'verdict-strong-deal';

  return `
    <article class="deal-card" data-id="${escapeHtml(deal.id)}">
      <div class="card-top">
        <div class="card-badges-row">
          <span class="store-badge">${escapeHtml(deal.store)}</span>
          <span class="category-tag">${escapeHtml(deal.category)}</span>
        </div>
        <h2 class="card-title">${escapeHtml(deal.product)}</h2>
      </div>

      <div class="card-price-section">
        <span class="price-sale">${formatCurrency(deal.salePrice)}</span>
        <span class="price-usual">${formatCurrency(deal.usualPrice)}</span>
        <span class="discount-badge">${discountPercent}% OFF</span>
      </div>

      <div class="card-verdict-box ${verdictClass}">
        <div class="verdict-header">
          <span class="verdict-pill">${escapeHtml(deal.verdict)}</span>
        </div>
        <p class="verdict-evidence">${escapeHtml(deal.verdictEvidence)}</p>
      </div>

      <div class="card-bottom">
        <div class="verification-meta">
          <span>Checked <strong>${escapeHtml(deal.checkedAt)}</strong></span><br>
          <span>Source: <strong>${escapeHtml(deal.source)}</strong></span>
        </div>
        <a
          href="${escapeHtml(deal.url)}"
          class="deal-link-btn"
          target="_blank"
          rel="noopener"
        >
          View deal at ${escapeHtml(deal.store)} &rarr;
        </a>
      </div>
    </article>
  `;
}

// Filter and sort deals according to current state
function getFilteredDeals() {
  const query = state.searchQuery.trim().toLowerCase();

  return deals
    .filter((deal) => {
      // Search query filter (matches product or store name)
      if (query) {
        const productMatch = deal.product.toLowerCase().includes(query);
        const storeMatch = deal.store.toLowerCase().includes(query);
        const categoryMatch = deal.category.toLowerCase().includes(query);
        if (!productMatch && !storeMatch && !categoryMatch) return false;
      }

      // Category filter
      if (state.selectedCategory !== 'ALL' && deal.category !== state.selectedCategory) {
        return false;
      }

      // Store filter
      if (state.selectedStore !== 'ALL' && deal.store !== state.selectedStore) {
        return false;
      }

      // Minimum discount filter
      const discount = getDiscountPercent(deal.usualPrice, deal.salePrice);
      if (discount < state.minDiscount) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const discA = getDiscountPercent(a.usualPrice, a.salePrice);
      const discB = getDiscountPercent(b.usualPrice, b.salePrice);

      if (state.sortBy === 'biggest-discount') {
        // Highest discount percentage first, then lowest sale price
        if (discB !== discA) return discB - discA;
        return a.salePrice - b.salePrice;
      }

      if (state.sortBy === 'lowest-price') {
        // Lowest sale price first, then highest discount
        if (a.salePrice !== b.salePrice) return a.salePrice - b.salePrice;
        return discB - discA;
      }

      if (state.sortBy === 'best-verdict') {
        // Highest verdict rank first, then highest discount
        const rankA = VERDICT_PRIORITY[a.verdict] || 0;
        const rankB = VERDICT_PRIORITY[b.verdict] || 0;
        if (rankB !== rankA) return rankB - rankA;
        return discB - discA;
      }

      return 0;
    });
}

// Update the DOM with current deals and stats
function render() {
  const grid = document.getElementById('deals-grid');
  const emptyState = document.getElementById('empty-state');
  const resultsCount = document.getElementById('results-count');

  if (!grid || !emptyState || !resultsCount) return;

  const filtered = getFilteredDeals();
  const total = deals.length;

  // Update results count indicator
  if (filtered.length === total) {
    resultsCount.textContent = `Showing all ${total} verified deals`;
  } else {
    resultsCount.textContent = `Showing ${filtered.length} of ${total} deals`;
  }

  // Handle empty state vs populated grid
  if (filtered.length === 0) {
    grid.innerHTML = '';
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    grid.innerHTML = filtered.map(renderCard).join('');
  }
}

// Reset all filter controls back to initial defaults
function resetFilters() {
  state.searchQuery = '';
  state.selectedCategory = 'ALL';
  state.selectedStore = 'ALL';
  state.minDiscount = 0;
  state.sortBy = 'best-verdict';

  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';

  const storeSelect = document.getElementById('store-select');
  if (storeSelect) storeSelect.value = 'ALL';

  const discountSelect = document.getElementById('discount-select');
  if (discountSelect) discountSelect.value = '0';

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) sortSelect.value = 'best-verdict';

  // Update active state on category chips
  const chips = document.querySelectorAll('.category-chips .chip');
  chips.forEach((chip) => {
    if (chip.getAttribute('data-category') === 'ALL') {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });

  render();
}

// Initialize event listeners when DOM is loaded
function init() {
  // Search input listener
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      render();
    });
  }

  // Category chip listeners
  const categoryChips = document.getElementById('category-chips');
  if (categoryChips) {
    categoryChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;

      const category = chip.getAttribute('data-category');
      if (!category) return;

      state.selectedCategory = category;

      // Update active chip classes
      categoryChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      render();
    });
  }

  // Store dropdown listener
  const storeSelect = document.getElementById('store-select');
  if (storeSelect) {
    storeSelect.addEventListener('change', (e) => {
      state.selectedStore = e.target.value;
      render();
    });
  }

  // Min discount dropdown listener
  const discountSelect = document.getElementById('discount-select');
  if (discountSelect) {
    discountSelect.addEventListener('change', (e) => {
      state.minDiscount = parseInt(e.target.value, 10) || 0;
      render();
    });
  }

  // Sort dropdown listener
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      render();
    });
  }

  // Reset button listeners
  const resetBtn = document.getElementById('reset-btn');
  if (resetBtn) resetBtn.addEventListener('click', resetFilters);

  const emptyResetBtn = document.getElementById('empty-reset-btn');
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

  // Initial render
  render();
}

// Run initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
