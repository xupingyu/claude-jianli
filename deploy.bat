@echo off
echo ========================================
echo   简历优化助手 - Vercel 一键部署脚本
echo ========================================
echo.

REM 检查是否已安装 Vercel CLI
where vercel >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [1/3] 安装 Vercel CLI...
    call npm install -g vercel
)

echo [2/3] 构建生产版本...
call npm run build

echo.
echo [3/3] 部署到 Vercel...
echo.
echo 即将打开浏览器进行首次登录认证...
echo 之后项目将自动部署到 vercel.app 域名
echo.
call npx vercel --prod

echo.
echo ========================================
echo   部署完成！
echo   将上面的 URL 分享给其他人即可访问
echo ========================================
pause
