@echo off
echo ================================
echo CV Extraction AI Service Setup
echo ================================
echo.

cd python-ai-service

echo Installing Python dependencies...
pip install -r requirements.txt

echo.
echo Installing spaCy English model...
python -m spacy download en_core_web_sm

echo.
echo Setup complete! 
echo.
echo To start the AI service, run:
echo   python app.py
echo.
echo The service will be available at: http://localhost:5000
echo.
pause
