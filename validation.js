// ============================================================
// FORM VALIDATION UTILITIES
// ============================================================

class FormValidation {
    constructor() {
        this.validationRules = {
            email: {
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address'
            },
            phone: {
                pattern: /^\(\d{3}\) \d{3}-\d{4}$/,
                message: 'Please enter a valid phone number (XXX) XXX-XXXX'
            },
            ssn: {
                pattern: /^\d{3}-\d{2}-\d{4}$/,
                message: 'Please enter a valid SSN (XXX-XX-XXXX)'
            },
            zip: {
                pattern: /^\d{5}(-\d{4})?$/,
                message: 'Please enter a valid ZIP code'
            },
            date: {
                validator: (value) => !isNaN(new Date(value).getTime()),
                message: 'Please enter a valid date'
            },
            required: {
                validator: (value) => value.trim().length > 0,
                message: 'This field is required'
            },
            minLength: (min) => ({
                validator: (value) => value.length >= min,
                message: `Must be at least ${min} characters`
            }),
            maxLength: (max) => ({
                validator: (value) => value.length <= max,
                message: `Must be no more than ${max} characters`
            }),
            number: {
                validator: (value) => !isNaN(parseFloat(value)) && isFinite(value),
                message: 'Please enter a valid number'
            },
            minValue: (min) => ({
                validator: (value) => parseFloat(value) >= min,
                message: `Must be at least ${min}`
            }),
            maxValue: (max) => ({
                validator: (value) => parseFloat(value) <= max,
                message: `Must be no more than ${max}`
            })
        };
    }

    // Field-specific validation methods
    validateEmail(email) {
        return this.validationRules.email.pattern.test(email);
    }

    validatePhone(phone) {
        const digits = phone.replace(/\D/g, '');
        return digits.length === 10;
    }

    validateSSN(ssn) {
        return this.validationRules.ssn.pattern.test(ssn);
    }

    validateZip(zip) {
        return this.validationRules.zip.pattern.test(zip);
    }

    validateDate(date) {
        return this.validationRules.date.validator(date);
    }

    validateRequired(value) {
        return this.validationRules.required.validator(value);
    }

    validateNumber(value) {
        return this.validationRules.number.validator(value);
    }

    // Comprehensive field validation
    validateField(field) {
        const value = field.value.trim();
        const type = field.type;
        const validations = [];

        // Required validation
        if (field.required) {
            validations.push(this.validationRules.required);
        }

        // Type-specific validation
        switch (type) {
            case 'email':
                validations.push(this.validationRules.email);
                break;
            case 'tel':
                validations.push(this.validationRules.phone);
                break;
            case 'number':
                validations.push(this.validationRules.number);
                break;
            case 'date':
                validations.push(this.validationRules.date);
                break;
            default:
                // Custom validation based on field ID
                if (field.id === 'ssn') {
                    validations.push(this.validationRules.ssn);
                }
                if (field.id === 'currentZip' || field.id.includes('Zip')) {
                    validations.push(this.validationRules.zip);
                }
                break;
        }

        // Min/Max validation
        if (field.min) {
            validations.push(this.validationRules.minValue(parseFloat(field.min)));
        }
        if (field.max) {
            validations.push(this.validationRules.maxValue(parseFloat(field.max)));
        }
        if (field.minLength) {
            validations.push(this.validationRules.minLength(parseInt(field.minLength)));
        }
        if (field.maxLength) {
            validations.push(this.validationRules.maxLength(parseInt(field.maxLength)));
        }

        // Run all validations
        for (const validation of validations) {
            const validator = validation.validator || validation.pattern?.test.bind(validation.pattern);
            if (validator && !validator(value)) {
                return {
                    isValid: false,
                    message: validation.message
                };
            }
        }

        return { isValid: true };
    }

    // Form section validation
    validateSection(sectionNumber) {
        const requiredFields = this.getRequiredFieldsForSection(sectionNumber);
        const results = {
            isValid: true,
            errors: []
        };

        requiredFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                const validation = this.validateField(field);
                if (!validation.isValid) {
                    results.isValid = false;
                    results.errors.push({
                        field: fieldId,
                        message: validation.message
                    });
                }
            }
        });

        return results;
    }

    // Get required fields for each section
    getRequiredFieldsForSection(sectionNumber) {
        const requiredFields = {
            1: ['propertyAddress', 'moveInDate', 'leaseTerm', 'propertySource', 'fullName', 'dob', 'ssn', 'dlNumber', 'dlState', 'phone', 'email'],
            2: ['numOccupants', 'occupantsList', 'currentAddress', 'currentCity', 'currentState', 'currentZip', 'currentLandlord', 'currentLandlordContact', 'currentResidenceDates', 'currentRent', 'currentReasonLeaving'],
            3: ['employerName', 'employerAddress', 'position', 'supervisorName', 'supervisorContact', 'employmentStart', 'income'],
            4: ['backgroundCheckSignature', 'backgroundCheckDate', 'reference1Name', 'reference1Relationship', 'reference1Phone', 'reference1YearsKnown', 'emergencyName', 'emergencyRelationship', 'emergencyPhone'],
            5: ['applicantSignature', 'signatureDate', 'feeAcknowledged']
        };

        return requiredFields[sectionNumber] || [];
    }

    // Real-time validation feedback
    setupRealTimeValidation() {
        // Email validation
        const emailFields = document.querySelectorAll('input[type="email"]');
        emailFields.forEach(field => {
            field.addEventListener('blur', () => {
                this.validateFieldInRealTime(field);
            });
        });

        // Phone validation
        const phoneFields = document.querySelectorAll('input[type="tel"]');
        phoneFields.forEach(field => {
            field.addEventListener('blur', () => {
                this.validateFieldInRealTime(field);
            });
        });

        // SSN validation
        const ssnField = document.getElementById('ssn');
        if (ssnField) {
            ssnField.addEventListener('blur', () => {
                this.validateFieldInRealTime(ssnField);
            });
        }

        // Date validation
        const dateFields = document.querySelectorAll('input[type="date"]');
        dateFields.forEach(field => {
            field.addEventListener('blur', () => {
                this.validateFieldInRealTime(field);
            });
        });

        // Number validation
        const numberFields = document.querySelectorAll('input[type="number"]');
        numberFields.forEach(field => {
            field.addEventListener('blur', () => {
                this.validateFieldInRealTime(field);
            });
        });
    }

    validateFieldInRealTime(field) {
        const validation = this.validateField(field);
        const errorElement = document.getElementById(`${field.id}Error`);
        const validationElement = document.getElementById(`${field.id}Validation`);

        if (errorElement) {
            errorElement.style.display = validation.isValid ? 'none' : 'block';
            errorElement.textContent = validation.message || '';
        }

        if (validationElement) {
            if (field.value.trim() === '') {
                validationElement.style.display = 'none';
            } else {
                validationElement.style.display = 'block';
                validationElement.textContent = validation.isValid ? '✓ Valid' : '✗ ' + validation.message;
                validationElement.className = `validation-feedback ${validation.isValid ? 'valid' : 'invalid'}`;
            }
        }

        field.classList.toggle('error', !validation.isValid);
        
        return validation.isValid;
    }

    // Cross-field validation
    validateIncomeRentRatio(income, rent) {
        const monthlyIncome = parseFloat(income) || 0;
        const monthlyRent = parseFloat(rent) || 0;
        
        if (monthlyIncome === 0 || monthlyRent === 0) return { isValid: true };
        
        const ratio = (monthlyRent / monthlyIncome) * 100;
        
        if (ratio > 40) {
            return {
                isValid: false,
                message: `Income-to-rent ratio is ${ratio.toFixed(1)}%. Ideally should be below 40%.`
            };
        }
        
        if (ratio > 30) {
            return {
                isValid: true,
                message: `Income-to-rent ratio is ${ratio.toFixed(1)}%. This is acceptable but higher than ideal.`
            };
        }
        
        return {
            isValid: true,
            message: `Income-to-rent ratio is ${ratio.toFixed(1)}%. This is excellent!`
        };
    }

    // File validation
    validateFile(file, allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'], maxSize = 10 * 1024 * 1024) {
        const errors = [];

        // Type validation
        if (!allowedTypes.includes(file.type)) {
            errors.push(`File type not supported. Allowed types: ${allowedTypes.join(', ')}`);
        }

        // Size validation
        if (file.size > maxSize) {
            errors.push(`File too large. Maximum size: ${this.formatFileSize(maxSize)}`);
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Bulk validation for form submission
    validateEntireForm(formData) {
        const errors = [];

        // Validate each section
        for (let sectionNum = 1; sectionNum <= 5; sectionNum++) {
            const sectionValidation = this.validateSection(sectionNum);
            if (!sectionValidation.isValid) {
                errors.push(...sectionValidation.errors.map(error => ({
                    section: sectionNum,
                    ...error
                })));
            }
        }

        // Cross-field validations
        const income = parseFloat(formData.section3.income) || 0;
        const rent = parseFloat(formData.section2.currentRent) || 0;
        const incomeRatioValidation = this.validateIncomeRentRatio(income, rent);
        
        if (!incomeRatioValidation.isValid) {
            errors.push({
                section: 3,
                field: 'income',
                message: incomeRatioValidation.message
            });
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    // Show validation summary
    showValidationSummary(errors) {
        if (errors.length === 0) return;

        const summary = errors.map(error => 
            `Section ${error.section}: ${error.field} - ${error.message}`
        ).join('\n');

        alert('Please fix the following errors:\n\n' + summary);
    }

    // Clear all validation states
    clearValidation() {
        // Clear error messages
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(element => {
            element.style.display = 'none';
        });

        // Clear validation feedback
        const validationElements = document.querySelectorAll('.validation-feedback');
        validationElements.forEach(element => {
            element.style.display = 'none';
        });

        // Remove error classes
        const errorFields = document.querySelectorAll('.error');
        errorFields.forEach(field => {
            field.classList.remove('error');
        });
    }
}

// Global validation instance
const FormValidator = new FormValidation();

// Initialize real-time validation when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    FormValidator.setupRealTimeValidation();
});