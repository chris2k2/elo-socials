@echo off
rem Verschiebt alle in overview.md als "geplant" markierten Beitraege von output\ nach posted\.
rem Doppelklick genuegt. Nur anschauen: nach_posted.bat -Probe
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0nach_posted.ps1" %*
pause
