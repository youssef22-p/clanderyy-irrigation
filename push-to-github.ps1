# Clanderyy GitHub Repository Setup Script
Write-Host "========================================" -ForegroundColor Green
Write-Host "    Clanderyy GitHub Repository Setup" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Step 1: Create GitHub Repository" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow
Write-Host "1. Go to https://github.com and sign in"
Write-Host "2. Click the '+' icon in the top right"
Write-Host "3. Select 'New repository'"
Write-Host "4. Fill in the details:"
Write-Host "   - Repository name: clanderyy-irrigation"
Write-Host "   - Description: Smart Irrigation Management System for Tunisian Agriculture"
Write-Host "   - Visibility: Public (recommended)"
Write-Host "   - DO NOT check 'Add a README file'"
Write-Host "   - DO NOT check 'Add .gitignore'"
Write-Host "   - DO NOT check 'Choose a license'"
Write-Host "5. Click 'Create repository'"
Write-Host ""

Write-Host "Step 2: Get your GitHub username" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow
$github_username = Read-Host "Enter your GitHub username"

Write-Host ""
Write-Host "Step 3: Connect and push to GitHub" -ForegroundColor Yellow
Write-Host "----------------------------------------" -ForegroundColor Yellow
Write-Host "Adding remote origin..." -ForegroundColor Cyan
git remote add origin "https://github.com/$github_username/clanderyy-irrigation.git"

Write-Host ""
Write-Host "Pushing to GitHub..." -ForegroundColor Cyan
git push -u origin main

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "    Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Your repository is now available at:" -ForegroundColor Green
Write-Host "https://github.com/$github_username/clanderyy-irrigation" -ForegroundColor Blue
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Verify all files are uploaded"
Write-Host "2. Set up branch protection (optional)"
Write-Host "3. Invite collaborators (optional)"
Write-Host "4. Set up GitHub Issues for bug tracking"
Write-Host ""
Read-Host "Press Enter to continue" 