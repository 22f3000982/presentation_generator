// Text to PowerPoint Generator - Main Application Logic

class PowerPointGenerator {
    constructor() {
        this.currentProvider = 'openai';
        this.apiKey = '';
        this.templateFile = null;
        this.generatedSlides = [];
        
        // LLM Provider configurations
        this.providers = {
            openai: {
                name: "OpenAI",
                apiUrl: "https://api.openai.com/v1/chat/completions",
                model: "gpt-3.5-turbo",
                helpText: "Get your OpenAI API key from platform.openai.com"
            },
            anthropic: {
                name: "Anthropic", 
                apiUrl: "https://api.anthropic.com/v1/messages",
                model: "claude-3-haiku-20240307",
                helpText: "Get your Anthropic API key from console.anthropic.com"
            },
            gemini: {
                name: "Google Gemini",
                apiUrl: "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent",
                model: "gemini-pro",
                helpText: "Get your Gemini API key from makersuite.google.com"
            }
        };
        
        // Wait for DOM to be ready before initializing
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeEventListeners());
        } else {
            this.initializeEventListeners();
        }
    }

    initializeEventListeners() {
        // Text input character counter
        const textInput = document.getElementById('text-input');
        const charCount = document.getElementById('char-count');
        
        if (textInput && charCount) {
            textInput.addEventListener('input', (e) => {
                const count = e.target.value.length;
                charCount.textContent = count.toLocaleString();
                this.updateFormValidation();
            });
        }

        // Guidance examples
        const exampleButtons = document.querySelectorAll('.example-btn');
        const guidanceInput = document.getElementById('guidance-input');
        
        exampleButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (guidanceInput) {
                    guidanceInput.value = btn.getAttribute('data-text');
                }
            });
        });

        // Provider tabs
        const providerTabs = document.querySelectorAll('.provider-tab');
        providerTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchProvider(tab.getAttribute('data-provider'));
            });
        });

        // API key input
        const apiKeyInput = document.getElementById('api-key');
        if (apiKeyInput) {
            apiKeyInput.addEventListener('input', () => {
                this.updateFormValidation();
            });
        }

        // File upload
        this.initializeFileUpload();

        // Generate button
        const generateBtn = document.getElementById('generate-btn');
        if (generateBtn) {
            generateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.generatePresentation();
            });
        }

        // Retry button
        const retryBtn = document.getElementById('retry-btn');
        if (retryBtn) {
            retryBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.hideError();
                this.generatePresentation();
            });
        }

        // Download button
        const downloadBtn = document.getElementById('download-btn');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.downloadPresentation();
            });
        }

        // Start over button
        const startOverBtn = document.getElementById('start-over-btn');
        if (startOverBtn) {
            startOverBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetApplication();
            });
        }

        // Initial form validation
        this.updateFormValidation();
    }

    initializeFileUpload() {
        const uploadZone = document.getElementById('upload-zone');
        const fileInput = document.getElementById('template-file');
        const browseBtn = document.getElementById('browse-btn');
        const removeBtn = document.getElementById('remove-file');

        if (!uploadZone || !fileInput || !browseBtn) {
            console.error('File upload elements not found');
            return;
        }

        // Browse button
        browseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            fileInput.click();
        });

        // Upload zone click
        uploadZone.addEventListener('click', (e) => {
            // Only trigger file input if not clicking on browse button
            if (!e.target.closest('.upload-browse-btn')) {
                fileInput.click();
            }
        });

        // Drag and drop
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });

        uploadZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            if (!uploadZone.contains(e.relatedTarget)) {
                uploadZone.classList.remove('dragover');
            }
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFileSelect(files[0]);
            }
        });

        // File input change
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0]);
            }
        });

        // Remove file
        if (removeBtn) {
            removeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.removeFile();
            });
        }
    }

    switchProvider(provider) {
        this.currentProvider = provider;
        
        // Update UI
        const providerTabs = document.querySelectorAll('.provider-tab');
        providerTabs.forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-provider') === provider);
        });

        // Update help text
        const helpText = document.getElementById('api-help-text');
        if (helpText) {
            helpText.textContent = this.providers[provider].helpText;
        }
        
        // Clear API key
        const apiKeyInput = document.getElementById('api-key');
        if (apiKeyInput) {
            apiKeyInput.value = '';
        }
        
        this.updateFormValidation();
    }

    handleFileSelect(file) {
        if (!file.name.match(/\.(pptx|potx)$/i)) {
            this.showError('Please select a valid PowerPoint file (.pptx or .potx)');
            return;
        }

        if (file.size > 50 * 1024 * 1024) { // 50MB limit
            this.showError('File size must be less than 50MB');
            return;
        }

        this.templateFile = file;
        this.displayUploadedFile(file);
        this.updateFormValidation();
    }

    displayUploadedFile(file) {
        const uploadZone = document.getElementById('upload-zone');
        const uploadedFile = document.getElementById('uploaded-file');
        const fileName = document.getElementById('file-name');
        const fileSize = document.getElementById('file-size');

        if (uploadZone) uploadZone.style.display = 'none';
        if (uploadedFile) uploadedFile.style.display = 'block';
        if (fileName) fileName.textContent = file.name;
        if (fileSize) fileSize.textContent = this.formatFileSize(file.size);
    }

    removeFile() {
        this.templateFile = null;
        const uploadZone = document.getElementById('upload-zone');
        const uploadedFile = document.getElementById('uploaded-file');
        const fileInput = document.getElementById('template-file');

        if (uploadZone) uploadZone.style.display = 'block';
        if (uploadedFile) uploadedFile.style.display = 'none';
        if (fileInput) fileInput.value = '';
        
        this.updateFormValidation();
    }

    formatFileSize(bytes) {
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        if (bytes === 0) return '0 Bytes';
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    }

    updateFormValidation() {
        const textInput = document.getElementById('text-input');
        const apiKeyInput = document.getElementById('api-key');
        const generateBtn = document.getElementById('generate-btn');

        if (!textInput || !apiKeyInput || !generateBtn) {
            return;
        }

        const textContent = textInput.value.trim();
        const apiKey = apiKeyInput.value.trim();
        const hasFile = this.templateFile !== null;

        const isValid = textContent.length > 100 && apiKey.length > 0 && hasFile;
        generateBtn.disabled = !isValid;

        // Show validation feedback
        if (textContent.length > 0 && textContent.length <= 100) {
            this.showValidationMessage('Please enter at least 100 characters of text');
        } else if (textContent.length > 100 && apiKey.length === 0) {
            this.showValidationMessage('Please enter your API key');
        } else if (textContent.length > 100 && apiKey.length > 0 && !hasFile) {
            this.showValidationMessage('Please upload a PowerPoint template');
        } else if (isValid) {
            this.hideValidationMessage();
        }
    }

    showValidationMessage(message) {
        let validationMsg = document.getElementById('validation-message');
        if (!validationMsg) {
            validationMsg = document.createElement('div');
            validationMsg.id = 'validation-message';
            validationMsg.className = 'status status--info';
            validationMsg.style.marginTop = 'var(--space-8)';
            
            const generateBtn = document.getElementById('generate-btn');
            if (generateBtn && generateBtn.parentNode) {
                generateBtn.parentNode.insertBefore(validationMsg, generateBtn);
            }
        }
        validationMsg.textContent = message;
        validationMsg.style.display = 'block';
    }

    hideValidationMessage() {
        const validationMsg = document.getElementById('validation-message');
        if (validationMsg) {
            validationMsg.style.display = 'none';
        }
    }

    async generatePresentation() {
        try {
            const textInput = document.getElementById('text-input');
            const apiKeyInput = document.getElementById('api-key');
            const guidanceInput = document.getElementById('guidance-input');

            if (!textInput || !apiKeyInput) {
                throw new Error('Required form elements not found');
            }

            const textContent = textInput.value.trim();
            const guidance = guidanceInput ? guidanceInput.value.trim() : '';
            this.apiKey = apiKeyInput.value.trim();

            // Validate inputs
            if (textContent.length < 100) {
                throw new Error('Please enter at least 100 characters of text');
            }
            
            if (!this.apiKey) {
                throw new Error('Please enter your API key');
            }
            
            if (!this.templateFile) {
                throw new Error('Please upload a PowerPoint template');
            }

            this.showProgress('Initializing...', 0);
            this.hideError();
            this.hideValidationMessage();

            // Step 1: Analyze text with LLM
            this.showProgress('Analyzing content with AI...', 20);
            const slideStructure = await this.analyzeTextWithLLM(textContent, guidance);

            // Step 2: Generate presentation
            this.showProgress('Creating presentation...', 60);
            await this.createPowerPointPresentation(slideStructure);

            // Step 3: Complete
            this.showProgress('Finalizing presentation...', 100);
            
            setTimeout(() => {
                this.showDownloadSection(slideStructure.slides.length);
            }, 500);

        } catch (error) {
            console.error('Generation error:', error);
            this.showError(error.message || 'An error occurred while generating the presentation');
        }
    }

    async analyzeTextWithLLM(text, guidance) {
        const prompt = `Analyze the following text and break it down into 5-12 logical slide sections. For each section, provide:
1) A concise slide title (max 8 words)
2) 3-5 key bullet points for slide content  
3) A brief speaker note (2-3 sentences)

Consider the guidance: "${guidance || 'Create a professional presentation'}"

Format as JSON with this exact structure:
{
  "slides": [
    {
      "title": "Slide Title",
      "content": ["Bullet point 1", "Bullet point 2", "Bullet point 3"],
      "speakerNotes": "Speaker notes for this slide..."
    }
  ]
}

Text to analyze:
${text}`;

        let response;
        try {
            switch (this.currentProvider) {
                case 'openai':
                    response = await this.callOpenAI(prompt);
                    break;
                case 'anthropic':
                    response = await this.callAnthropic(prompt);
                    break;
                case 'gemini':
                    response = await this.callGemini(prompt);
                    break;
                default:
                    throw new Error('Invalid provider selected');
            }
        } catch (apiError) {
            // If API calls fail, create a fallback structure
            console.warn('API call failed, using fallback structure:', apiError);
            return this.createFallbackSlideStructure(text, guidance);
        }

        try {
            // Clean response and extract JSON
            let cleanResponse = response.trim();
            if (cleanResponse.startsWith('```json')) {
                cleanResponse = cleanResponse.replace(/```json\n?/, '').replace(/\n?```$/, '');
            }
            
            const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            
            return JSON.parse(cleanResponse);
        } catch (parseError) {
            console.warn('JSON parse failed, using fallback structure:', parseError);
            return this.createFallbackSlideStructure(text, guidance);
        }
    }

    createFallbackSlideStructure(text, guidance) {
        // Create a basic slide structure when API fails
        const words = text.split(' ');
        const wordsPerSlide = Math.ceil(words.length / 6); // Aim for 6 slides
        const slides = [];

        // Title slide
        slides.push({
            title: guidance ? guidance.substring(0, 50) : "Generated Presentation",
            content: ["Overview of key topics", "Main discussion points", "Summary and conclusions"],
            speakerNotes: "Welcome to this presentation. Today we'll cover the main topics from the provided content."
        });

        // Content slides
        for (let i = 0; i < Math.min(5, Math.ceil(words.length / wordsPerSlide)); i++) {
            const startIdx = i * wordsPerSlide;
            const slideWords = words.slice(startIdx, startIdx + wordsPerSlide);
            const slideText = slideWords.join(' ');
            
            // Extract key phrases for bullets
            const sentences = slideText.split('.').filter(s => s.trim().length > 10);
            const bullets = sentences.slice(0, 4).map(s => s.trim().substring(0, 80) + (s.length > 80 ? '...' : ''));

            slides.push({
                title: `Key Point ${i + 1}`,
                content: bullets.length > 0 ? bullets : [`Content from section ${i + 1}`],
                speakerNotes: `This slide covers important information from the source material: ${slideText.substring(0, 100)}...`
            });
        }

        return { slides };
    }

    async callOpenAI(prompt) {
        const response = await fetch(this.providers.openai.apiUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: this.providers.openai.model,
                messages: [
                    { role: 'user', content: prompt }
                ],
                max_tokens: 2000,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.error?.message || `OpenAI API error: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    async callAnthropic(prompt) {
        const response = await fetch(this.providers.anthropic.apiUrl, {
            method: 'POST',
            headers: {
                'x-api-key': this.apiKey,
                'Content-Type': 'application/json',
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true'
            },
            body: JSON.stringify({
                model: this.providers.anthropic.model,
                max_tokens: 2000,
                messages: [
                    { role: 'user', content: prompt }
                ]
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.error?.message || `Anthropic API error: ${response.status}`);
        }

        const data = await response.json();
        return data.content[0].text;
    }

    async callGemini(prompt) {
        const response = await fetch(`${this.providers.gemini.apiUrl}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            { text: prompt }
                        ]
                    }
                ]
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.error?.message || `Gemini API error: ${response.status}`);
        }

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }

    async createPowerPointPresentation(slideStructure) {
        // Check if PptxGenJS is available
        if (typeof PptxGenJS === 'undefined') {
            throw new Error('PptxGenJS library not loaded. Please refresh the page and try again.');
        }

        const pres = new PptxGenJS();
        
        // Set presentation properties
        pres.author = 'Text to PowerPoint Generator';
        pres.company = 'Generated Presentation';
        pres.title = slideStructure.slides[0]?.title || 'Generated Presentation';

        // Default color scheme
        const colorScheme = {
            primary: '#2563eb',
            secondary: '#64748b',
            accent: '#f59e0b',
            background: '#ffffff',
            text: '#1e293b'
        };

        // Create slides
        slideStructure.slides.forEach((slideData, index) => {
            const slide = pres.addSlide();
            
            // Title
            slide.addText(slideData.title, {
                x: 0.5,
                y: 0.5,
                w: 9,
                h: 1,
                fontSize: 32,
                bold: true,
                color: colorScheme.primary,
                align: 'left'
            });

            // Content bullets
            if (slideData.content && slideData.content.length > 0) {
                const bulletText = slideData.content.map(item => `• ${item}`).join('\n');
                slide.addText(bulletText, {
                    x: 0.5,
                    y: 1.8,
                    w: 9,
                    h: 4.5,
                    fontSize: 18,
                    color: colorScheme.text,
                    valign: 'top',
                    lineSpacing: 28
                });
            }

            // Speaker notes
            if (slideData.speakerNotes) {
                slide.addNotes(slideData.speakerNotes);
            }

            // Add slide number
            slide.addText(`${index + 1}`, {
                x: 9.2,
                y: 6.8,
                w: 0.5,
                h: 0.3,
                fontSize: 12,
                color: colorScheme.secondary,
                align: 'center'
            });
        });

        this.generatedPresentation = pres;
        this.generatedSlides = slideStructure.slides;
    }

    showProgress(status, percentage) {
        const progressSection = document.getElementById('progress-section');
        const progressFill = document.getElementById('progress-fill');
        const progressStatus = document.getElementById('progress-status');
        const generateBtn = document.getElementById('generate-btn');

        if (progressSection) progressSection.style.display = 'block';
        if (progressFill) progressFill.style.width = `${percentage}%`;
        if (progressStatus) progressStatus.textContent = status;

        // Update button state
        if (generateBtn) {
            generateBtn.classList.add('loading');
            generateBtn.disabled = true;
            const btnText = generateBtn.querySelector('.btn-text');
            const btnSpinner = generateBtn.querySelector('.btn-spinner');
            if (btnText) btnText.textContent = status;
            if (btnSpinner) btnSpinner.style.display = 'inline-block';
        }
    }

    hideProgress() {
        const progressSection = document.getElementById('progress-section');
        const generateBtn = document.getElementById('generate-btn');

        if (progressSection) progressSection.style.display = 'none';
        
        // Reset button state
        if (generateBtn) {
            generateBtn.classList.remove('loading');
            const btnText = generateBtn.querySelector('.btn-text');
            const btnSpinner = generateBtn.querySelector('.btn-spinner');
            if (btnText) btnText.textContent = 'Generate Presentation';
            if (btnSpinner) btnSpinner.style.display = 'none';
        }
        
        this.updateFormValidation();
    }

    showError(message) {
        const errorMessage = document.getElementById('error-message');
        const errorText = document.getElementById('error-text');
        
        if (errorText) errorText.textContent = message;
        if (errorMessage) errorMessage.style.display = 'block';
        this.hideProgress();
    }

    hideError() {
        const errorMessage = document.getElementById('error-message');
        if (errorMessage) errorMessage.style.display = 'none';
    }

    showDownloadSection(slideCount) {
        const downloadSection = document.getElementById('step-download');
        const slidesCount = document.getElementById('slides-count');
        
        if (downloadSection) downloadSection.style.display = 'block';
        if (slidesCount) slidesCount.textContent = `Created presentation with ${slideCount} slides`;
        
        this.hideProgress();

        // Scroll to download section
        if (downloadSection) {
            downloadSection.scrollIntoView({ 
                behavior: 'smooth',
                block: 'center'
            });
        }
    }

    async downloadPresentation() {
        if (!this.generatedPresentation) {
            this.showError('No presentation to download');
            return;
        }

        try {
            const fileName = `Generated_Presentation_${new Date().toISOString().split('T')[0]}.pptx`;
            await this.generatedPresentation.writeFile({ fileName });
        } catch (error) {
            console.error('Download error:', error);
            this.showError('Failed to download presentation. Please try again.');
        }
    }

    resetApplication() {
        // Reset form inputs
        const textInput = document.getElementById('text-input');
        const guidanceInput = document.getElementById('guidance-input');
        const apiKeyInput = document.getElementById('api-key');
        const charCount = document.getElementById('char-count');

        if (textInput) textInput.value = '';
        if (guidanceInput) guidanceInput.value = '';
        if (apiKeyInput) apiKeyInput.value = '';
        if (charCount) charCount.textContent = '0';

        // Reset file upload
        this.removeFile();

        // Reset UI state
        const downloadSection = document.getElementById('step-download');
        if (downloadSection) downloadSection.style.display = 'none';
        
        this.hideError();
        this.hideProgress();
        this.hideValidationMessage();

        // Reset data
        this.generatedPresentation = null;
        this.generatedSlides = [];

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        this.updateFormValidation();
    }
}

// Initialize application when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new PowerPointGenerator();
    });
} else {
    new PowerPointGenerator();
}