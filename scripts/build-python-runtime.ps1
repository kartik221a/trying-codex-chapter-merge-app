python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r python\requirements.txt pyinstaller
pyinstaller --onefile python\processor.py --name kdp-processor
