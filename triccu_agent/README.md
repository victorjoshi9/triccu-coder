# 🚀 TRICCU AGENT - Autonomous AI Software Engineer

## Overview
TRICCU is a fully autonomous AI agent that builds complete applications from natural language prompts. Features a premium glassmorphism UI with yellow/dark/white glowing gradients, 3D animations, and shadow effects.

## Features

### 🌐 Web UI (Flask Server)
- **Drag & Drop File Upload** - Upload code files, datasets, docs (.py, .js, .ts, .dart, .md, etc.)
- **Agent Training** - Train on your codebase patterns
- **Multi-Provider Support** - OpenAI, Claude, Qwen, Gemini, Copilot
- **Real-time Tasks** - View training/generation progress in sidebar
- **Analysis Dashboard** - See discovered patterns and recommendations
- **Config Editor** - Manage API keys and provider settings
- **Code Generation** - Generate new apps from prompts

### 💻 CLI Mode
- Run autonomously in terminal
- Interactive prompt interface
- Direct file generation

### 🎨 Premium UI/UX
- Glassmorphism design with backdrop blur
- Yellow (#FFD700) + Dark (#0a0a0f) + White gradient theme
- Animated 3D icons with rotation effects
- Glowing shadows and pulse animations
- Floating gradient orbs background
- Smooth transitions and hover effects
- Responsive layout (mobile-friendly)

## Installation

```bash
cd triccu_agent

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set your API keys (optional, can configure in UI)
export OPENAI_API_KEY="your-key-here"
export ANTHROPIC_API_KEY="your-key-here"
export GOOGLE_API_KEY="your-key-here"
```

## Usage

### Web UI (Recommended)
```bash
# Start the web server
python main.py

# Or explicitly
python main.py --web --host 127.0.0.1 --port 5000
```

The browser will automatically open at `http://127.0.0.1:5000`

### CLI Mode
```bash
python main.py --cli
```

## Workflow

1. **Upload Files** - Drag & drop your code files, datasets, or documentation
2. **Train Agent** - Click "Train Agent" to analyze and learn patterns
3. **View Analysis** - Check the Analysis tab for insights
4. **Generate Code** - Describe what you want to build
5. **Monitor Tasks** - Watch progress in the sidebar
6. **Download Result** - Get your generated application

## Supported File Types
- `.py` - Python
- `.js`, `.jsx` - JavaScript
- `.ts`, `.tsx` - TypeScript
- `.dart` - Dart/Flutter
- `.md` - Markdown
- `.json`, `.yaml`, `.yml` - Config files
- `.html`, `.css` - Web files
- `.txt` - Text files

## AI Providers
Configure in the UI or via environment variables:
- **OpenAI** (GPT-4o, GPT-4 Turbo)
- **Anthropic** (Claude 3 Opus, Sonnet)
- **Google** (Gemini Pro)
- **Qwen** (Alibaba)
- **GitHub Copilot**

## Project Structure
```
triccu_agent/
├── main.py              # Entry point (CLI/Web launcher)
├── app.py               # Flask web server & API
├── triccu_cli.py        # CLI agent implementation
├── requirements.txt     # Python dependencies
├── templates/
│   └── index.html       # Premium UI web interface
├── uploads/             # Uploaded files storage
├── logs/                # Agent logs
└── README.md            # This file
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Serve web UI |
| `/api/upload` | POST | Upload files for training |
| `/api/train` | POST | Start agent training |
| `/api/tasks` | GET | List all tasks |
| `/api/analysis` | GET | Get analysis results |
| `/api/config` | GET/PUT | Get/update configuration |
| `/api/generate` | POST | Generate code from prompt |
| `/api/files` | GET | List uploaded files |

## Customization

### Theme Colors
Edit CSS variables in `templates/index.html`:
```css
--primary-yellow: #FFD700;
--secondary-yellow: #FFA500;
--dark-bg: #0a0a0f;
--white-glow: rgba(255, 255, 255, 0.1);
```

### Add New AI Provider
Extend `app.py` with new provider integration in the train/generate functions.

## Troubleshooting

**Port already in use:**
```bash
python main.py --port 8080
```

**Dependencies fail:**
```bash
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall
```

**API errors:**
- Check API keys in Configuration tab
- Ensure internet connection
- Verify API quota/credits

## Roadmap

- [ ] Real LLM integration (currently simulated)
- [ ] Database persistence (SQLite/PostgreSQL)
- [ ] Multi-file project generation
- [ ] GitHub integration
- [ ] Docker deployment
- [ ] Plugin system for custom agents
- [ ] Team collaboration features

## License
MIT License - Build freely!

---

**Built with ❤️ by TRICCU** | Autonomous AI Engineering
