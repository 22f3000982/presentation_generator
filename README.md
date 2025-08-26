# Text to PowerPoint Generator

A web-based application that transforms your text content into professionally styled presentations using AI. Simply input your text, choose your preferred AI provider, and generate presentation slides automatically.

![Text to PowerPoint Generator](https://img.shields.io/badge/Status-Active-brightgreen)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## ✨ Features

- **AI-Powered Generation**: Convert any text content into structured presentation slides
- **Multiple AI Providers**: Support for OpenAI, Anthropic Claude, and Google Gemini
- **Customizable Guidance**: Provide specific instructions for presentation style (investor pitch, technical training, etc.)
- **Template Support**: Upload custom PowerPoint templates for consistent branding
- **Real-time Preview**: View generated slides before downloading
- **Character Counter**: Track input length with real-time character counting
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Professional Styling**: Modern, clean interface with intuitive navigation

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, or Edge)
- API key from one of the supported AI providers:
  - [OpenAI API Key](https://platform.openai.com)
  - [Anthropic API Key](https://console.anthropic.com)
  - [Google Gemini API Key](https://makersuite.google.com)

### Installation

1. Clone or download this repository:
   ```bash
   git clone https://github.com/yourusername/presentation-generator.git
   ```

2. Navigate to the project directory:
   ```bash
   cd presentation-generator
   ```

3. Open `index.html` in your web browser or serve it using a local web server:
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Using Node.js (with http-server)
   npx http-server
   ```

4. Access the application at `http://localhost:8000` (or your chosen port)

## 🎯 How to Use

### Step 1: Input Your Content
- Paste your text, markdown, or prose into the main text area
- This can be research papers, meeting notes, product descriptions, or any long-form content
- The character counter will help you track input length

### Step 2: Add Presentation Guidance (Optional)
- Provide specific instructions for how you want your presentation structured
- Examples:
  - "Turn into an investor pitch deck"
  - "Create a technical training presentation"
  - "Make it suitable for executive summary"

### Step 3: Choose Your AI Provider
- Select from three supported providers:
  - **OpenAI** (GPT-3.5-turbo)
  - **Anthropic** (Claude-3-haiku)
  - **Google Gemini** (gemini-pro)

### Step 4: Configure API Settings
- Enter your API key for the selected provider
- Optionally upload a custom PowerPoint template

### Step 5: Generate Your Presentation
- Click "Generate Presentation" to process your content
- Review the generated slides in the preview section
- Download your presentation when satisfied

## 🛠️ Technical Details

### Project Structure
```
presentation-generator/
├── index.html          # Main HTML file
├── style.css          # Stylesheet with modern design system
├── app.js             # Core JavaScript application logic
└── README.md          # This file
```

### Key Components

- **PowerPointGenerator Class**: Main application logic handling AI provider integration
- **Provider Management**: Supports multiple AI providers with easy switching
- **Template System**: Custom template upload and processing
- **Responsive Design**: Mobile-first CSS with modern design tokens
- **Error Handling**: Comprehensive error states and retry mechanisms

### AI Providers Configuration

The application supports three major AI providers:

| Provider | Model | API Endpoint |
|----------|-------|--------------|
| OpenAI | gpt-3.5-turbo | `https://api.openai.com/v1/chat/completions` |
| Anthropic | claude-3-haiku-20240307 | `https://api.anthropic.com/v1/messages` |
| Google Gemini | gemini-pro | `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent` |

## 🎨 Design System

The application uses a comprehensive design system with:
- **Color Tokens**: Semantic color variables for consistent theming
- **Typography**: Responsive font scaling and professional typography
- **Component System**: Reusable UI components with consistent styling
- **Dark/Light Mode**: Support for both light and dark themes

## 🔒 Privacy & Security

- **API Keys**: All API keys are handled client-side and never stored on servers
- **Local Processing**: Text processing happens in your browser
- **No Data Storage**: No user content is saved or transmitted except to your chosen AI provider

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Design inspired by modern web application patterns
- AI integration powered by OpenAI, Anthropic, and Google
- Built with vanilla HTML, CSS, and JavaScript for maximum compatibility

## 📞 Support

If you encounter any issues or have questions:

1. Check the browser console for error messages
2. Verify your API key is correct and has sufficient credits
3. Ensure you have a stable internet connection
4. Try switching to a different AI provider

---

**Made with ❤️ for creating better presentations faster**
