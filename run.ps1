param(
    [int]$Port = 8000
)

Set-Location $PSScriptRoot

if (-not (Test-Path ".\.venv\Scripts\Activate.ps1")) {
    python -m venv .venv
}

.\.venv\Scripts\Activate.ps1

# Assumes you've already done:
#   pip install --upgrade pip
#   pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port $Port
