@echo off
rem Vision Quest terminal dashboard. Run from anywhere: it finds its own folder.
chcp 65001 >nul
node "%~dp0dashboard.js" %*
