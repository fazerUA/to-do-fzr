$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

$repoName = 'to-do-fzr'

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw 'GitHub CLI (gh) not found. Install: winget install GitHub.cli'
}

$authOk = $true
try {
  gh auth status 1>$null 2>$null
} catch {
  $authOk = $false
}
if (-not $authOk -or $LASTEXITCODE -ne 0) {
  Write-Host 'GitHub login required. Complete auth in the browser, then rerun this script.'
  gh auth login --hostname github.com --git-protocol https --web --skip-ssh-key
}

if (-not (Test-Path '.git')) {
  throw 'Git repository not found in project root.'
}

if (-not (git rev-parse HEAD 2>$null)) {
  git init -b main
  git add -A
  git commit -m 'Initial commit: Sticky Todo desktop app.'
}

$hasOrigin = $false
try {
  git remote get-url origin 1>$null 2>$null
  if ($LASTEXITCODE -eq 0) { $hasOrigin = $true }
} catch {
  $hasOrigin = $false
}

if (-not $hasOrigin) {
  gh repo create $repoName --public --source=. --remote=origin --description 'Desktop sticky-note To-Do app for Windows (Electron)'
  if ($LASTEXITCODE -ne 0) {
    throw "Failed to create GitHub repository '$repoName'."
  }
} else {
  Write-Host "Remote origin already configured."
}

git push -u origin main
if ($LASTEXITCODE -ne 0) {
  throw 'git push failed.'
}

$repoUrl = gh repo view --json url --jq .url
Write-Host "Done: $repoUrl"
