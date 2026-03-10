# PowerShell script to initialize git, commit and push to GitHub
# Usage: Open PowerShell in project folder and run:
#   powershell -ExecutionPolicy Bypass -File .\push_to_github.ps1

param(
    [string]$remoteUrl = "https://github.com/AndersonDaniel09/NoteSystem.git",
    [string]$branch = "main",
    [string]$commitMessage = "Initial commit: NoteSystem scaffold with auth, notes API and UI"
)

function Run($cmd) {
    Write-Host "> $cmd"
    $r = & cmd /c $cmd
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Command failed with exit code $LASTEXITCODE" -ForegroundColor Red
        exit $LASTEXITCODE
    }
    return $r
}

if (-not (Test-Path -Path ".git")) {
    Write-Host "Inicializando repositorio git..."
    Run "git init"
} else {
    Write-Host "Repositorio git ya inicializado."
}

Run "git add ."

# Check if there are staged changes
$diffIndex = & git diff --cached --name-only
if (-not $diffIndex) {
    Write-Host "No hay cambios para commitear. Aún así intentaré crear un commit si es necesario."
}

try {
    Run "git commit -m \"$commitMessage\""
} catch {
    Write-Host "Commit pudo fallar (posiblemente no hay cambios). Continuando..." -ForegroundColor Yellow
}

# Ensure branch
Run "git branch -M $branch"

# Add remote if not exists or different
$existing = & git remote get-url origin 2>$null
if ($existing) {
    Write-Host "Remote 'origin' ya existe: $existing"
} else {
    Write-Host "Añadiendo remote origin: $remoteUrl"
    Run "git remote add origin $remoteUrl"
}

Write-Host "Pushing to origin/$branch..."
Run "git push -u origin $branch"

Write-Host "Push completado. Si hay errores de autenticación, configura tu Git (credential manager o token)." -ForegroundColor Green

Write-Host "Si necesitas, puedo ayudarte a configurar un Personal Access Token (PAT) o revisar errores."