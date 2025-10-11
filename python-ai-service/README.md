# CV Extraction AI Service

This is a Python Flask service that uses advanced NLP (Natural Language Processing) to extract CV information from user-written paragraphs.

## Features

- **Advanced Text Processing**: Uses spaCy for sophisticated NLP
- **Comprehensive Extraction**: Extracts skills, work experience, education, languages, phone numbers, and addresses
- **Smart Context Analysis**: Determines skill levels and language proficiency based on context
- **Flexible Patterns**: Multiple regex patterns for robust information detection
- **Company Detection**: Enhanced patterns to detect multiple companies like Google, Facebook, etc.
- **Address Recognition**: Improved address extraction for various formats

## Installation

1. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

2. **Install spaCy English model:**
```bash
python -m spacy download en_core_web_sm
```

## Usage

1. **Start the service:**
```bash
python app.py
```

2. **The service will run on:** `http://localhost:5000`

## API Endpoints

### POST /extract-cv
Extract CV data from text paragraph.

**Request Body:**
```json
{
  "text": "I am a frontend developer with 3 years experience at Google and Facebook. I speak English fluently and French at intermediate level. I have a Bachelor's degree in Computer Science from MIT. My skills include React, JavaScript, Python. I live at 123 Main Street, New York, NY. My phone is +1-555-123-4567.",
  "userInfo": {
    "username": "John Doe",
    "email": "john@example.com"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "personalInfo": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1-555-123-4567",
      "address": "123 Main Street, New York, NY",
      "summary": "I am a frontend developer..."
    },
    "skills": [
      {"name": "React", "level": "Intermediate"},
      {"name": "Javascript", "level": "Intermediate"},
      {"name": "Python", "level": "Intermediate"}
    ],
    "experience": [
      {
        "position": "Frontend developer",
        "company": "Google",
        "duration": "3 years",
        "description": "I am a frontend developer with 3 years experience at Google and Facebook."
      }
    ],
    "education": [
      {
        "institution": "MIT",
        "degree": "Bachelor's degree in Computer Science",
        "year": "Please specify year",
        "description": "I have a Bachelor's degree in Computer Science from MIT."
      }
    ],
    "languages": [
      {"name": "English", "level": "Fluent"},
      {"name": "French", "level": "Intermediate"}
    ]
  }
}
```

### GET /health
Check service health and status.

**Response:**
```json
{
  "status": "healthy",
  "spacy_loaded": true,
  "timestamp": "2024-01-15T10:30:00"
}
```

## Integration with React Frontend

The React frontend should replace the JavaScript extraction with API calls to this service.

**Example integration:**
```javascript
const extractCVData = async (paragraph, userInfo) => {
  try {
    const response = await fetch('http://localhost:5000/extract-cv', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: paragraph,
        userInfo: userInfo
      })
    });
    
    const result = await response.json();
    
    if (result.success) {
      return result.data;
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('CV extraction failed:', error);
    throw error;
  }
};
```

## Technology Stack

- **Flask**: Python web framework
- **spaCy**: Advanced NLP library for text processing
- **Flask-CORS**: Cross-origin resource sharing support
- **Regular Expressions**: Pattern matching for information extraction
- **Advanced Algorithms**: Context analysis and smart pairing of related information

## Advantages over JavaScript Extraction

1. **Better NLP**: spaCy provides sophisticated natural language understanding
2. **Named Entity Recognition**: Automatic detection of persons, organizations, locations
3. **Dependency Parsing**: Understanding sentence structure and relationships
4. **Context Analysis**: Better understanding of skill levels and proficiency
5. **Extensibility**: Easy to add machine learning models for even better extraction
6. **Accuracy**: More reliable pattern matching and information extraction
