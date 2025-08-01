@echo off
echo ========================================
echo    Clanderyy GitHub Repository Setup
echo ========================================
echo.
echo Step 1: Create GitHub Repository
echo ----------------------------------------
echo 1. Go to https://github.com and sign in
echo 2. Click the "+" icon in the top right
echo 3. Select "New repository"
echo 4. Fill in the details:
echo    - Repository name: clanderyy-irrigation
echo    - Description: Smart Irrigation Management System for Tunisian Agriculture
echo    - Visibility: Public (recommended)
echo    - DO NOT check "Add a README file"
echo    - DO NOT check "Add .gitignore"
echo    - DO NOT check "Choose a license"
echo 5. Click "Create repository"
echo.
echo Step 2: Get your GitHub username
echo ----------------------------------------
set /p github_username="Enter your GitHub username: "
echo.
echo Step 3: Connect and push to GitHub
echo ----------------------------------------
echo Adding remote origin...
git remote add origin https://github.com/%github_username%/clanderyy-irrigation.git
echo.
echo Pushing to GitHub...
git push -u origin main
echo.
echo ========================================
echo    Setup Complete!
echo ========================================
echo.
echo Your repository is now available at:
echo https://github.com/%github_username%/clanderyy-irrigation
echo.
echo Next steps:
echo 1. Verify all files are uploaded
echo 2. Set up branch protection (optional)
echo 3. Invite collaborators (optional)
echo 4. Set up GitHub Issues for bug tracking
echo.
pause 