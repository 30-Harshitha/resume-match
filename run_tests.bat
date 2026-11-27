@echo off
echo Running FairMatch AI Backend Test Suite...
set PYTHONPATH=%CD%\backend
python -m pytest backend/tests -v
pause
