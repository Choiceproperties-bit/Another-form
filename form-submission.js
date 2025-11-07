// ============================================================
// FORM SUBMISSION MANAGEMENT
// ============================================================

class FormSubmission {
    constructor() {
        this.config = {
            APP_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbwq2Bn4Mn7F-EC44fLSjwqJXKMcV3sG1D4I44gzGxAh1PEbE3YBOCRrgVA0a3whK0xt8w/exec',
            TIMEOUT: 30000, // 30 seconds
            MAX_RETRIES: 3
        };
        
        this.state = {
            isSubmitting: false,
            retryCount: 0,
            lastSubmission: null
        };
    }

    // Main submission method
    // IN YOUR EXISTING submitApplication() METHOD, ENHANCE THE CATCH BLOCK:

async submitApplication() {
  try {
    // YOUR EXISTING SUBMISSION CODE HERE
    
  } catch (error) {
    // ENHANCE THIS PART - ADD DETAILED ERROR INFO
    console.error('🔴 SUBMISSION FAILED - DETAILS:', {
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      formData: this.getAllFormData() // Remove this line if data is sensitive
    });
    
    // Store error for debugging
    const errorLog = JSON.parse(localStorage.getItem('submission_errors') || '[]');
    errorLog.push({
      timestamp: new Date().toISOString(),
      error: error.message,
      applicationId: this.state.applicationId
    });
    localStorage.setItem('submission_errors', JSON.stringify(errorLog.slice(-10)));
    
    // Show better error message
    let userMessage = error.message;
    if (error.message.includes('Failed to fetch')) {
      userMessage = 'Cannot connect to server. Check internet connection and ensure script is deployed.';
    } else if (error.message.includes('quota')) {
      userMessage = 'Service temporarily unavailable. Please try again in a few minutes.';
    }
    
    this.getElement('errorMessage').textContent = userMessage;
    this.hideSubmissionProgress();
    this.showElement('errorState');
  }
}

            // Process file uploads
            const filesData = await FileUploader.processFilesForSubmission();
            
            // Prepare submission data
            const submissionData = {
                ...formData,
                files: filesData,
                applicationId: applicationId,
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                source: 'web_application'
            };

            console.log('Submitting application data:', {
                ...submissionData,
                files: '[...]' // Hide file data in logs
            });

            // Send to backend
            const response = await this.sendToBackend(submissionData);
            
            this.state.lastSubmission = {
                timestamp: new Date(),
                applicationId: applicationId,
                success: true
            };

            return response;

        } catch (error) {
            this.state.lastSubmission = {
                timestamp: new Date(),
                applicationId: applicationId,
                success: false,
                error: error.message
            };
            
            throw error;
        } finally {
            this.state.isSubmitting = false;
        }
    }

    // Send data to Google Apps Script backend
    async sendToBackend(data) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.config.TIMEOUT);

        try {
            const response = await fetch(this.config.APP_SCRIPT_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.error || 'Submission failed');
            }

            return result;

        } catch (error) {
            // Retry logic for network errors
            if (this.shouldRetry(error) && this.state.retryCount < this.config.MAX_RETRIES) {
                this.state.retryCount++;
                console.log(`Retrying submission (attempt ${this.state.retryCount})...`);
                await this.delay(1000 * this.state.retryCount); // Exponential backoff
                return this.sendToBackend(data);
            }
            
            throw this.formatErrorMessage(error);
        }
    }

    // Validate data before submission
    validateSubmissionData(formData) {
        const errors = [];

        // Required section validations
        if (!formData.section1?.propertyAddress) {
            errors.push('Property address is required');
        }
        if (!formData.section1?.fullName) {
            errors.push('Full name is required');
        }
        if (!formData.section1?.email) {
            errors.push('Email is required');
        }
        if (!formData.section5?.applicantSignature) {
            errors.push('Applicant signature is required');
        }

        // File validation
        const fileValidation = FileUploader.validateRequiredFiles();
        if (!fileValidation.isValid) {
            errors.push(...fileValidation.errors);
        }

        // Data integrity checks
        if (formData.section1?.ssn && !FormValidator.validateSSN(formData.section1.ssn)) {
            errors.push('Invalid SSN format');
        }

        if (formData.section1?.phone && !FormValidator.validatePhone(formData.section1.phone)) {
            errors.push('Invalid phone number format');
        }

        if (formData.section1?.email && !FormValidator.validateEmail(formData.section1.email)) {
            errors.push('Invalid email format');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Determine if error is retryable
    shouldRetry(error) {
        const retryableErrors = [
            'Failed to fetch',
            'NetworkError',
            'TypeError',
            'AbortError',
            'TIMEOUT'
        ];

        return retryableErrors.some(retryableError => 
            error.message.includes(retryableError) || error.name === retryableError
        );
    }

    // Format user-friendly error messages
    formatErrorMessage(error) {
        const message = error.message || error.toString();

        if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
            return new Error('Network connection failed. Please check your internet connection and try again.');
        }

        if (message.includes('AbortError') || message.includes('TIMEOUT')) {
            return new Error('Request timed out. Please try again.');
        }

        if (message.includes('HTTP 5')) {
            return new Error('Server error. Please try again in a few minutes.');
        }

        if (message.includes('HTTP 4')) {
            return new Error('Invalid request. Please refresh the page and try again.');
        }

        if (message.includes('quota')) {
            return new Error('Service temporarily unavailable. Please try again later.');
        }

        return error;
    }

    // Handle submission progress updates
    updateSubmissionProgress(step, message) {
        const progressElements = {
            1: 'step1Indicator',
            2: 'step2Indicator', 
            3: 'step3Indicator',
            4: 'step4Indicator'
        };

        const messageElement = document.getElementById('submissionMessage');
        
        // Update step indicators
        for (let i = 1; i <= 4; i++) {
            const indicator = document.getElementById(progressElements[i]);
            if (indicator) {
                indicator.classList.remove('active', 'completed');
                if (i < step) indicator.classList.add('completed');
                if (i === step) indicator.classList.add('active');
            }
        }

        // Update message
        if (messageElement) {
            messageElement.textContent = message;
        }

        // Update file upload progress
        if (step === 3) {
            this.updateFileUploadProgress();
        }
    }

    // Update file upload progress
    updateFileUploadProgress() {
        const stats = FileUploader.getUploadStats();
        const progressElement = document.getElementById('fileUploadProgress');
        const progressContainer = progressElement?.parentElement;

        if (progressContainer) {
            progressContainer.style.display = 'block';
            
            if (progressElement) {
                const progress = Math.min((stats.totalSize / (50 * 1024 * 1024)) * 100, 100);
                progressElement.style.width = `${progress}%`;
            }
        }
    }

    // Show submission states
    showSubmissionProgress() {
        this.hideElement('formContainer');
        this.showElement('submissionProgress');
    }

    hideSubmissionProgress() {
        this.hideElement('submissionProgress');
    }

    showSuccessState(applicationId, response) {
        document.getElementById('successAppId').textContent = applicationId;
        this.hideSubmissionProgress();
        this.showElement('successState');
        
        // Additional success actions
        this.onSubmissionSuccess(applicationId, response);
    }

    showErrorState(error) {
        document.getElementById('errorMessage').textContent = error.message;
        this.hideSubmissionProgress();
        this.showElement('errorState');
        
        // Additional error actions
        this.onSubmissionError(error);
    }

    // Success handler
    onSubmissionSuccess(applicationId, response) {
        // Log success
        console.log('Application submitted successfully:', {
            applicationId: applicationId,
            timestamp: new Date().toISOString(),
            response: response
        });

        // Clear form data
        this.clearFormData();

        // Track analytics if available
        if (typeof gtag !== 'undefined') {
            gtag('event', 'application_submitted', {
                'application_id': applicationId
            });
        }
    }

    // Error handler
    onSubmissionError(error) {
        // Log error
        console.error('Application submission failed:', {
            error: error.message,
            timestamp: new Date().toISOString(),
            retryCount: this.state.retryCount
        });

        // Offer to save data locally
        this.offerLocalSave();
    }

    // Offer to save data locally when submission fails
    offerLocalSave() {
        const shouldSave = confirm(
            'Submission failed. Would you like to save your application data locally so you can resume later?'
        );

        if (shouldSave) {
            // This would be handled by the main app's save functionality
            if (typeof RentalApp !== 'undefined' && RentalApp.saveProgress) {
                RentalApp.saveProgress();
                alert('Application data saved locally. You can resume from where you left off.');
            }
        }
    }

    // Clear form data after successful submission
    clearFormData() {
        // Clear form fields
        const form = document.getElementById('rentalApplication');
        if (form) {
            form.reset();
        }

        // Clear file uploads
        FileUploader.clearUploads();

        // Clear local storage
        localStorage.removeItem('choicePropertiesRentalApp');

        // Reset application ID
        if (typeof RentalApp !== 'undefined') {
            RentalApp.state.applicationId = null;
            const appIdElement = document.getElementById('applicationIdValue');
            if (appIdElement) {
                appIdElement.textContent = 'Not generated yet';
            }
        }
    }

    // Utility methods
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showElement(id) {
        const element = document.getElementById(id);
        if (element) element.style.display = 'block';
    }

    hideElement(id) {
        const element = document.getElementById(id);
        if (element) element.style.display = 'none';
    }

    // Get submission history
    getSubmissionHistory() {
        return this.state.lastSubmission ? [this.state.lastSubmission] : [];
    }

    // Check if can submit (not already submitting)
    canSubmit() {
        return !this.state.isSubmitting;
    }

    // Get current submission status
    getStatus() {
        return {
            isSubmitting: this.state.isSubmitting,
            retryCount: this.state.retryCount,
            lastSubmission: this.state.lastSubmission
        };
    }
}

// Global form submission instance
const FormSubmitter = new FormSubmission();