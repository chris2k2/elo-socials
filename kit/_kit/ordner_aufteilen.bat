@echo off
rem Ordnet die Beitraege in output neu:
rem   output\<slug>-carousel\   1.png ... + beschreibung.txt   (zum Posten)
rem   output\<slug>-reel\       reel.mp4 + beschreibung.txt    (zum Posten)
rem   _kit\arbeit\<slug>\       alles andere (reel_original.mp4, sfx.wav, Stimmen ...)
rem Klappt mit dem alten Aufbau (alles in output\<slug>\) und mit karussell\ reel\ arbeit\ darin.
rem Fertige Ordner (-carousel, -reel) werden uebersprungen. Doppelklick genuegt, egal ob in _kit oder output.
setlocal
cd /d "%~dp0"
if exist "..\output\" (cd ..\output) else if not exist "..\_kit\" (echo output-Ordner nicht gefunden & pause & exit /b 1)
for /d %%D in (*) do call :teile "%%D"
echo.
echo Fertig.
pause
exit /b 0

:teile
set "S=%~1"
if /i "%S:~-5%"=="-reel" goto :eof
if /i "%S:~-9%"=="-carousel" goto :eof
echo %S%
set "A=..\_kit\arbeit\%S%"
if exist "%S%\karussell\?.png" call :hin "%S%\karussell\?.png" "%S%-carousel"
if exist "%S%\?.png" call :hin "%S%\?.png" "%S%-carousel"
if exist "%S%\reel\reel.mp4" call :hin "%S%\reel\reel.mp4" "%S%-reel"
if exist "%S%\reel.mp4" call :hin "%S%\reel.mp4" "%S%-reel"
call :besch "%S%\karussell\beschreibung.txt"
call :besch "%S%\reel\beschreibung.txt"
call :besch "%S%\beschreibung.txt"
call :rest "%S%\arbeit"
call :rest "%S%\karussell"
call :rest "%S%\reel"
call :rest "%S%"
rd "%S%\karussell" 2>nul
rd "%S%\reel" 2>nul
rd "%S%\arbeit" 2>nul
rd "%S%" 2>nul
goto :eof

:hin
if not exist "%~2\" mkdir "%~2"
move /y "%~1" "%~2\" >nul
goto :eof

:besch
if not exist "%~1" goto :eof
set "K=0"
if exist "%S%-carousel\" (copy /y "%~1" "%S%-carousel\" >nul & set "K=1")
if exist "%S%-reel\" (copy /y "%~1" "%S%-reel\" >nul & set "K=1")
if "%K%"=="1" del "%~1"
goto :eof

:rest
if not exist "%~1\" goto :eof
dir /a-d /b "%~1" >nul 2>&1 || goto :eof
if not exist "%A%\" mkdir "%A%"
move /y "%~1\*" "%A%\" >nul
goto :eof
