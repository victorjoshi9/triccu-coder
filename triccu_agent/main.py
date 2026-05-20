"""
TRICCU AGENT - Main CLI & Web Server Launcher
Autonomous AI Software Engineer with Premium UI
"""
import os
import sys
import threading
import webbrowser
from pathlib import Path

def install_dependencies():
    """Install required packages."""
    import subprocess
    console.print("[bold yellow]📦 Installing dependencies...[/bold yellow]")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt", "-q"])

if __name__ == "__main__":
    # Check if running in CLI mode or Web mode
    import argparse
    parser = argparse.ArgumentParser(description="TRICCU Autonomous Agent")
    parser.add_argument("--cli", action="store_true", help="Run in CLI-only mode")
    parser.add_argument("--web", action="store_true", help="Run web UI (default)")
    parser.add_argument("--host", default="127.0.0.1", help="Web server host")
    parser.add_argument("--port", type=int, default=5000, help="Web server port")
    args = parser.parse_args()

    # Setup rich console
    try:
        from rich.console import Console
        from rich.panel import Panel
        console = Console()
    except ImportError:
        print("Installing rich...")
        os.system(f"{sys.executable} -m pip install rich -q")
        from rich.console import Console
        from rich.panel import Panel
        console = Console()

    console.print(Panel.fit(
        "[bold magenta]🚀 TRICCU AUTONOMOUS AGENT[/bold magenta]\n"
        "[cyan]AI-Powered Full-Stack Development[/cyan]",
        border_style="magenta"
    ))

    # Install dependencies if needed
    if not Path("requirements.txt").exists():
        console.print("[red]requirements.txt not found![/red]")
        sys.exit(1)

    try:
        import flask
        import openai
        import anthropic
    except ImportError:
        install_dependencies()

    if args.cli or not args.web:
        # Run CLI agent
        from triccu_cli import TriccuCLI
        agent = TriccuCLI()
        agent.run()
    else:
        # Run Web UI
        console.print(f"\n[bold green]🌐 Starting Web UI at http://{args.host}:{args.port}[/bold green]")
        console.print("[dim]Press Ctrl+C to stop the server[/dim]\n")
        
        from app import create_app
        app = create_app()
        
        # Open browser automatically
        def open_browser():
            import time
            time.sleep(1.5)
            webbrowser.open(f"http://{args.host}:{args.port}")
        
        threading.Thread(target=open_browser, daemon=True).start()
        
        app.run(host=args.host, port=args.port, debug=False, threaded=True)
