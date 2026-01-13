// Islam Land - Content Management System
// Integrates all content databases with the website

class ContentManager {
    constructor() {
        this.quranData = null;
        this.resourcesData = null;
        this.scholarsData = null;
        this.communityData = null;
        this.loaded = false;
    }

    // Initialize content loading
    async initialize() {
        try {
            console.log('Loading Islam Land content databases...');
            
            // Load all content databases
            await Promise.all([
                this.loadQuranData(),
                this.loadResourcesData(),
                this.loadScholarsData(),
                this.loadCommunityData()
            ]);

            this.loaded = true;
            console.log('All content databases loaded successfully!');
            
            // Initialize content-dependent features
            this.initializeContentFeatures();
            
        } catch (error) {
            console.error('Error loading content databases:', error);
        }
    }

    // Load Quran data
    async loadQuranData() {
        try {
            const response = await fetch('data/quran/surahs.json');
            this.quranData = await response.json();
            console.log(`Loaded ${this.quranData.surahs.length} surahs from Quran database`);
        } catch (error) {
            console.warn('Could not load Quran data:', error);
            // Load fallback data
            this.quranData = this.getFallbackQuranData();
        }
    }

    // Load resources data
    async loadResourcesData() {
        try {
            const response = await fetch('data/resources/library.json');
            this.resourcesData = await response.json();
            console.log(`Loaded ${this.resourcesData.resources.length} resources from library`);
        } catch (error) {
            console.warn('Could not load resources data:', error);
            // Load fallback data
            this.resourcesData = this.getFallbackResourcesData();
        }
    }

    // Load scholars data
    async loadScholarsData() {
        try {
            const response = await fetch('data/scholars/profiles.json');
            this.scholarsData = await response.json();
            console.log(`Loaded ${this.scholarsData.scholars.length} contemporary scholars`);
        } catch (error) {
            console.warn('Could not load scholars data:', error);
            // Load fallback data
            this.scholarsData = this.getFallbackScholarsData();
        }
    }

    // Load community data
    async loadCommunityData() {
        try {
            const response = await fetch('data/community/discussions.json');
            this.communityData = await response.json();
            console.log(`Loaded ${this.communityData.discussions.length} discussions`);
        } catch (error) {
            console.warn('Could not load community data:', error);
            // Load fallback data
            this.communityData = this.getFallbackCommunityData();
        }
    }

    // Initialize content-dependent features
    initializeContentFeatures() {
        this.setupSearchFunctionality();
        this.setupContentFiltering();
        this.setupPersonalization();
        this.setupAnalytics();
    }

    // Search functionality
    setupSearchFunctionality() {
        const searchInputs = document.querySelectorAll('input[type="search"], input[placeholder*="Search"]');
        
        searchInputs.forEach(input => {
            input.addEventListener('input', this.debounce((e) => {
                const query = e.target.value.toLowerCase().trim();
                if (query.length > 2) {
                    this.performGlobalSearch(query);
                } else {
                    this.clearSearchResults();
                }
            }, 300));
        });
    }

    // Perform global search across all content
    performGlobalSearch(query) {
        const results = {
            quran: this.searchQuran(query),
            resources: this.searchResources(query),
            scholars: this.searchScholars(query),
            discussions: this.searchDiscussions(query)
        };

        this.displaySearchResults(results);
    }

    // Search Quran
    searchQuran(query) {
        if (!this.quranData) return [];
        
        return this.quranData.surahs.filter(surah => 
            surah.name.toLowerCase().includes(query) ||
            surah.englishName.toLowerCase().includes(query) ||
            surah.themes.some(theme => theme.toLowerCase().includes(query)) ||
            surah.description.toLowerCase().includes(query)
        ).slice(0, 5);
    }

    // Search resources
    searchResources(query) {
        if (!this.resourcesData) return [];
        
        return this.resourcesData.resources.filter(resource =>
            resource.title.toLowerCase().includes(query) ||
            resource.author.toLowerCase().includes(query) ||
            resource.description.toLowerCase().includes(query) ||
            resource.tags.some(tag => tag.toLowerCase().includes(query))
        ).slice(0, 10);
    }

    // Search scholars
    searchScholars(query) {
        if (!this.scholarsData) return [];
        
        const allScholars = [
            ...this.scholarsData.scholars,
            ...this.scholarsData.classicalScholars
        ];
        
        return allScholars.filter(scholar =>
            scholar.name.toLowerCase().includes(query) ||
            scholar.specialization.toLowerCase().includes(query) ||
            (scholar.bio && scholar.bio.toLowerCase().includes(query))
        ).slice(0, 5);
    }

    // Search discussions
    searchDiscussions(query) {
        if (!this.communityData) return [];
        
        return this.communityData.discussions.filter(discussion =>
            discussion.title.toLowerCase().includes(query) ||
            discussion.content.toLowerCase().includes(query) ||
            discussion.tags.some(tag => tag.toLowerCase().includes(query))
        ).slice(0, 5);
    }

    // Display search results
    displaySearchResults(results) {
        const resultsContainer = this.getOrCreateSearchResultsContainer();
        resultsContainer.innerHTML = '';

        let totalResults = 0;

        // Add Quran results
        if (results.quran.length > 0) {
            totalResults += results.quran.length;
            const quranSection = this.createResultsSection('Quran', results.quran, 'surah');
            resultsContainer.appendChild(quranSection);
        }

        // Add resources results
        if (results.resources.length > 0) {
            totalResults += results.resources.length;
            const resourcesSection = this.createResultsSection('Resources', results.resources, 'resource');
            resultsContainer.appendChild(resourcesSection);
        }

        // Add scholars results
        if (results.scholars.length > 0) {
            totalResults += results.scholars.length;
            const scholarsSection = this.createResultsSection('Scholars', results.scholars, 'scholar');
            resultsContainer.appendChild(scholarsSection);
        }

        // Add discussions results
        if (results.discussions.length > 0) {
            totalResults += results.discussions.length;
            const discussionsSection = this.createResultsSection('Discussions', results.discussions, 'discussion');
            resultsContainer.appendChild(discussionsSection);
        }

        // Show no results message
        if (totalResults === 0) {
            resultsContainer.innerHTML = `
                <div class="p-4 text-center text-gray-500">
                    No results found. Try different keywords or browse our categories.
                </div>
            `;
        }

        // Show results count
        this.showResultsCount(totalResults);
    }

    // Create results section
    createResultsSection(title, items, type) {
        const section = document.createElement('div');
        section.className = 'search-results-section mb-4';
        
        section.innerHTML = `
            <h4 class="font-semibold text-teal-700 mb-2 px-4">${title}</h4>
            <div class="space-y-2">
                ${items.map(item => this.createResultItem(item, type)).join('')}
            </div>
        `;
        
        return section;
    }

    // Create result item
    createResultItem(item, type) {
        switch (type) {
            case 'surah':
                return `
                    <div class="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100" onclick="window.location.href='quran.html#surah-${item.id}'">
                        <div class="font-medium">${item.id}. ${item.name} - ${item.englishName}</div>
                        <div class="text-sm text-gray-600">${item.verses} verses • ${item.themes.join(', ')}</div>
                    </div>
                `;
            case 'resource':
                return `
                    <div class="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100" onclick="window.location.href='resources.html#resource-${item.id}'">
                        <div class="font-medium">${item.title}</div>
                        <div class="text-sm text-gray-600">By ${item.author} • ${item.category} • ${item.level}</div>
                    </div>
                `;
            case 'scholar':
                return `
                    <div class="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100" onclick="window.location.href='community.html#scholar-${item.id}'">
                        <div class="font-medium">${item.name}</div>
                        <div class="text-sm text-gray-600">${item.specialization} • ${item.experience} years experience</div>
                    </div>
                `;
            case 'discussion':
                return `
                    <div class="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100" onclick="window.location.href='community.html#discussion-${item.id}'">
                        <div class="font-medium">${item.title}</div>
                        <div class="text-sm text-gray-600">By ${item.author} • ${item.replies} replies • ${item.views} views</div>
                    </div>
                `;
            default:
                return '';
        }
    }

    // Get or create search results container
    getOrCreateSearchResultsContainer() {
        let container = document.getElementById('search-results');
        if (!container) {
            container = document.createElement('div');
            container.id = 'search-results';
            container.className = 'fixed top-16 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-40 max-w-4xl mx-auto max-h-96 overflow-y-auto';
            document.body.appendChild(container);
        }
        return container;
    }

    // Show results count
    showResultsCount(count) {
        // Update any results count displays
        const countElements = document.querySelectorAll('[data-results-count]');
        countElements.forEach(el => {
            el.textContent = `${count} results found`;
        });
    }

    // Clear search results
    clearSearchResults() {
        const container = document.getElementById('search-results');
        if (container) {
            container.innerHTML = '';
        }
    }

    // Content filtering
    setupContentFiltering() {
        // Set up filter buttons and checkboxes
        document.querySelectorAll('[data-filter]').forEach(button => {
            button.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.applyFilter(filter);
            });
        });

        document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateFilters();
            });
        });
    }

    // Apply filter
    applyFilter(filter) {
        // Update active filter button
        document.querySelectorAll('[data-filter]').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`)?.classList.add('active');

        // Filter content based on current filters
        this.filterContent();
    }

    // Update filters
    updateFilters() {
        const checkedFilters = Array.from(document.querySelectorAll('input[type="checkbox"]:checked'))
            .map(cb => cb.value);
        
        this.filterContent(checkedFilters);
    }

    // Filter content
    filterContent(additionalFilters = []) {
        // Implementation depends on current page
        const currentPage = this.getCurrentPage();
        
        switch (currentPage) {
            case 'resources':
                this.filterResources(additionalFilters);
                break;
            case 'community':
                this.filterDiscussions(additionalFilters);
                break;
            default:
                // No filtering needed
                break;
        }
    }

    // Get current page
    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('resources.html')) return 'resources';
        if (path.includes('community.html')) return 'community';
        if (path.includes('quran.html')) return 'quran';
        return 'index';
    }

    // Personalization
    setupPersonalization() {
        // Load user preferences
        this.loadUserPreferences();
        
        // Setup bookmark functionality
        this.setupBookmarks();
        
        // Setup reading history
        this.setupReadingHistory();
    }

    // Load user preferences
    loadUserPreferences() {
        const preferences = localStorage.getItem('islamland-preferences');
        if (preferences) {
            this.userPreferences = JSON.parse(preferences);
        } else {
            this.userPreferences = {
                language: 'en',
                theme: 'light',
                fontSize: 'medium',
                notifications: true
            };
        }
    }

    // Save user preferences
    saveUserPreferences() {
        localStorage.setItem('islamland-preferences', JSON.stringify(this.userPreferences));
    }

    // Setup bookmarks
    setupBookmarks() {
        this.bookmarks = JSON.parse(localStorage.getItem('islamland-bookmarks') || '[]');
        
        // Add bookmark buttons functionality
        document.addEventListener('click', (e) => {
            if (e.target.matches('.bookmark-btn') || e.target.closest('.bookmark-btn')) {
                this.toggleBookmark(e.target);
            }
        });
    }

    // Toggle bookmark
    toggleBookmark(button) {
        const contentId = button.dataset.contentId;
        const contentType = button.dataset.contentType;
        
        const existingIndex = this.bookmarks.findIndex(b => b.id === contentId);
        
        if (existingIndex >= 0) {
            // Remove bookmark
            this.bookmarks.splice(existingIndex, 1);
            button.classList.remove('active');
        } else {
            // Add bookmark
            this.bookmarks.push({
                id: contentId,
                type: contentType,
                date: new Date().toISOString()
            });
            button.classList.add('active');
        }
        
        localStorage.setItem('islamland-bookmarks', JSON.stringify(this.bookmarks));
    }

    // Setup reading history
    setupReadingHistory() {
        this.readingHistory = JSON.parse(localStorage.getItem('islamland-history') || '[]');
        
        // Track page views
        this.trackPageView();
    }

    // Track page view
    trackPageView() {
        const pageData = {
            url: window.location.href,
            title: document.title,
            timestamp: new Date().toISOString()
        };
        
        this.readingHistory.unshift(pageData);
        
        // Keep only last 100 entries
        if (this.readingHistory.length > 100) {
            this.readingHistory = this.readingHistory.slice(0, 100);
        }
        
        localStorage.setItem('islamland-history', JSON.stringify(this.readingHistory));
    }

    // Analytics
    setupAnalytics() {
        // Track content interactions
        this.trackContentInteractions();
        
        // Track search queries
        this.trackSearchAnalytics();
    }

    // Track content interactions
    trackContentInteractions() {
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-track]')) {
                const action = e.target.dataset.track;
                const category = e.target.dataset.category || 'general';
                
                this.logAnalyticsEvent(category, action, {
                    element: e.target.tagName,
                    text: e.target.textContent.slice(0, 50)
                });
            }
        });
    }

    // Track search analytics
    trackSearchAnalytics() {
        let searchCount = 0;
        
        document.addEventListener('search', (e) => {
            searchCount++;
            this.logAnalyticsEvent('search', 'query', {
                query: e.target.value,
                count: searchCount
            });
        });
    }

    // Log analytics event
    logAnalyticsEvent(category, action, data = {}) {
        const event = {
            category,
            action,
            data,
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent
        };
        
        // Store in localStorage for demo purposes
        let analytics = JSON.parse(localStorage.getItem('islamland-analytics') || '[]');
        analytics.push(event);
        
        // Keep only last 1000 events
        if (analytics.length > 1000) {
            analytics = analytics.slice(-1000);
        }
        
        localStorage.setItem('islamland-analytics', JSON.stringify(analytics));
    }

    // Utility functions
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Fallback data for when files cannot be loaded
    getFallbackQuranData() {
        return {
            surahs: [
                {
                    id: 1,
                    name: "Al-Fatihah",
                    englishName: "The Opening",
                    verses: 7,
                    type: "Meccan",
                    themes: ["Praise", "Guidance"],
                    description: "The opening chapter of the Quran"
                }
            ]
        };
    }

    getFallbackResourcesData() {
        return {
            resources: [
                {
                    id: "book-001",
                    title: "Sample Islamic Book",
                    author: "Sample Author",
                    type: "book",
                    category: "general",
                    level: "beginner",
                    rating: 4.5,
                    downloads: 1000
                }
            ],
            categories: [
                {
                    id: "general",
                    name: "General",
                    resourceCount: 100
                }
            ]
        };
    }

    getFallbackScholarsData() {
        return {
            scholars: [
                {
                    id: "scholar-001",
                    name: "Sample Scholar",
                    specialization: "Islamic Studies",
                    experience: 20
                }
            ]
        };
    }

    getFallbackCommunityData() {
        return {
            discussions: [
                {
                    id: "disc-001",
                    title: "Sample Discussion",
                    author: "User",
                    replies: 5,
                    views: 50
                }
            ]
        };
    }
}

// Initialize content manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.contentManager = new ContentManager();
    window.contentManager.initialize();
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ContentManager;
}