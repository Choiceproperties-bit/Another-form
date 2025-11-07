// ============================================================
// UTILITY FUNCTIONS
// ============================================================

class ApplicationUtils {
    constructor() {
        this.storageKey = 'choicePropertiesRentalApp';
    }

    // =================== DOM UTILITIES ===================
    
    // Get element by ID
    getElement(id) {
        return document.getElementById(id);
    }

    // Show element
    showElement(id) {
        const element = this.getElement(id);
        if (element) element.style.display = 'block';
    }

    // Hide element
    hideElement(id) {
        const element = this.getElement(id);
        if (element) element.style.display = 'none';
    }

    // Toggle element visibility
    toggleElement(id) {
        const element = this.getElement(id);
        if (element) {
            element.style.display = element.style.display === 'none' ? 'block' : 'none';
        }
    }

    // Add class to element
    addClass(id, className) {
        const element = this.getElement(id);
        if (element) element.classList.add(className);
    }

    // Remove class from element
    removeClass(id, className) {
        const element = this.getElement(id);
        if (element) element.classList.remove(className);
    }

    // Set element text
    setText(id, text) {
        const element = this.getElement(id);
        if (element) element.textContent = text;
    }

    // Set element HTML
    setHTML(id, html) {
        const element = this.getElement(id);
        if (element) element.innerHTML = html;
    }

    // =================== DATA UTILITIES ===================
    
    // Deep clone object
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    // Safe JSON parse
    safeJSONParse(str, defaultValue = null) {
        try {
            return JSON.parse(str);
        } catch (error) {
            console.error('JSON parse error:', error);
            return defaultValue;
        }
    }

    // Safe JSON stringify
    safeJSONStringify(obj, defaultValue = '{}') {
        try {
            return JSON.stringify(obj);
        } catch (error) {
            console.error('JSON stringify error:', error);
            return defaultValue;
        }
    }

    // Format currency
    formatCurrency(amount, currency = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    }

    // Format date
    formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };
        
        return new Date(date).toLocaleDateString('en-US', { ...defaultOptions, ...options });
    }

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Generate random ID
    generateId(prefix = '') {
        const timestamp = new Date().getTime();
        const random = Math.floor(Math.random() * 1000);
        return `${prefix}${timestamp}-${random}`;
    }

    // =================== VALIDATION UTILITIES ===================
    
    // Check if value is empty
    isEmpty(value) {
        if (value === null || value === undefined) return true;
        if (typeof value === 'string') return value.trim().length === 0;
        if (Array.isArray(value)) return value.length === 0;
        if (typeof value === 'object') return Object.keys(value).length === 0;
        return false;
    }

    // Check if value is a valid email
    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // Check if value is a valid phone number
    isValidPhone(phone) {
        const digits = phone.replace(/\D/g, '');
        return digits.length === 10;
    }

    // Check if value is a valid SSN
    isValidSSN(ssn) {
        return /^\d{3}-\d{2}-\d{4}$/.test(ssn);
    }

    // Check if value is a valid ZIP code
    isValidZip(zip) {
        return /^\d{5}(-\d{4})?$/.test(zip);
    }

    // =================== STORAGE UTILITIES ===================
    
    // Save to localStorage
    saveToStorage(key, data) {
        try {
            const serialized = this.safeJSONStringify(data);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.error('Save to storage failed:', error);
            return false;
        }
    }

    // Load from localStorage
    loadFromStorage(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? this.safeJSONParse(item, defaultValue) : defaultValue;
        } catch (error) {
            console.error('Load from storage failed:', error);
            return defaultValue;
        }
    }

    // Remove from localStorage
    removeFromStorage(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Remove from storage failed:', error);
            return false;
        }
    }

    // Clear all application storage
    clearStorage() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.error('Clear storage failed:', error);
            return false;
        }
    }

    // =================== DATE/TIME UTILITIES ===================
    
    // Get current timestamp
    getTimestamp() {
        return new Date().toISOString();
    }

    // Format relative time
    formatRelativeTime(date) {
        const now = new Date();
        const diffMs = now - new Date(date);
        const diffSecs = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffSecs / 60);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffSecs < 60) return 'just now';
        if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        
        return this.formatDate(date);
    }

    // Calculate age from birth date
    calculateAge(birthDate) {
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        
        return age;
    }

    // =================== STRING UTILITIES ===================
    
    // Capitalize first letter
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }

    // Title case
    titleCase(str) {
        return str.replace(/\w\S*/g, (txt) => {
            return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        });
    }

    // Truncate text
    truncate(text, maxLength, suffix = '...') {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength - suffix.length) + suffix;
    }

    // Sanitize HTML
    sanitizeHTML(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    }

    // =================== NUMBER UTILITIES ===================
    
    // Format number with commas
    formatNumber(num) {
        return new Intl.NumberFormat('en-US').format(num);
    }

    // Calculate percentage
    calculatePercentage(part, total) {
        if (total === 0) return 0;
        return (part / total) * 100;
    }

    // Round to decimal places
    roundToDecimal(num, decimals = 2) {
        return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
    }

    // =================== ARRAY/OBJECT UTILITIES ===================
    
    // Remove duplicates from array
    removeDuplicates(array) {
        return [...new Set(array)];
    }

    // Group array by key
    groupBy(array, key) {
        return array.reduce((groups, item) => {
            const group = item[key];
            groups[group] = groups[group] || [];
            groups[group].push(item);
            return groups;
        }, {});
    }

    // Sort array by key
    sortBy(array, key, ascending = true) {
        return array.sort((a, b) => {
            if (a[key] < b[key]) return ascending ? -1 : 1;
            if (a[key] > b[key]) return ascending ? 1 : -1;
            return 0;
        });
    }

    // Filter object by keys
    filterObject(obj, keys) {
        return keys.reduce((filtered, key) => {
            if (obj.hasOwnProperty(key)) {
                filtered[key] = obj[key];
            }
            return filtered;
        }, {});
    }

    // =================== BROWSER UTILITIES ===================
    
    // Check if online
    isOnline() {
        return navigator.onLine;
    }

    // Get browser info
    getBrowserInfo() {
        return {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            cookieEnabled: navigator.cookieEnabled,
            online: navigator.onLine
        };
    }

    // Copy to clipboard
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            console.error('Copy to clipboard failed:', error);
            // Fallback for older browsers
            try {
                const textArea = document.createElement('textarea');
                textArea.value = text;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (fallbackError) {
                console.error('Fallback copy failed:', fallbackError);
                return false;
            }
        }
    }

    // Download as file
    downloadFile(content, filename, contentType = 'text/plain') {
        const blob = new Blob([content], { type: contentType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    // =================== PERFORMANCE UTILITIES ===================
    
    // Debounce function
    debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    }

    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Measure execution time
    measureTime(fn, label = 'Function') {
        const start = performance.now();
        const result = fn();
        const end = performance.now();
        console.log(`${label} took ${(end - start).toFixed(2)}ms`);
        return result;
    }

    // =================== ERROR HANDLING ===================
    
    // Safe function execution
    safeExecute(fn, defaultValue = null) {
        try {
            return fn();
        } catch (error) {
            console.error('Function execution failed:', error);
            return defaultValue;
        }
    }

    // Error boundary
    withErrorBoundary(fn, errorHandler = console.error) {
        return function(...args) {
            try {
                return fn(...args);
            } catch (error) {
                errorHandler(error);
                return null;
            }
        };
    }

    // =================== MISC UTILITIES ===================
    
    // Generate CSS gradient
    generateGradient(color1, color2, angle = 135) {
        return `linear-gradient(${angle}deg, ${color1}, ${color2})`;
    }

    // Generate random color
    generateRandomColor() {
        return '#' + Math.floor(Math.random() * 16777215).toString(16);
    }

    // Sleep/delay function
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Parse query parameters
    parseQueryParams(url = window.location.search) {
        const params = new URLSearchParams(url);
        const result = {};
        for (const [key, value] of params) {
            result[key] = value;
        }
        return result;
    }

    // Create query string
    createQueryString(params) {
        return new URLSearchParams(params).toString();
    }
}

// Global utilities instance
const AppUtils = new ApplicationUtils();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppUtils;
}