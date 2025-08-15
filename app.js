// Survey Application JavaScript

// Global variables
let currentSection = 0;
let totalSections = 5;
let surveyData = {};

// Survey questions mapping for results display
const questionTitles = {
    q1: "Главные «пожиратели времени»",
    q2: "Пример задачи для автоматизации",
    q3: "Другой вариант",
    q4: "Главный результат от обучения",
    q5: "Текущий уровень работы с ИИ",
    q6: "Интересующие технологии",
    q7: "Желаемые навыки",
    q8: "Препятствия для применения ИИ",
    q9: "Конкретный навык для практики",
    q10: "Готовность к изменениям",
    q11: "Email для материалов"
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeSurvey();
    setupFormValidation();
});

// Initialize survey state
function initializeSurvey() {
    updateProgress();
    
    // Set up form submission handler
    const form = document.getElementById('surveyForm');
    if (form) {
        form.addEventListener('submit', handleSurveySubmission);
    }
    
    // Update total steps display
    const totalStepsElement = document.getElementById('totalSteps');
    if (totalStepsElement) {
        totalStepsElement.textContent = totalSections;
    }
}

// Start the survey
function startSurvey() {
    console.log('Starting survey...');
    
    const welcomeScreen = document.getElementById('welcomeScreen');
    const surveyForm = document.getElementById('surveyForm');
    
    if (welcomeScreen) {
        welcomeScreen.classList.add('hidden');
    }
    
    if (surveyForm) {
        surveyForm.classList.remove('hidden');
    }
    
    currentSection = 1;
    showSection(currentSection);
    updateProgress();
    updateNavigationButtons();
}

// Show specific section
function showSection(sectionNumber) {
    console.log('Showing section:', sectionNumber);
    
    // Hide all sections
    const sections = document.querySelectorAll('.survey-section');
    sections.forEach(section => {
        section.classList.add('hidden');
    });
    
    // Show target section
    const targetSection = document.querySelector(`[data-section="${sectionNumber}"]`);
    if (targetSection) {
        targetSection.classList.remove('hidden');
        targetSection.classList.add('fade-in');
        
        // Remove animation class after animation completes
        setTimeout(() => {
            targetSection.classList.remove('fade-in');
        }, 250);
    } else {
        console.error('Section not found:', sectionNumber);
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Update progress bar
function updateProgress() {
    const progress = (currentSection / totalSections) * 100;
    const progressFill = document.getElementById('progressFill');
    const currentStepElement = document.getElementById('currentStep');
    
    if (progressFill) {
        progressFill.style.width = `${progress}%`;
    }
    
    if (currentStepElement) {
        currentStepElement.textContent = currentSection;
    }
}

// Update navigation buttons
function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    // Previous button
    if (prevBtn) {
        prevBtn.disabled = currentSection <= 1;
    }
    
    // Next/Submit buttons
    if (currentSection >= totalSections) {
        if (nextBtn) nextBtn.classList.add('hidden');
        if (submitBtn) submitBtn.classList.remove('hidden');
    } else {
        if (nextBtn) nextBtn.classList.remove('hidden');
        if (submitBtn) submitBtn.classList.add('hidden');
    }
}

// Move to next section
function nextSection() {
    if (validateCurrentSection()) {
        collectSectionData();
        
        if (currentSection < totalSections) {
            currentSection++;
            showSection(currentSection);
            updateProgress();
            updateNavigationButtons();
        }
    }
}

// Move to previous section
function previousSection() {
    if (currentSection > 1) {
        currentSection--;
        showSection(currentSection);
        updateProgress();
        updateNavigationButtons();
    }
}

// Validate current section
function validateCurrentSection() {
    const currentSectionElement = document.querySelector(`[data-section="${currentSection}"]`);
    if (!currentSectionElement) {
        console.error('Current section element not found:', currentSection);
        return false;
    }
    
    let isValid = true;
    
    // Clear previous error states
    clearValidationErrors(currentSectionElement);
    
    // Validate checkbox/radio groups with data-question attribute
    const questionGroups = currentSectionElement.querySelectorAll('[data-question]');
    questionGroups.forEach(group => {
        const questionId = group.getAttribute('data-question');
        const inputs = group.querySelectorAll('input');
        const checkedInputs = group.querySelectorAll('input:checked');
        
        // Check if this is a required question based on the question ID
        const isRequired = isQuestionRequired(questionId);
        
        if (isRequired && checkedInputs.length === 0) {
            showValidationError(questionId, 'Пожалуйста, выберите один или несколько вариантов');
            group.classList.add('error');
            isValid = false;
        } else {
            group.classList.remove('error');
            if (checkedInputs.length > 0) {
                group.classList.add('valid');
            }
        }
    });
    
    // Validate required text inputs and textareas
    const requiredFields = currentSectionElement.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        const value = field.value.trim();
        const questionId = field.name;
        
        if (!value) {
            showValidationError(questionId, 'Это поле обязательно для заполнения');
            field.classList.add('error');
            isValid = false;
        } else if (field.type === 'email' && value && !isValidEmail(value)) {
            showValidationError(questionId, 'Пожалуйста, введите корректный email адрес');
            field.classList.add('error');
            isValid = false;
        } else {
            field.classList.remove('error');
            field.classList.add('valid');
        }
    });
    
    return isValid;
}

// Check if a question is required based on the survey data
function isQuestionRequired(questionId) {
    const requiredQuestions = ['q1', 'q2', 'q4', 'q5', 'q7', 'q8', 'q9', 'q10'];
    return requiredQuestions.includes(questionId);
}

// Clear validation errors
function clearValidationErrors(section) {
    const errorElements = section.querySelectorAll('.validation-error');
    errorElements.forEach(error => {
        error.classList.remove('show');
        error.textContent = '';
    });
    
    const errorFields = section.querySelectorAll('.error');
    errorFields.forEach(field => field.classList.remove('error'));
}

// Show validation error
function showValidationError(questionId, message) {
    const errorElement = document.getElementById(`${questionId}-error`);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

// Validate email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Collect data from current section
function collectSectionData() {
    const currentSectionElement = document.querySelector(`[data-section="${currentSection}"]`);
    if (!currentSectionElement) return;
    
    const inputs = currentSectionElement.querySelectorAll('input, textarea, select');
    
    inputs.forEach(input => {
        if (input.type === 'checkbox') {
            if (!surveyData[input.name]) {
                surveyData[input.name] = [];
            }
            
            if (input.checked && !surveyData[input.name].includes(input.value)) {
                surveyData[input.name].push(input.value);
            } else if (!input.checked) {
                surveyData[input.name] = surveyData[input.name].filter(val => val !== input.value);
            }
        } else if (input.type === 'radio') {
            if (input.checked) {
                surveyData[input.name] = input.value;
            }
        } else {
            surveyData[input.name] = input.value.trim();
        }
    });
    
    console.log('Collected data:', surveyData);
}

// Handle survey submission
function handleSurveySubmission(event) {
    event.preventDefault();
    console.log('Handling survey submission...');
    
    if (validateCurrentSection()) {
        collectSectionData();
        submitSurvey();
    }
}

// Submit survey
function submitSurvey() {
    console.log('Submitting survey...');
    
    // Show loading state
    const submitBtn = document.getElementById('submitBtn');
    if (submitBtn) {
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Отправка...';
        submitBtn.disabled = true;
        
        // Simulate submission delay
        setTimeout(() => {
            // Hide survey form
            const surveyForm = document.getElementById('surveyForm');
            if (surveyForm) {
                surveyForm.classList.add('hidden');
            }
            
            // Display results
            displayResults();
            
            // Show thank you screen
            const thankYouScreen = document.getElementById('thankYouScreen');
            if (thankYouScreen) {
                thankYouScreen.classList.remove('hidden');
            }
            
            // Reset button
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            // Update progress to 100%
            const progressFill = document.getElementById('progressFill');
            if (progressFill) {
                progressFill.style.width = '100%';
            }
            
            const currentStepElement = document.getElementById('currentStep');
            if (currentStepElement) {
                currentStepElement.textContent = totalSections;
            }
        }, 1000);
    }
}

// Display survey results
function displayResults() {
    const resultsContainer = document.getElementById('surveyResults');
    if (!resultsContainer) return;
    
    resultsContainer.innerHTML = '';
    
    // Filter out empty responses
    const filteredData = Object.entries(surveyData).filter(([key, value]) => {
        if (Array.isArray(value)) {
            return value.length > 0;
        }
        return value && value.trim() !== '';
    });
    
    filteredData.forEach(([questionId, answer]) => {
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        const title = document.createElement('div');
        title.className = 'result-title';
        title.textContent = questionTitles[questionId] || questionId;
        
        const value = document.createElement('div');
        value.className = 'result-value';
        
        if (Array.isArray(answer)) {
            // Multiple choice answers
            const list = document.createElement('ul');
            list.className = 'result-list';
            
            answer.forEach(item => {
                const listItem = document.createElement('li');
                listItem.textContent = item;
                list.appendChild(listItem);
            });
            
            value.appendChild(list);
        } else {
            // Single answers
            value.textContent = answer;
        }
        
        resultItem.appendChild(title);
        resultItem.appendChild(value);
        resultsContainer.appendChild(resultItem);
    });
}

// Setup form validation for real-time feedback
function setupFormValidation() {
    // Add listeners for checkboxes and radios
    document.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach(input => {
        input.addEventListener('change', function() {
            const group = this.closest('[data-question]');
            if (group) {
                const checkedInputs = group.querySelectorAll('input:checked');
                if (checkedInputs.length > 0) {
                    group.classList.remove('error');
                    group.classList.add('valid');
                    hideValidationError(group.getAttribute('data-question'));
                }
            }
        });
    });
    
    // Add listeners for text inputs and textareas
    document.querySelectorAll('input[type="text"], input[type="email"], textarea').forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required')) {
                const value = this.value.trim();
                
                if (value) {
                    if (this.type === 'email' && !isValidEmail(value)) {
                        this.classList.add('error');
                        showValidationError(this.name, 'Пожалуйста, введите корректный email адрес');
                    } else {
                        this.classList.remove('error');
                        this.classList.add('valid');
                        hideValidationError(this.name);
                    }
                } else {
                    this.classList.add('error');
                    showValidationError(this.name, 'Это поле обязательно для заполнения');
                }
            }
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                const value = this.value.trim();
                if (value) {
                    if (this.type === 'email' && isValidEmail(value)) {
                        this.classList.remove('error');
                        this.classList.add('valid');
                        hideValidationError(this.name);
                    } else if (this.type !== 'email') {
                        this.classList.remove('error');
                        this.classList.add('valid');
                        hideValidationError(this.name);
                    }
                }
            }
        });
    });
}

// Hide validation error
function hideValidationError(questionId) {
    const errorElement = document.getElementById(`${questionId}-error`);
    if (errorElement) {
        errorElement.classList.remove('show');
        errorElement.textContent = '';
    }
}

// Keyboard navigation support
document.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' && event.ctrlKey) {
        // Ctrl+Enter to go to next section
        if (currentSection > 0 && currentSection < totalSections) {
            nextSection();
        } else if (currentSection === totalSections) {
            // Submit survey
            const form = document.getElementById('surveyForm');
            if (form && !form.classList.contains('hidden')) {
                form.dispatchEvent(new Event('submit'));
            }
        }
    }
});

// Prevent accidental page refresh
window.addEventListener('beforeunload', function(event) {
    if (currentSection > 0 && currentSection <= totalSections && Object.keys(surveyData).length > 0) {
        const message = 'У вас есть несохранённые изменения. Вы уверены, что хотите покинуть страницу?';
        event.returnValue = message;
        return message;
    }
});

// Utility function to check if survey is in progress
function isSurveyInProgress() {
    return currentSection > 0 && currentSection <= totalSections && Object.keys(surveyData).length > 0;
}

// Auto-save functionality (optional)
function autoSaveSurveyData() {
    if (isSurveyInProgress()) {
        // This would typically save to localStorage or send to server
        // For this implementation, we'll just update the in-memory data
        const currentSectionElement = document.querySelector(`[data-section="${currentSection}"]`);
        if (currentSectionElement) {
            collectSectionData();
        }
    }
}

// Set up periodic auto-save (every 30 seconds)
setInterval(autoSaveSurveyData, 30000);

// Expose global functions for HTML onclick handlers
window.startSurvey = startSurvey;
window.nextSection = nextSection;
window.previousSection = previousSection;