// API Configuration
const API_BASE_URL = 'https://api.thenewsapi.com/v1/news/all';
const API_TOKEN = 'bX4mX0FdSWugKyADeKPEBAUG9T1LhkeGXECRWixV';

// Search queries
const QUERIES = {
    finance: 'finance AI',
    accounting: 'accounting AI',
    marketing: 'marketing AI'
};

// Store all articles
let allArticles = [];
let currentFilter = 'all';

// DOM Elements
const newsGrid = document.getElementById('newsGrid');
const loading = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const refreshBtn = document.getElementById('refreshBtn');
const filterButtons = document.querySelectorAll('.filter-btn');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadAllNews();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    refreshBtn.addEventListener('click', () => {
        allArticles = [];
        loadAllNews();
    });

    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.category;
            displayArticles();
        });
    });
}

// Fetch news for a specific query
async function fetchNews(query, category) {
    try {
        const params = new URLSearchParams({
            api_token: API_TOKEN,
            search: query,
            language: 'en',
            limit: 10
        });

        const response = await fetch(`${API_BASE_URL}?${params}`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Add category to each article
        if (data.data) {
            return data.data.map(article => ({
                ...article,
                aiCategory: category
            }));
        }

        return [];
    } catch (error) {
        console.error(`Error fetching ${category} news:`, error);
        return [];
    }
}

// Load all news from all queries
async function loadAllNews() {
    showLoading(true);
    hideError();

    try {
        // Fetch all three categories in parallel
        const [financeArticles, accountingArticles, marketingArticles] = await Promise.all([
            fetchNews(QUERIES.finance, 'finance'),
            fetchNews(QUERIES.accounting, 'accounting'),
            fetchNews(QUERIES.marketing, 'marketing')
        ]);

        // Combine all articles
        allArticles = [
            ...financeArticles,
            ...accountingArticles,
            ...marketingArticles
        ];

        // Sort by published date (newest first)
        allArticles.sort((a, b) =>
            new Date(b.published_at) - new Date(a.published_at)
        );

        displayArticles();
    } catch (error) {
        console.error('Error loading news:', error);
        showError();
    } finally {
        showLoading(false);
    }
}

// Display articles based on current filter
function displayArticles() {
    const filteredArticles = currentFilter === 'all'
        ? allArticles
        : allArticles.filter(article => article.aiCategory === currentFilter);

    if (filteredArticles.length === 0) {
        newsGrid.innerHTML = '<div class="no-articles">No articles found</div>';
        return;
    }

    newsGrid.innerHTML = filteredArticles.map(article => createArticleCard(article)).join('');
}

// Create HTML for an article card
function createArticleCard(article) {
    const imageUrl = article.image_url || 'https://via.placeholder.com/400x200?text=No+Image';
    const publishedDate = new Date(article.published_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const categoryBadge = getCategoryBadge(article.aiCategory);

    return `
        <article class="article-card">
            <div class="article-image" style="background-image: url('${imageUrl}')"></div>
            <div class="article-content">
                <div class="article-header">
                    ${categoryBadge}
                    <span class="article-source">${article.source || 'Unknown'}</span>
                </div>
                <h2 class="article-title">
                    <a href="${article.url}" target="_blank" rel="noopener noreferrer">
                        ${article.title}
                    </a>
                </h2>
                <p class="article-description">${article.description || article.snippet || 'No description available'}</p>
                <div class="article-footer">
                    <time class="article-date">${publishedDate}</time>
                    <a href="${article.url}" target="_blank" rel="noopener noreferrer" class="read-more">
                        Read More →
                    </a>
                </div>
            </div>
        </article>
    `;
}

// Get category badge HTML
function getCategoryBadge(category) {
    const badges = {
        finance: '<span class="category-badge finance">Finance AI</span>',
        accounting: '<span class="category-badge accounting">Accounting AI</span>',
        marketing: '<span class="category-badge marketing">Marketing AI</span>'
    };
    return badges[category] || '';
}

// Show/hide loading indicator
function showLoading(show) {
    loading.style.display = show ? 'flex' : 'none';
}

// Show error message
function showError() {
    errorDiv.style.display = 'block';
}

// Hide error message
function hideError() {
    errorDiv.style.display = 'none';
}
