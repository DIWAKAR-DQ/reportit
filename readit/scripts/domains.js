// Domain Selection JavaScript for ReportIt Application

// Domain data with details
const domainData = {
    'water-leakage': {
        name: 'Water Leakage',
        icon: 'fas fa-tint',
        description: 'Report water leaks, pipe bursts, and flooding issues',
        examples: ['Broken water pipes', 'Street flooding', 'Water wastage', 'Leaking fire hydrants']
    },
    'street-light': {
        name: 'Street Light Issues',
        icon: 'fas fa-lightbulb',
        description: 'Report broken or malfunctioning street lights',
        examples: ['Flickering lights', 'Completely dark areas', 'Broken lamp posts', 'Missing bulbs']
    },
    'road-damage': {
        name: 'Road Damage',
        icon: 'fas fa-road',
        description: 'Report road conditions and infrastructure damage',
        examples: ['Potholes', 'Cracked pavements', 'Damaged road signs', 'Uneven surfaces']
    },
    'animals': {
        name: 'Animals Scattering',
        icon: 'fas fa-paw',
        description: 'Report issues with stray animals and wildlife',
        examples: ['Stray dogs', 'Aggressive animals', 'Dead animals on road', 'Animal waste issues']
    },
    'parking': {
        name: 'Parking Issues',
        icon: 'fas fa-parking',
        description: 'Report parking violations and access problems',
        examples: ['Illegal parking', 'Blocked driveways', 'No parking zones', 'Abandoned vehicles']
    },
    'garbage': {
        name: 'Garbage Issues',
        icon: 'fas fa-trash',
        description: 'Report waste management and cleanliness issues',
        examples: ['Overflowing bins', 'Missed collections', 'Illegal dumping', 'Littering problems']
    },
    'construction': {
        name: 'Construction Issues',
        icon: 'fas fa-hard-hat',
        description: 'Report construction-related problems and safety concerns',
        examples: ['Excessive noise', 'Dust pollution', 'Blocked roads', 'Unsafe construction sites']
    },
    'electric': {
        name: 'Electric Issues',
        icon: 'fas fa-bolt',
        description: 'Report electrical problems and power outages',
        examples: ['Power outages', 'Exposed wires', 'Faulty street connections', 'Electrical hazards']
    },
    'general': {
        name: 'General Issues',
        icon: 'fas fa-ellipsis-h',
        description: 'Report other city-related problems not covered above',
        examples: ['Public facility issues', 'Vandalism', 'Noise complaints', 'Other civic problems']
    }
};

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
    setupEventListeners();
    animateStatsOnScroll();
});

// Initialize page elements
function initializePage() {
    // Add hover effects and accessibility features
    const domainCards = document.querySelectorAll('.domain-card');
    domainCards.forEach(card => {
        // Add keyboard navigation
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        
        // Add keyboard event listeners
        card.addEventListener('keydown', handleKeyboardNavigation);
        
        // Add focus styles
        card.addEventListener('focus', function() {
            this.style.outline = '3px solid var(--orange)';
            this.style.outlineOffset = '2px';
        });
        
        card.addEventListener('blur', function() {
            this.style.outline = 'none';
        });
    });
    
    // Animate cards on load
    setTimeout(() => {
        domainCards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(30px)';
                card.style.transition = 'all 0.6s ease';
                
                requestAnimationFrame(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                });
            }, index * 100);
        });
    }, 100);
}

// Setup event listeners
function setupEventListeners() {
    // Add click sound effect (optional)
    const domainCards = document.querySelectorAll('.domain-card');
    domainCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            if (!this.classList.contains('selected')) {
                this.style.transform = 'translateY(0) scale(1)';
            }
        });
    });
}

// Handle keyboard navigation
function handleKeyboardNavigation(e) {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const domainType = this.getAttribute('onclick').match(/'([^']+)'/)[1];
        selectDomain(domainType);
    }
}

// Select domain and navigate to complaint page
function selectDomain(domainType) {
    const selectedCard = event.target.closest('.domain-card');
    
    // Visual feedback
    if (selectedCard) {
        selectedCard.classList.add('loading');
        
        // Add selection animation
        setTimeout(() => {
            selectedCard.classList.add('selected');
        }, 200);
    }
    
    // Show notification
    const domainInfo = domainData[domainType];
    if (domainInfo) {
        showNotification(`Selected: ${domainInfo.name}. Redirecting to complaint form...`, 'success');
    }
    
    // Store selected domain in localStorage for the complaint page
    localStorage.setItem('selectedDomain', JSON.stringify({
        type: domainType,
        ...domainInfo
    }));
    
    // Navigate to complaint page after short delay
    setTimeout(() => {
        window.location.href = `complaint.html?domain=${domainType}`;
    }, 1500);
}

// Animate stats when they come into view
function animateStatsOnScroll() {
    const statsSection = document.querySelector('.stats-section');
    const statNumbers = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Animate numbers counting up
                statNumbers.forEach((stat, index) => {
                    const finalValue = parseInt(stat.textContent);
                    const duration = 2000; // 2 seconds
                    const increment = finalValue / (duration / 16); // 60fps
                    let currentValue = 0;
                    
                    const timer = setInterval(() => {
                        currentValue += increment;
                        if (currentValue >= finalValue) {
                            stat.textContent = finalValue;
                            clearInterval(timer);
                        } else {
                            stat.textContent = Math.floor(currentValue);
                        }
                    }, 16);
                });
                
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    if (statsSection) {
        observer.observe(statsSection);
    }
}

// Show domain details on hover (tooltip-like functionality)
function showDomainDetails(domainType) {
    const domainInfo = domainData[domainType];
    if (!domainInfo) return;
    
    // Create tooltip element
    const tooltip = document.createElement('div');
    tooltip.className = 'domain-tooltip';
    tooltip.innerHTML = `
        <h4>${domainInfo.name}</h4>
        <p>${domainInfo.description}</p>
        <div class="examples">
            <strong>Examples:</strong>
            <ul>
                ${domainInfo.examples.map(example => `<li>${example}</li>`).join('')}
            </ul>
        </div>
    `;
    
    // Style the tooltip
    Object.assign(tooltip.style, {
        position: 'absolute',
        background: 'rgba(0, 31, 63, 0.95)',
        color: 'white',
        padding: '1rem',
        borderRadius: '10px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        zIndex: '1000',
        maxWidth: '300px',
        fontSize: '0.9rem',
        lineHeight: '1.4'
    });
    
    document.body.appendChild(tooltip);
    
    // Position tooltip
    const rect = event.target.getBoundingClientRect();
    tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
    tooltip.style.top = `${rect.top - tooltip.offsetHeight - 10}px`;
    
    // Remove tooltip after delay
    setTimeout(() => {
        if (tooltip.parentNode) {
            tooltip.parentNode.removeChild(tooltip);
        }
    }, 3000);
}

// Filter domains based on search (future enhancement)
function filterDomains(searchTerm) {
    const domainCards = document.querySelectorAll('.domain-card');
    const searchLower = searchTerm.toLowerCase();
    
    domainCards.forEach(card => {
        const title = card.querySelector('.domain-title').textContent.toLowerCase();
        const description = card.querySelector('.domain-description').textContent.toLowerCase();
        
        if (title.includes(searchLower) || description.includes(searchLower)) {
            card.style.display = 'block';
            card.style.animation = 'fadeIn 0.3s ease';
        } else {
            card.style.display = 'none';
        }
    });
}

// Get domain statistics (mock data for now)
function getDomainStats() {
    return {
        'water-leakage': { active: 23, resolved: 45, avgDays: 2.1 },
        'street-light': { active: 18, resolved: 67, avgDays: 1.8 },
        'road-damage': { active: 31, resolved: 23, avgDays: 4.2 },
        'animals': { active: 12, resolved: 34, avgDays: 1.5 },
        'parking': { active: 15, resolved: 89, avgDays: 0.8 },
        'garbage': { active: 27, resolved: 156, avgDays: 1.2 },
        'construction': { active: 9, resolved: 12, avgDays: 7.3 },
        'electric': { active: 14, resolved: 78, avgDays: 3.1 },
        'general': { active: 8, resolved: 45, avgDays: 2.9 }
    };
}

// Show notification (reused from other files)
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    Object.assign(notification.style, {
        position: 'fixed',
        top: '100px',
        right: '20px',
        background: type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8',
        color: 'white',
        padding: '1rem 1.5rem',
        borderRadius: '10px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
        zIndex: '10000',
        transform: 'translateX(400px)',
        transition: 'transform 0.3s ease',
        maxWidth: '350px',
        wordWrap: 'break-word'
    });
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Get notification icon
function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'info': 'info-circle',
        'warning': 'exclamation-triangle'
    };
    return icons[type] || 'info-circle';
}

// Utility function to get domain color
function getDomainColor(domainType) {
    const colors = {
        'water-leakage': '#007bff',
        'street-light': '#ffc107',
        'road-damage': '#6c757d',
        'animals': '#28a745',
        'parking': '#dc3545',
        'garbage': '#fd7e14',
        'construction': '#e83e8c',
        'electric': '#20c997',
        'general': '#6f42c1'
    };
    return colors[domainType] || '#007bff';
}

// Export functions for global access
window.selectDomain = selectDomain;
window.showDomainDetails = showDomainDetails;
window.filterDomains = filterDomains;
