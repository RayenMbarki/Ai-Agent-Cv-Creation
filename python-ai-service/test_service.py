import requests
import json

def test_ai_service():
    """Test the Python AI service with sample data"""
    url = "http://localhost:5000/extract-cv"
    
    # Test data - the exact example that was causing issues before
    test_data = {
        "text": "I am John Doe, a frontend developer with 3 years experience at Google and Facebook. I speak English fluently and French at intermediate level. I have a Bachelor's degree in Computer Science from MIT. My skills include React, JavaScript, Python. I live at 123 Main Street, New York, NY. My phone is +1-555-123-4567.",
        "userInfo": {
            "username": "John Doe",
            "email": "john@example.com"
        }
    }
    
    try:
        print("Testing Python AI CV Extraction Service...")
        print("=" * 50)
        
        # Test health endpoint first
        health_response = requests.get("http://localhost:5000/health")
        if health_response.status_code == 200:
            health_data = health_response.json()
            print(f"✅ Service is healthy")
            print(f"   spaCy loaded: {health_data.get('spacy_loaded', False)}")
            print(f"   Timestamp: {health_data.get('timestamp', 'N/A')}")
            print()
        else:
            print("❌ Health check failed")
            return
        
        # Test CV extraction
        response = requests.post(url, json=test_data, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            
            if result.get('success'):
                print("✅ CV extraction successful!")
                print()
                
                data = result['data']
                
                # Display extracted information
                print("📋 EXTRACTED INFORMATION:")
                print("-" * 30)
                
                # Personal Info
                personal = data.get('personalInfo', {})
                print(f"👤 Name: {personal.get('name', 'N/A')}")
                print(f"📧 Email: {personal.get('email', 'N/A')}")
                print(f"📞 Phone: {personal.get('phone', 'N/A')}")
                print(f"🏠 Address: {personal.get('address', 'N/A')}")
                print()
                
                # Skills
                skills = data.get('skills', [])
                print(f"🛠️ Skills ({len(skills)} found):")
                for skill in skills:
                    print(f"   • {skill.get('name', 'N/A')} ({skill.get('level', 'N/A')})")
                print()
                
                # Experience
                experience = data.get('experience', [])
                print(f"💼 Work Experience ({len(experience)} entries):")
                for exp in experience:
                    print(f"   • {exp.get('position', 'N/A')} at {exp.get('company', 'N/A')}")
                    print(f"     Duration: {exp.get('duration', 'N/A')}")
                print()
                
                # Education
                education = data.get('education', [])
                print(f"🎓 Education ({len(education)} entries):")
                for edu in education:
                    print(f"   • {edu.get('degree', 'N/A')}")
                    print(f"     Institution: {edu.get('institution', 'N/A')}")
                    print(f"     Year: {edu.get('year', 'N/A')}")
                print()
                
                # Languages
                languages = data.get('languages', [])
                print(f"🗣️ Languages ({len(languages)} found):")
                for lang in languages:
                    print(f"   • {lang.get('name', 'N/A')} ({lang.get('level', 'N/A')})")
                print()
                
                # Verification checks
                print("🔍 VERIFICATION CHECKS:")
                print("-" * 25)
                
                # Check if key issues are resolved
                phone_found = bool(personal.get('phone'))
                address_found = bool(personal.get('address'))
                google_found = any('google' in exp.get('company', '').lower() for exp in experience)
                facebook_found = any('facebook' in exp.get('company', '').lower() for exp in experience)
                react_found = any('react' in skill.get('name', '').lower() for skill in skills)
                english_found = any('english' in lang.get('name', '').lower() for lang in languages)
                french_found = any('french' in lang.get('name', '').lower() for lang in languages)
                
                print(f"📞 Phone detected: {'✅' if phone_found else '❌'}")
                print(f"🏠 Address detected: {'✅' if address_found else '❌'}")
                print(f"🏢 Google company detected: {'✅' if google_found else '❌'}")
                print(f"🏢 Facebook company detected: {'✅' if facebook_found else '❌'}")
                print(f"⚛️ React skill detected: {'✅' if react_found else '❌'}")
                print(f"🇺🇸 English language detected: {'✅' if english_found else '❌'}")
                print(f"🇫🇷 French language detected: {'✅' if french_found else '❌'}")
                
                print()
                print("🎉 Test completed successfully!")
                
            else:
                print(f"❌ Extraction failed: {result.get('error', 'Unknown error')}")
        else:
            print(f"❌ HTTP Error {response.status_code}: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection failed. Make sure the Python AI service is running on http://localhost:5000")
        print("   Start the service with: python python-ai-service/app.py")
    except requests.exceptions.Timeout:
        print("❌ Request timed out. The service might be overloaded.")
    except Exception as e:
        print(f"❌ Unexpected error: {str(e)}")

if __name__ == "__main__":
    test_ai_service()
