# Деплой РандомЧат дар Render (ройгон)
# 1. Сабти ном дар https://render.com
# 2. GitHub-ро пайваст кунед ва репозиториро push кунед
# 3. Дар Render: New > Blueprint > ин репозиториро интихоб кунед

Write-Host "=== RandomChat Deploy ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. GitHub:" -ForegroundColor Yellow
Write-Host "   git init"
Write-Host "   git add ."
Write-Host '   git commit -m "Deploy RandomChat"'
Write-Host "   git remote add origin https://github.com/YOUR_USER/randomchat.git"
Write-Host "   git push -u origin main"
Write-Host ""
Write-Host "2. Render (ройгон):" -ForegroundColor Yellow
Write-Host "   https://dashboard.render.com/select-repo?type=blueprint"
Write-Host "   render.yaml автоматӣ backend + frontend-ро deploy мекунад"
Write-Host ""
Write-Host "3. Домени ройгон:" -ForegroundColor Yellow
Write-Host "   https://randomchat.onrender.com  (ё номи дигар)"
Write-Host ""
Write-Host "4. Google OAuth (ихтиёрӣ):" -ForegroundColor Yellow
Write-Host "   URL-и production-ро ба Google Cloud Console илова кунед"
Write-Host "   GOOGLE_CLIENT_ID-ро дар Render Environment Variables гузоред"
