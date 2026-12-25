@echo off
setlocal
pushd "%~dp0"
where py >nul 2>&1
if errorlevel 1 goto testpython
py -3 -c "import http.server" >nul 2>&1
if not errorlevel 1 goto usepy
:testpython
where python >nul 2>&1
if errorlevel 1 goto preview
python -c "import http.server" >nul 2>&1
if not errorlevel 1 goto usepython
:preview
echo Python not found. Opening local preview; browser location and weather may be restricted.
start "" "%~dp0index.html"
popd
exit /b 0
:usepy
py -3 "%~dp0serve.py" %*
popd
exit /b %errorlevel%
:usepython
python "%~dp0serve.py" %*
popd
exit /b %errorlevel%