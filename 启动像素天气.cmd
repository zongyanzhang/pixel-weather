@echo off
setlocal
pushd "%~dp0"
if exist "D:\anaconda3\pythonw.exe" (
    "D:\anaconda3\python.exe" -c "from PyQt5.QtWebEngineWidgets import QWebEngineView" >nul 2>&1
    if not errorlevel 1 (
        start "" "D:\anaconda3\pythonw.exe" "%~dp0widget.pyw" %*
        popd
        exit /b 0
    )
)
where pythonw >nul 2>&1
if not errorlevel 1 (
    python -c "from PyQt5.QtWebEngineWidgets import QWebEngineView" >nul 2>&1
    if not errorlevel 1 (
        start "" pythonw "%~dp0widget.pyw" %*
        popd
        exit /b 0
    )
)
echo Python with PyQt5 and PyQtWebEngine is required. See README.md.
pause
popd
exit /b 1