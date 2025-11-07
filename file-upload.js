// ============================================================
// FILE UPLOAD MANAGEMENT
// ============================================================

class FileUploadHandler {
    constructor() {
        this.config = {
            MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
            ALLOWED_TYPES: [
                'image/jpeg',
                'image/jpg', 
                'image/png',
                'application/pdf',
                'text/plain',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            ],
            MAX_TOTAL_SIZE: 50 * 1024 * 1024 // 50MB total
        };
        
        this.uploads = {
            photoId: [],
            incomeVerification: [],
            petVaccinations: [],
            additionalDocs: []
        };
        
        this.totalSize = 0;
    }

    // Initialize file upload functionality
    initialize() {
        this.setupFileUploadAreas();
        this.setupDragAndDrop();
        this.setupFileValidation();
    }

    // Setup clickable upload areas
    setupFileUploadAreas() {
        const uploadConfigs = [
            { 
                uploadId: 'photoIdUpload', 
                fileInputId: 'photoId', 
                fileListId: 'photoIdList',
                category: 'photoId'
            },
            { 
                uploadId: 'incomeVerificationUpload', 
                fileInputId: 'incomeVerification', 
                fileListId: 'incomeVerificationList',
                category: 'incomeVerification'
            }
        ];

        uploadConfigs.forEach(config => {
            const area = document.getElementById(config.uploadId);
            const input = document.getElementById(config.fileInputId);
            const list = document.getElementById(config.fileListId);

            if (!area || !input) return;

            // Click to upload
            area.addEventListener('click', () => input.click());

            // File input change
            input.addEventListener('change', (e) => {
                this.handleFiles(e.target.files, config.category, list);
                input.value = ''; // Reset input
            });
        });
    }

    // Setup drag and drop functionality
    setupDragAndDrop() {
        const uploadAreas = document.querySelectorAll('.file-upload');
        
        uploadAreas.forEach(area => {
            area.addEventListener('dragover', (e) => {
                e.preventDefault();
                area.style.borderColor = 'var(--secondary)';
                area.style.backgroundColor = '#e8f4fc';
            });

            area.addEventListener('dragleave', () => {
                area.style.borderColor = '#ddd';
                area.style.backgroundColor = '';
            });

            area.addEventListener('drop', (e) => {
                e.preventDefault();
                area.style.borderColor = '#ddd';
                area.style.backgroundColor = '';

                const category = this.getCategoryFromUploadArea(area.id);
                const listId = this.getListIdFromUploadArea(area.id);
                const list = document.getElementById(listId);

                if (e.dataTransfer.files.length > 0) {
                    this.handleFiles(e.dataTransfer.files, category, list);
                }
            });
        });
    }

    // Handle file selection and validation
    async handleFiles(fileList, category, listElement) {
        const files = Array.from(fileList);
        const validFiles = [];
        const errors = [];

        for (const file of files) {
            const validation = this.validateFile(file);
            
            if (validation.isValid) {
                // Check total size limit
                if (this.totalSize + file.size > this.config.MAX_TOTAL_SIZE) {
                    errors.push(`${file.name}: Total upload size would exceed limit`);
                    continue;
                }
                
                validFiles.push(file);
                this.totalSize += file.size;
            } else {
                errors.push(`${file.name}: ${validation.errors.join(', ')}`);
            }
        }

        // Show errors
        if (errors.length > 0) {
            this.showUploadErrors(errors);
        }

        // Process valid files
        if (validFiles.length > 0) {
            await this.processFiles(validFiles, category, listElement);
        }
    }

    // Validate individual file
    validateFile(file) {
        const errors = [];

        // Type validation
        if (!this.config.ALLOWED_TYPES.includes(file.type)) {
            errors.push(`File type not supported. Allowed: PDF, JPG, PNG, DOC`);
        }

        // Size validation
        if (file.size > this.config.MAX_FILE_SIZE) {
            errors.push(`File too large. Max: ${this.formatFileSize(this.config.MAX_FILE_SIZE)}`);
        }

        // Name validation
        if (file.name.length > 100) {
            errors.push('File name too long');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Process and display files
    async processFiles(files, category, listElement) {
        for (const file of files) {
            // Create file item
            const fileItem = this.createFileItem(file, category);
            
            // Add to list
            if (listElement) {
                listElement.appendChild(fileItem);
            }

            // Store file data
            this.uploads[category].push({
                file: file,
                element: fileItem
            });

            // Update UI
            this.updateUploadSummary();
        }
    }

    // Create file list item
    createFileItem(file, category) {
        const item = document.createElement('div');
        item.className = 'file-item';
        item.dataset.filename = file.name;
        item.dataset.category = category;

        const fileInfo = `
            <div class="file-name">
                <i class="fas fa-file"></i>
                <span>${file.name} (${this.formatFileSize(file.size)})</span>
            </div>
            <div class="file-actions">
                <button type="button" class="file-remove" title="Remove file">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        item.innerHTML = fileInfo;

        // Add remove functionality
        const removeBtn = item.querySelector('.file-remove');
        removeBtn.addEventListener('click', () => {
            this.removeFile(file.name, category);
            item.remove();
        });

        return item;
    }

    // Remove file from uploads
    removeFile(filename, category) {
        const index = this.uploads[category].findIndex(item => item.file.name === filename);
        
        if (index !== -1) {
            const removedFile = this.uploads[category][index];
            this.totalSize -= removedFile.file.size;
            this.uploads[category].splice(index, 1);
            this.updateUploadSummary();
        }
    }

    // Process files for submission (convert to base64)
    async processFilesForSubmission() {
        const processedFiles = {
            photoId: [],
            incomeVerification: [],
            petVaccinations: [],
            additionalDocs: []
        };

        for (const category in this.uploads) {
            for (const upload of this.uploads[category]) {
                try {
                    const base64Data = await this.fileToBase64(upload.file);
                    processedFiles[category].push({
                        name: upload.file.name,
                        type: upload.file.type,
                        size: upload.file.size,
                        data: base64Data.split(',')[1] // Remove data:url prefix
                    });
                } catch (error) {
                    console.error(`Error processing file ${upload.file.name}:`, error);
                    throw new Error(`Failed to process ${upload.file.name}`);
                }
            }
        }

        return processedFiles;
    }

    // Convert file to base64
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    // Update upload summary UI
    updateUploadSummary() {
        const totalFiles = Object.values(this.uploads).reduce((sum, category) => sum + category.length, 0);
        const totalSizeFormatted = this.formatFileSize(this.totalSize);
        
        // You can update a summary element if needed
        const summaryElement = document.getElementById('uploadSummary');
        if (summaryElement) {
            summaryElement.textContent = `${totalFiles} files (${totalSizeFormatted})`;
        }

        // Update progress indicators
        this.updateProgressIndicator();
    }

    // Update progress indicator
    updateProgressIndicator() {
        const progress = (this.totalSize / this.config.MAX_TOTAL_SIZE) * 100;
        const progressElement = document.getElementById('fileUploadProgress');
        
        if (progressElement) {
            progressElement.style.width = `${Math.min(progress, 100)}%`;
            
            if (progress > 80) {
                progressElement.style.backgroundColor = 'var(--warning)';
            } else if (progress > 95) {
                progressElement.style.backgroundColor = 'var(--danger)';
            } else {
                progressElement.style.backgroundColor = 'var(--success)';
            }
        }
    }

    // Show upload errors
    showUploadErrors(errors) {
        const errorMessage = errors.slice(0, 3).join('\n');
        if (errors.length > 3) {
            errorMessage += `\n...and ${errors.length - 3} more errors`;
        }
        
        alert('Some files could not be uploaded:\n\n' + errorMessage);
    }

    // Utility methods
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    getCategoryFromUploadArea(uploadAreaId) {
        const mapping = {
            'photoIdUpload': 'photoId',
            'incomeVerificationUpload': 'incomeVerification'
        };
        return mapping[uploadAreaId] || 'additionalDocs';
    }

    getListIdFromUploadArea(uploadAreaId) {
        const mapping = {
            'photoIdUpload': 'photoIdList',
            'incomeVerificationUpload': 'incomeVerificationList'
        };
        return mapping[uploadAreaId] || '';
    }

    // Clear all uploads
    clearUploads() {
        this.uploads = {
            photoId: [],
            incomeVerification: [],
            petVaccinations: [],
            additionalDocs: []
        };
        this.totalSize = 0;
        
        // Clear UI
        const fileLists = document.querySelectorAll('.file-list');
        fileLists.forEach(list => {
            list.innerHTML = '';
        });
        
        this.updateUploadSummary();
    }

    // Get upload statistics
    getUploadStats() {
        const stats = {};
        let totalFiles = 0;
        let totalSize = 0;

        for (const category in this.uploads) {
            stats[category] = {
                count: this.uploads[category].length,
                size: this.uploads[category].reduce((sum, item) => sum + item.file.size, 0)
            };
            totalFiles += stats[category].count;
            totalSize += stats[category].size;
        }

        return {
            byCategory: stats,
            totalFiles: totalFiles,
            totalSize: totalSize,
            totalSizeFormatted: this.formatFileSize(totalSize)
        };
    }

    // Check if required files are uploaded
    validateRequiredFiles() {
        const errors = [];
        
        // Photo ID is required
        if (this.uploads.photoId.length === 0) {
            errors.push('Photo ID is required');
        }
        
        // Income verification is required
        if (this.uploads.incomeVerification.length === 0) {
            errors.push('Income verification is required');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }
}

// Global file upload handler instance
const FileUploader = new FileUploadHandler();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    FileUploader.initialize();
});