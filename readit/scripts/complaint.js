// Complaint Page JavaScript for ReportIt Application

// Global variables
let selectedPhotos = [];
let currentLocation = null;
let isRecording = false;
let recognition = null;
let selectedDomain = null;

// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    initializePage();
    setupEventListeners();
    loadDomainInfo();
    setupSpeechRecognition();
});

// Initialize page elements
function initializePage() {
    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const domainType = urlParams.get('domain');
    
    // Load domain from localStorage or URL
    const storedDomain = localStorage.getItem('selectedDomain');
    if (storedDomain) {
        selectedDomain = JSON.parse(storedDomain);
    } else if (domainType) {
        // Fallback domain info
        selectedDomain = {
            type: domainType,
            name: formatDomainName(domainType),
            icon: getDomainIcon(domainType),
            description: 'Report your city-related issue'
        };
    }
    
    // Update UI with domain info
    if (selectedDomain) {
        updateDomainHeader(selectedDomain);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Photo upload buttons
    const cameraBtn = document.getElementById('cameraBtn');
    const galleryBtn = document.getElementById('galleryBtn');
    const photoInput = document.getElementById('photoInput');
    const galleryInput = document.getElementById('galleryInput');
    
    if (cameraBtn) cameraBtn.addEventListener('click', openCamera);
    if (galleryBtn) galleryBtn.addEventListener('click', openGallery);
    if (photoInput) photoInput.addEventListener('change', handlePhotoCapture);
    if (galleryInput) galleryInput.addEventListener('change', handleGallerySelection);
    
    // Voice input
    const voiceBtn = document.getElementById('voiceBtn');
    if (voiceBtn) voiceBtn.addEventListener('click', toggleVoiceInput);
    
    // Location button
    const locationBtn = document.getElementById('locationBtn');
    if (locationBtn) locationBtn.addEventListener('click', getCurrentLocation);
    
    // Description textarea
    const descriptionText = document.getElementById('descriptionText');
    if (descriptionText) {
        descriptionText.addEventListener('input', updateCharCount);
        descriptionText.addEventListener('input', autoResize);
    }
    
    // Form submission
    const complaintForm = document.getElementById('complaintForm');
    if (complaintForm) complaintForm.addEventListener('submit', handleFormSubmission);
    
    // Drag and drop for photos
    const photoUploadArea = document.getElementById('photoUploadArea');
    if (photoUploadArea) {
        photoUploadArea.addEventListener('dragover', handleDragOver);
        photoUploadArea.addEventListener('drop', handleDrop);
    }
}

// Load domain information
function loadDomainInfo() {
    if (!selectedDomain) return;
    
    updateDomainHeader(selectedDomain);
}

// Update domain header
function updateDomainHeader(domain) {
    const domainIcon = document.getElementById('domainIcon');
    const domainName = document.getElementById('domainName');
    const domainDescription = document.getElementById('domainDescription');
    
    if (domainIcon) {
        domainIcon.innerHTML = `<i class="${domain.icon || 'fas fa-exclamation-circle'}"></i>`;
    }
    
    if (domainName) {
        domainName.textContent = domain.name || 'General Issues';
    }
    
    if (domainDescription) {
        domainDescription.textContent = domain.description || 'Report your city-related issue';
    }
}

// Camera functionality
async function openCamera() {
    try {
        // Request camera permission
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        
        // Stop the stream immediately as we just needed permission
        stream.getTracks().forEach(track => track.stop());
        
        // Trigger file input for camera
        const photoInput = document.getElementById('photoInput');
        photoInput.click();
        
    } catch (error) {
        console.error('Camera access denied:', error);
        showNotification('Camera access denied. Please allow camera permission and try again.', 'error');
    }
}

// Open gallery
function openGallery() {
    const galleryInput = document.getElementById('galleryInput');
    galleryInput.click();
}

// Handle photo capture from camera
function handlePhotoCapture(e) {
    const files = Array.from(e.target.files);
    files.forEach(file => addPhoto(file));
}

// Handle gallery selection
function handleGallerySelection(e) {
    const files = Array.from(e.target.files);
    files.forEach(file => addPhoto(file));
}

// Add photo to preview
function addPhoto(file) {
    if (!file.type.startsWith('image/')) {
        showNotification('Please select only image files.', 'error');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
        showNotification('Image size should be less than 5MB.', 'error');
        return;
    }
    
    if (selectedPhotos.length >= 5) {
        showNotification('Maximum 5 photos allowed.', 'warning');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const photoData = {
            file: file,
            url: e.target.result,
            id: Date.now() + Math.random()
        };
        
        selectedPhotos.push(photoData);
        displayPhotoPreview(photoData);
        updatePhotoUploadArea();
    };
    reader.readAsDataURL(file);
}

// Display photo preview
function displayPhotoPreview(photoData) {
    const container = document.getElementById('photoPreviewContainer');
    
    const previewDiv = document.createElement('div');
    previewDiv.className = 'photo-preview';
    previewDiv.dataset.photoId = photoData.id;
    
    previewDiv.innerHTML = `
        <img src="${photoData.url}" alt="Preview">
        <button type="button" class="photo-remove" onclick="removePhoto(${photoData.id})">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    container.appendChild(previewDiv);
}

// Remove photo
function removePhoto(photoId) {
    selectedPhotos = selectedPhotos.filter(photo => photo.id !== photoId);
    
    const previewElement = document.querySelector(`[data-photo-id="${photoId}"]`);
    if (previewElement) {
        previewElement.remove();
    }
    
    updatePhotoUploadArea();
}

// Update photo upload area visibility
function updatePhotoUploadArea() {
    const uploadArea = document.getElementById('photoUploadArea');
    const container = document.getElementById('photoPreviewContainer');
    
    if (selectedPhotos.length > 0) {
        uploadArea.style.display = 'none';
        container.style.display = 'grid';
    } else {
        uploadArea.style.display = 'block';
        container.style.display = 'none';
    }
}

// Drag and drop handlers
function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = 'var(--orange)';
    e.currentTarget.style.background = 'rgba(255, 102, 0, 0.05)';
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = '#ddd';
    e.currentTarget.style.background = 'var(--light-gray)';
    
    const files = Array.from(e.dataTransfer.files);
    files.forEach(file => addPhoto(file));
}

// Speech recognition setup
function setupSpeechRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        
        recognition.onstart = function() {
            isRecording = true;
            updateVoiceButton();
            updateVoiceStatus('Listening... Speak now');
        };
        
        recognition.onresult = function(event) {
            let finalTranscript = '';
            let interimTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }
            
            const descriptionText = document.getElementById('descriptionText');
            if (finalTranscript) {
                descriptionText.value += finalTranscript;
                updateCharCount();
            }
            
            if (interimTranscript) {
                updateVoiceStatus(`Listening: "${interimTranscript}"`);
            }
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            showNotification('Speech recognition error. Please try again.', 'error');
            stopVoiceInput();
        };
        
        recognition.onend = function() {
            stopVoiceInput();
        };
    } else {
        // Hide voice button if not supported
        const voiceBtn = document.getElementById('voiceBtn');
        if (voiceBtn) {
            voiceBtn.style.display = 'none';
        }
    }
}

// Toggle voice input
function toggleVoiceInput() {
    if (isRecording) {
        stopVoiceInput();
    } else {
        startVoiceInput();
    }
}

// Start voice input
function startVoiceInput() {
    if (recognition) {
        recognition.start();
    }
}

// Stop voice input
function stopVoiceInput() {
    if (recognition) {
        recognition.stop();
    }
    isRecording = false;
    updateVoiceButton();
    updateVoiceStatus('');
}

// Update voice button appearance
function updateVoiceButton() {
    const voiceBtn = document.getElementById('voiceBtn');
    if (voiceBtn) {
        if (isRecording) {
            voiceBtn.classList.add('recording');
            voiceBtn.innerHTML = '<i class="fas fa-stop"></i><span>Stop Recording</span>';
        } else {
            voiceBtn.classList.remove('recording');
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i><span>Voice Input</span>';
        }
    }
}

// Update voice status
function updateVoiceStatus(message) {
    const voiceStatus = document.getElementById('voiceStatus');
    if (voiceStatus) {
        voiceStatus.textContent = message;
    }
}

// Get current location
async function getCurrentLocation() {
    const locationBtn = document.getElementById('locationBtn');
    const locationStatus = document.getElementById('locationStatus');
    const locationText = document.getElementById('locationText');
    const locationMap = document.getElementById('locationMap');
    
    if (!navigator.geolocation) {
        showNotification('Geolocation is not supported by this browser.', 'error');
        return;
    }
    
    // Show loading state
    locationBtn.classList.add('loading');
    locationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting Location...';
    
    locationStatus.className = 'location-status loading';
    locationStatus.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Detecting your location...';
    
    navigator.geolocation.getCurrentPosition(
        async function(position) {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            
            currentLocation = { lat, lng };
            
            try {
                // Reverse geocoding (mock implementation)
                const address = await reverseGeocode(lat, lng);
                
                locationText.value = address;
                locationStatus.className = 'location-status success';
                locationStatus.innerHTML = '<i class="fas fa-check-circle"></i> Location detected successfully';
                locationMap.style.display = 'block';
                
                showNotification('Location detected successfully!', 'success');
                
            } catch (error) {
                locationText.value = `Coordinates: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
                locationStatus.className = 'location-status success';
                locationStatus.innerHTML = '<i class="fas fa-check-circle"></i> Coordinates captured';
                locationMap.style.display = 'block';
            }
            
            // Reset button
            locationBtn.classList.remove('loading');
            locationBtn.innerHTML = '<i class="fas fa-check"></i> Location Set';
        },
        function(error) {
            console.error('Geolocation error:', error);
            
            let errorMessage = 'Unable to get location. ';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage += 'Location access denied by user.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage += 'Location information unavailable.';
                    break;
                case error.TIMEOUT:
                    errorMessage += 'Location request timed out.';
                    break;
                default:
                    errorMessage += 'Unknown error occurred.';
                    break;
            }
            
            locationStatus.className = 'location-status error';
            locationStatus.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${errorMessage}`;
            
            showNotification(errorMessage, 'error');
            
            // Reset button
            locationBtn.classList.remove('loading');
            locationBtn.innerHTML = '<i class="fas fa-crosshairs"></i> Try Again';
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
        }
    );
}

// Mock reverse geocoding
async function reverseGeocode(lat, lng) {
    // In a real app, you would use a geocoding service like Google Maps API
    // For now, return a mock address
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
    
    const mockAddresses = [
        '123 Main Street, Downtown',
        '456 Oak Avenue, City Center',
        '789 Pine Road, Residential Area',
        '321 Elm Street, Business District',
        '654 Maple Lane, Suburb'
    ];
    
    return mockAddresses[Math.floor(Math.random() * mockAddresses.length)];
}

// Update character count
function updateCharCount() {
    const descriptionText = document.getElementById('descriptionText');
    const charCount = document.getElementById('charCount');
    
    if (descriptionText && charCount) {
        const count = descriptionText.value.length;
        charCount.textContent = count;
        
        if (count > 500) {
            charCount.style.color = 'var(--danger-red)';
        } else if (count > 400) {
            charCount.style.color = 'var(--warning-yellow)';
        } else {
            charCount.style.color = '#666';
        }
    }
}

// Auto resize textarea
function autoResize() {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
}

// Handle form submission
async function handleFormSubmission(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const submitBtn = document.getElementById('submitBtn');
    
    // Validate form
    if (!validateForm(formData)) {
        return;
    }
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    
    try {
        // Prepare complaint data
        const complaintData = {
            domain: selectedDomain?.type || 'general',
            description: formData.get('description'),
            location: currentLocation || formData.get('location'),
            urgency: formData.get('urgency'),
            contactPhone: formData.get('contactPhone'),
            publicVisible: formData.get('publicVisible') === 'on',
            emailUpdates: formData.get('emailUpdates') === 'on',
            photos: selectedPhotos,
            timestamp: new Date().toISOString()
        };
        
        // Submit complaint (mock API call)
        const result = await submitComplaint(complaintData);
        
        // Show success modal
        showSuccessModal(result.complaintId);
        
    } catch (error) {
        console.error('Submission error:', error);
        showNotification('Failed to submit complaint. Please try again.', 'error');
    } finally {
        // Reset button
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Complaint';
    }
}

// Validate form
function validateForm(formData) {
    const description = formData.get('description');
    const urgency = formData.get('urgency');
    
    if (!description || description.trim().length < 10) {
        showNotification('Please provide a detailed description (at least 10 characters).', 'error');
        document.getElementById('descriptionText').focus();
        return false;
    }
    
    if (!urgency) {
        showNotification('Please select the urgency level.', 'error');
        document.getElementById('urgency').focus();
        return false;
    }
    
    if (!currentLocation && !formData.get('location')) {
        showNotification('Please provide location information.', 'error');
        document.getElementById('locationBtn').focus();
        return false;
    }
    
    return true;
}

// Submit complaint (mock API)
async function submitComplaint(complaintData) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate mock complaint ID
    const complaintId = 'CR' + new Date().getFullYear() + 
                       String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    
    // Store in localStorage (in real app, this would be sent to backend)
    const existingComplaints = JSON.parse(localStorage.getItem('userComplaints') || '[]');
    existingComplaints.push({
        id: complaintId,
        ...complaintData,
        status: 'pending',
        submittedAt: new Date().toISOString()
    });
    localStorage.setItem('userComplaints', JSON.stringify(existingComplaints));
    
    return { complaintId, success: true };
}

// Show success modal
function showSuccessModal(complaintId) {
    const modal = document.getElementById('successModal');
    const complaintIdElement = document.getElementById('complaintId');
    
    if (complaintIdElement) {
        complaintIdElement.textContent = complaintId;
    }
    
    modal.classList.add('active');
    
    // Auto close after 10 seconds
    setTimeout(() => {
        modal.classList.remove('active');
        window.location.href = 'index.html';
    }, 10000);
}

// Utility functions
function formatDomainName(domainType) {
    const names = {
        'water-leakage': 'Water Leakage',
        'street-light': 'Street Light Issues',
        'road-damage': 'Road Damage',
        'animals': 'Animals Scattering',
        'parking': 'Parking Issues',
        'garbage': 'Garbage Issues',
        'construction': 'Construction Issues',
        'electric': 'Electric Issues',
        'general': 'General Issues'
    };
    return names[domainType] || 'General Issues';
}

function getDomainIcon(domainType) {
    const icons = {
        'water-leakage': 'fas fa-tint',
        'street-light': 'fas fa-lightbulb',
        'road-damage': 'fas fa-road',
        'animals': 'fas fa-paw',
        'parking': 'fas fa-parking',
        'garbage': 'fas fa-trash',
        'construction': 'fas fa-hard-hat',
        'electric': 'fas fa-bolt',
        'general': 'fas fa-ellipsis-h'
    };
    return icons[domainType] || 'fas fa-exclamation-circle';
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
        background: type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : type === 'warning' ? '#ffc107' : '#17a2b8',
        color: type === 'warning' ? '#333' : 'white',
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
    }, 5000);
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

// Make functions globally available
window.removePhoto = removePhoto;
