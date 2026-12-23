# Launch both FastAPI backend (port 8000) and Next.js frontend (port 3000)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting AyuAllopia Prakrthi FastAPI Backend on http://127.0.0.1:8000 ..." -ForegroundColor Green
$backend = Start-Process -FilePath "$root\backend\.venv\Scripts\uvicorn.exe" `
    -ArgumentList "main:app", "--host", "127.0.0.1", "--port", "8000" `
    -WorkingDirectory "$root\backend" -PassThru

Write-Host "Starting AyuAllopia Prakrthi Next.js Frontend on http://localhost:3000 ..." -ForegroundColor Cyan
$frontend = Start-Process -FilePath "npm.cmd" `
    -ArgumentList "run", "dev" `
    -WorkingDirectory "$root\frontend" -PassThru

Write-Host ""
Write-Host "Both servers started!" -ForegroundColor Yellow
Write-Host "  Frontend UI : http://localhost:3000"
Write-Host "  Backend API : http://127.0.0.1:8000/docs"
Write-Host "Press Enter to stop both servers..."
Read-Host

Stop-Process -Id $backend.Id -ErrorAction SilentlyContinue
Stop-Process -Id $frontend.Id -ErrorAction SilentlyContinue
Write-Host "Stopped."
