// Main JavaScript for ReportIt Application

// Sample data for complaints
const sampleComplaints = [
    {
        id: 1,
        title: "Broken Street Light on Main Road",
        domain: "Street Light Issues",
        status: "pending",
        joins: 15,
        comments: 3,
        description: "Street light has been flickering for weeks"
    },
    {
        id: 2,
        title: "Pothole Near City Center",
        domain: "Road Damage",
        status: "in-process",
        joins: 23,
        comments: 8,
        description: "Large pothole causing traffic issues"
    },
    {
        id: 3,
        title: "Water Leakage in Residential Area",
        domain: "Water Leakage",
        status: "verified",
        joins: 31,
        comments: 12,
        description: "Continuous water leakage for 3 days"
    },
    {
        id: 4,
        title: "Garbage Not Collected",
        domain: "Garbage Issues",
        status: "completed",
        joins: 18,
        comments: 5,
        description: "Garbage collection missed for a week"
    }
];

// Chart data
const chartData = {
    pending: 12,
    inProcess: 8,
    verified: 15,
    completed: 25
};

// DOM Elements
let menuBtn, menuDropdown, problemsContainer, statusChart;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    setupEventListeners();
    loadProblems();
    initializeChart();
    loadUserData();
});

// Initialize DOM elements
function initializeElements() {
    menuBtn = document.getElementById('menuBtn');
    menuDropdown = document.getElementById('menuDropdown');
    problemsContainer = document.getElementById('problemsContainer');
    statusChart = document.getElementById('statusChart');
}

// Setup event listeners
function setupEventListeners() {
    // Menu toggle
    if (menuBtn && menuDropdown) {
        menuBtn.addEventListener('click', toggleMenu);
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!menuBtn.contains(e.target) && !menuDropdown.contains(e.target)) {
                menuDropdown.classList.remove('active');
            }
        });
    }

    // Handle window resize
    window.addEventListener('resize', function() {
        if (window.innerWidth > 768) {
            menuDropdown.classList.remove('active');
        }
    });
}

// Toggle mobile menu
function toggleMenu() {
    menuDropdown.classList.toggle('active');
}

// Load and display problems
function loadProblems() {
    if (!problemsContainer) return;
    
    problemsContainer.innerHTML = '';
    
    sampleComplaints.forEach(complaint => {
        const problemCard = createProblemCard(complaint);
        problemsContainer.appendChild(problemCard);
    });
}

// Create problem card element
function createProblemCard(complaint) {
    const card = document.createElement('div');
    card.className = 'problem-card';
    card.innerHTML = `
        <h3 class="problem-title">${complaint.title}</h3>
        <span class="problem-domain">${complaint.domain}</span>
        <div class="problem-status status-${complaint.status}">${formatStatus(complaint.status)}</div>
        <p class="problem-description">${complaint.description}</p>
        <div class="problem-actions">
            <button class="action-btn join-btn" onclick="joinComplaint(${complaint.id})">
                <i class="fas fa-thumbs-up"></i> Join (${complaint.joins})
            </button>
            <button class="action-btn comment-btn" onclick="openComments(${complaint.id})">
                <i class="fas fa-comment"></i> Comments (${complaint.comments})
            </button>
        </div>
    `;
    return card;
}

// Format status text
function formatStatus(status) {
    const statusMap = {
        'pending': 'Pending',
        'in-process': 'In Process',
        'verified': 'Verified',
        'completed': 'Completed'
    };
    return statusMap[status] || status;
}

// Initialize status chart
function initializeChart() {
    if (!statusChart) return;
    
    const ctx = statusChart.getContext('2d');
    
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: ['Pending', 'In Process', 'Verified', 'Completed'],
            datasets: [{
                data: [chartData.pending, chartData.inProcess, chartData.verified, chartData.completed],
                backgroundColor: [
                    '#ffc107', // Pending - Yellow
                    '#17a2b8', // In Process - Cyan
                    '#28a745', // Verified - Green
                    '#6f42c1'  // Completed - Purple
                ],
                borderWidth: 3,
                borderColor: '#ffffff',
                hoverBorderWidth: 5,
                hoverBorderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false // We have custom legend
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 31, 63, 0.9)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: '#ff6600',
                    borderWidth: 2,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateRotate: true,
                animateScale: true,
                duration: 1500,
                easing: 'easeOutQuart'
            }
        }
    });
}

// Join complaint function
function joinComplaint(complaintId) {
    const complaint = sampleComplaints.find(c => c.id === complaintId);
    if (complaint) {
        complaint.joins++;
        showNotification(`You joined the complaint: "${complaint.title}"`, 'success');
        loadProblems(); // Refresh the display
    }
}

// Open comments for complaint
function openComments(complaintId) {
    const complaint = sampleComplaints.find(c => c.id === complaintId);
    if (complaint) {
        showNotification(`Opening comments for: "${complaint.title}"`, 'info');
        // In a real app, this would open a modal or navigate to comments page
    }
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Style the notification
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
        maxWidth: '300px',
        wordWrap: 'break-word'
    });
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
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

// Load user data (placeholder for authentication)
function loadUserData() {
    // This would typically load user authentication state
    // and personalized data from Firebase or your backend
    console.log('Loading user data...');
}

// Menu navigation functions
function showOverallProblems() {
    document.querySelector('.problems-section').scrollIntoView({ 
        behavior: 'smooth' 
    });
    menuDropdown.classList.remove('active');
}

function showCityMap() {
    showNotification('City Map feature coming soon!', 'info');
    menuDropdown.classList.remove('active');
}

function showZones() {
    showNotification('Zones feature coming soon!', 'info');
    menuDropdown.classList.remove('active');
}

function showAboutUs() {
    showNotification('About Us page coming soon!', 'info');
    menuDropdown.classList.remove('active');
}

// Utility functions
function formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function debounce(func, wait) {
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

// Export functions for global access
window.joinComplaint = joinComplaint;
window.openComments = openComments;
window.showOverallProblems = showOverallProblems;
window.showCityMap = showCityMap;
window.showZones = showZones;
window.showAboutUs = showAboutUs;
