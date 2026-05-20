"""
TRICCU Web Server - Flask Backend with AI Agent Integration
Supports: OpenAI, Claude, Qwen, Copilot, Gemini
"""
import os
import json
import time
import threading
from pathlib import Path
from datetime import datetime
from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename

app = Flask(__name__, static_folder='static', template_folder='templates')
CORS(app)

def create_app():
    """Factory function for app creation."""
    return app

# Configuration
UPLOAD_FOLDER = Path('uploads')
LOGS_FOLDER = Path('logs')
ALLOWED_EXTENSIONS = {'py', 'js', 'dart', 'ts', 'jsx', 'tsx', 'md', 'json', 'yaml', 'yml', 'txt', 'html', 'css'}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB

app.config['UPLOAD_FOLDER'] = str(UPLOAD_FOLDER)
app.config['LOGS_FOLDER'] = str(LOGS_FOLDER)
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# Ensure directories exist
UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
LOGS_FOLDER.mkdir(parents=True, exist_ok=True)

# In-memory storage (use database in production)
agent_state = {
    'trained_files': [],
    'tasks': [],
    'analysis_results': [],
    'config': {
        'provider': 'openai',
        'model': 'gpt-4o',
        'api_keys': {
            'openai': '',
            'anthropic': '',
            'google': '',
            'qwen': ''
        }
    }
}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def analyze_file(filepath: str) -> dict:
    """Analyze uploaded file content."""
    try:
        with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        
        analysis = {
            'filename': Path(filepath).name,
            'size': len(content),
            'lines': len(content.split('\n')),
            'type': Path(filepath).suffix.lower(),
            'upload_time': datetime.now().isoformat(),
            'preview': content[:500] if len(content) > 500 else content
        }
        
        # Basic language detection
        if filepath.endswith('.py'):
            analysis['language'] = 'Python'
        elif filepath.endswith('.js') or filepath.endswith('.jsx'):
            analysis['language'] = 'JavaScript'
        elif filepath.endswith('.ts') or filepath.endswith('.tsx'):
            analysis['language'] = 'TypeScript'
        elif filepath.endswith('.dart'):
            analysis['language'] = 'Dart'
        elif filepath.endswith('.md'):
            analysis['language'] = 'Markdown'
        else:
            analysis['language'] = 'Unknown'
        
        return analysis
    except Exception as e:
        return {'error': str(e)}

@app.route('/')
def index():
    """Serve main web UI."""
    return render_template('index.html')

@app.route('/api/upload', methods=['POST'])
def upload_files():
    """Handle file uploads for training."""
    if 'files' not in request.files:
        return jsonify({'error': 'No files provided'}), 400
    
    files = request.files.getlist('files')
    uploaded = []
    
    for file in files:
        if file and file.filename and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = UPLOAD_FOLDER / filename
            
            # Handle duplicate filenames
            counter = 1
            while filepath.exists():
                name, ext = filename.rsplit('.', 1)
                filepath = UPLOAD_FOLDER / f"{name}_{counter}.{ext}"
                counter += 1
            
            file.save(str(filepath))
            
            # Analyze file
            analysis = analyze_file(str(filepath))
            agent_state['trained_files'].append({
                'path': str(filepath),
                'analysis': analysis
            })
            uploaded.append(analysis)
    
    return jsonify({
        'success': True,
        'uploaded': len(uploaded),
        'files': uploaded
    })

@app.route('/api/train', methods=['POST'])
def train_agent():
    """Train agent on uploaded files."""
    data = request.json or {}
    provider = data.get('provider', 'openai')
    
    # Create training task
    task_id = f"task_{int(time.time())}"
    task = {
        'id': task_id,
        'status': 'processing',
        'provider': provider,
        'files_count': len(agent_state['trained_files']),
        'started_at': datetime.now().isoformat(),
        'progress': 0,
        'message': 'Initializing training...'
    }
    
    agent_state['tasks'].insert(0, task)
    
    # Simulate async training (replace with actual LLM integration)
    def process_training():
        try:
            # Update progress
            task['progress'] = 25
            task['message'] = f'Analyzing {len(agent_state["trained_files"])} files...'
            time.sleep(1)
            
            task['progress'] = 50
            task['message'] = 'Extracting patterns and knowledge...'
            time.sleep(1)
            
            task['progress'] = 75
            task['message'] = 'Building agent context...'
            time.sleep(1)
            
            task['progress'] = 100
            task['status'] = 'completed'
            task['message'] = 'Training complete! Agent ready.'
            task['completed_at'] = datetime.now().isoformat()
            
            # Add to analysis results
            agent_state['analysis_results'].append({
                'task_id': task_id,
                'summary': f'Trained on {len(agent_state["trained_files"])} files',
                'patterns_found': ['code_structure', 'naming_conventions', 'architecture_patterns'],
                'recommendations': ['Consider adding type hints', 'Add error handling', 'Optimize imports']
            })
            
        except Exception as e:
            task['status'] = 'failed'
            task['message'] = f'Training failed: {str(e)}'
    
    threading.Thread(target=process_training, daemon=True).start()
    
    return jsonify({
        'success': True,
        'task_id': task_id,
        'message': 'Training started'
    })

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    """Get all training tasks."""
    return jsonify({
        'tasks': agent_state['tasks'],
        'total': len(agent_state['tasks'])
    })

@app.route('/api/analysis', methods=['GET'])
def get_analysis():
    """Get analysis results."""
    return jsonify({
        'results': agent_state['analysis_results'],
        'trained_files': agent_state['trained_files']
    })

@app.route('/api/config', methods=['GET'])
def get_config():
    """Get agent configuration."""
    return jsonify(agent_state['config'])

@app.route('/api/config', methods=['PUT'])
def update_config():
    """Update agent configuration."""
    data = request.json
    if data:
        agent_state['config'].update(data)
    return jsonify({'success': True, 'config': agent_state['config']})

@app.route('/api/generate', methods=['POST'])
def generate_code():
    """Generate code based on prompt and trained knowledge."""
    data = request.json
    prompt = data.get('prompt', '')
    
    if not prompt:
        return jsonify({'error': 'Prompt required'}), 400
    
    # Create generation task
    task_id = f"gen_{int(time.time())}"
    task = {
        'id': task_id,
        'type': 'generation',
        'status': 'processing',
        'prompt': prompt,
        'started_at': datetime.now().isoformat(),
        'progress': 0
    }
    
    agent_state['tasks'].insert(0, task)
    
    # Simulate code generation (replace with actual LLM call)
    def process_generation():
        try:
            task['progress'] = 30
            task['message'] = 'Understanding requirements...'
            time.sleep(1)
            
            task['progress'] = 60
            task['message'] = 'Generating architecture...'
            time.sleep(1)
            
            task['progress'] = 90
            task['message'] = 'Writing code files...'
            time.sleep(1)
            
            task['progress'] = 100
            task['status'] = 'completed'
            task['message'] = 'Generation complete!'
            task['completed_at'] = datetime.now().isoformat()
            
        except Exception as e:
            task['status'] = 'failed'
            task['message'] = str(e)
    
    threading.Thread(target=process_generation, daemon=True).start()
    
    return jsonify({
        'success': True,
        'task_id': task_id
    })

@app.route('/api/files', methods=['GET'])
def list_files():
    """List all trained files."""
    return jsonify({
        'files': agent_state['trained_files'],
        'count': len(agent_state['trained_files'])
    })

@app.route('/uploads/<filename>')
def serve_upload(filename):
    """Serve uploaded files."""
    return send_from_directory(UPLOAD_FOLDER, filename)

if __name__ == '__main__':
    print("🚀 TRICCU Agent Web Server")
    print("📂 Upload folder:", UPLOAD_FOLDER.absolute())
    print("🌐 Starting at http://127.0.0.1:5000")
    app.run(debug=False, threaded=True, host='127.0.0.1', port=5000)
