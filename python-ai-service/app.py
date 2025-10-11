from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import re
import io
import traceback
import os  # ← ADD THIS LINE

# OCR and PDF imports
try:
    import pytesseract
    from PIL import Image, ImageEnhance, ImageFilter
    import cv2
    import numpy as np
    OCR_BASIC_AVAILABLE = True
    print("✅ Basic OCR libraries loaded successfully")
except ImportError as e:
    print(f"⚠️ Basic OCR libraries not available: {e}")
    OCR_BASIC_AVAILABLE = False

# PDF processing imports
try:
    import fitz  # PyMuPDF
    PYMUPDF_AVAILABLE = True
    print("✅ PyMuPDF loaded successfully")
except ImportError as e:
    print(f"⚠️ PyMuPDF not available: {e}")
    PYMUPDF_AVAILABLE = False

try:
    from pdf2image import convert_from_bytes
    PDF2IMAGE_AVAILABLE = True
    print("✅ pdf2image loaded successfully")
except ImportError as e:
    print(f"⚠️ pdf2image not available: {e}")
    PDF2IMAGE_AVAILABLE = False

app = Flask(__name__)
CORS(app)

# Configure Tesseract path
if OCR_BASIC_AVAILABLE:
    # Try different possible Tesseract paths
    possible_paths = [
        r'C:\Program Files\Tesseract-OCR\tesseract.exe',
        r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
        r'C:\tesseract\tesseract.exe',
        'tesseract'  # If in PATH
    ]
    
    tesseract_path = None
    for path in possible_paths:
        if path == 'tesseract' or os.path.exists(path):
            tesseract_path = path
            break
    
    if tesseract_path:
        pytesseract.pytesseract.tesseract_cmd = tesseract_path
        print(f"✅ Tesseract configured at: {tesseract_path}")
    else:
        print("❌ Tesseract not found in any expected location")

class CVExtractor:
    def __init__(self):
        # Enhanced patterns for better extraction
        self.email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        self.phone_patterns = [
            r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}',
            r'(\+?\d{1,3}[-.\s]?)?\d{2,3}[-.\s]?\d{2,3}[-.\s]?\d{2,3}[-.\s]?\d{2,3}',
            r'(\+?\d{1,3}[-.\s]?)?\d{10,}',
        ]
        
        # Enhanced skills database
        self.skills_database = {
            'programming_languages': [
                'javascript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust',
                'typescript', 'kotlin', 'swift', 'scala', 'r', 'matlab', 'sql', 'html', 'css'
            ],
            'frameworks': [
                'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring',
                'laravel', 'rails', 'asp.net', 'jquery', 'bootstrap', 'tailwind'
            ],
            'databases': [
                'mysql', 'postgresql', 'mongodb', 'sqlite', 'oracle', 'redis', 'elasticsearch'
            ],
            'tools': [
                'git', 'docker', 'kubernetes', 'jenkins', 'aws', 'azure', 'gcp', 'linux',
                'windows', 'macos', 'visual studio', 'vscode', 'intellij', 'eclipse'
            ],
            'soft_skills': [
                'leadership', 'communication', 'teamwork', 'problem solving', 'project management',
                'agile', 'scrum', 'analytical thinking', 'creativity', 'time management'
            ]
        }
        
        self.education_keywords = ['university', 'college', 'school', 'degree', 'bachelor', 'master', 'phd', 'diploma', 'certificate']
        self.experience_keywords = ['experience', 'work', 'employment', 'job', 'position', 'role', 'company', 'organization']
        
    def preprocess_image_for_ocr(self, image):
        """Enhanced image preprocessing for better OCR accuracy"""
        try:
            # Convert PIL to OpenCV format
            img_array = np.array(image)
            if len(img_array.shape) == 3:
                gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
            else:
                gray = img_array
            
            # Apply multiple preprocessing techniques
            
            # 1. Resize image if too small
            height, width = gray.shape
            if height < 800:
                scale = 800 / height
                new_width = int(width * scale)
                gray = cv2.resize(gray, (new_width, 800), interpolation=cv2.INTER_CUBIC)
            
            # 2. Noise removal
            gray = cv2.medianBlur(gray, 3)
            
            # 3. Contrast enhancement
            clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
            gray = clahe.apply(gray)
            
            # 4. Morphological operations to clean up text
            kernel = np.ones((1,1), np.uint8)
            gray = cv2.morphologyEx(gray, cv2.MORPH_CLOSE, kernel)
            
            # 5. Convert back to PIL
            processed_image = Image.fromarray(gray)
            
            return processed_image
        except Exception as e:
            print(f"Image preprocessing error: {e}")
            return image
    
    def extract_text_from_image(self, image):
        """Enhanced image text extraction with multiple OCR attempts"""
        try:
            # Preprocess image
            processed_image = self.preprocess_image_for_ocr(image)
            
            # Multiple OCR configurations for better accuracy
            ocr_configs = [
                '--psm 6 --oem 3',  # Single uniform block
                '--psm 4 --oem 3',  # Single column text
                '--psm 3 --oem 3',  # Automatic page segmentation
                '--psm 1 --oem 3',  # Automatic with OSD
            ]
            
            best_text = ""
            best_length = 0
            
            for config in ocr_configs:
                try:
                    text = pytesseract.image_to_string(processed_image, config=config, lang='eng')
                    if len(text) > best_length:
                        best_text = text
                        best_length = len(text)
                except Exception as config_error:
                    print(f"OCR config {config} failed: {config_error}")
                    continue
            
            # If OCR still fails, try with original image
            if not best_text.strip():
                best_text = pytesseract.image_to_string(image, lang='eng')
            
            # Clean up the extracted text
            best_text = self.clean_extracted_text(best_text)
            
            print(f"📝 Extracted text length: {len(best_text)} characters")
            print(f"📝 First 200 chars: {best_text[:200]}")
            
            return best_text
            
        except Exception as e:
            print(f"OCR extraction error: {e}")
            return f"OCR failed: {str(e)}"
    
    def clean_extracted_text(self, text):
        """Clean and normalize extracted text"""
        if not text:
            return ""
        
        # Remove excessive whitespace
        text = re.sub(r'\n{3,}', '\n\n', text)
        text = re.sub(r' {2,}', ' ', text)
        
        # Fix common OCR errors
        replacements = {
            'fi': 'fi',
            'fl': 'fl',
            '|': 'l',
            '0': 'O',  # Only in specific contexts
            '@': '@',
        }
        
        # Apply replacements carefully
        for old, new in replacements.items():
            if old in ['|'] and 'email' not in text.lower():
                text = text.replace(old, new)
        
        return text.strip()
    
    def extract_text_from_pdf(self, pdf_bytes):
        """Enhanced PDF text extraction with OCR fallback"""
        try:
            extracted_text = ""
            
            # Method 1: Try PyMuPDF for text-based PDFs
            if PYMUPDF_AVAILABLE:
                print("🔄 Trying PyMuPDF text extraction...")
                doc = fitz.open(stream=pdf_bytes, filetype="pdf")
                
                for page_num in range(doc.page_count):
                    page = doc[page_num]
                    page_text = page.get_text()
                    extracted_text += page_text + "\n\n"
                
                doc.close()
                
                # If we got meaningful text, return it
                if len(extracted_text.strip()) > 100:
                    print(f"✅ PDF text extracted successfully (PyMuPDF): {len(extracted_text)} chars")
                    return self.clean_extracted_text(extracted_text)
                else:
                    print("⚠️ PDF appears to be image-based, trying OCR...")
            
            # Method 2: Convert PDF to images and use OCR
            if PDF2IMAGE_AVAILABLE and OCR_BASIC_AVAILABLE:
                print("🔄 Converting PDF to images for OCR...")
                images = convert_from_bytes(
                    pdf_bytes, 
                    dpi=300,  # High DPI for better OCR
                    first_page=1, 
                    last_page=10  # Limit to first 10 pages
                )
                
                full_text = ""
                for i, image in enumerate(images):
                    print(f"📄 Processing page {i+1}/{len(images)}")
                    page_text = self.extract_text_from_image(image)
                    full_text += f"=== Page {i+1} ===\n{page_text}\n\n"
                
                if len(full_text.strip()) > 50:
                    print(f"✅ PDF OCR extraction successful: {len(full_text)} chars")
                    return full_text
            
            # Method 3: Error message with instructions
            return """
❌ PDF processing failed. This could be due to:

1. Missing dependencies (install: pip install PyMuPDF pdf2image)
2. Tesseract OCR not properly configured
3. PDF is password protected or corrupted

Please try:
- Converting PDF to high-quality images (PNG/JPG) first
- Using a different PDF file
- Or paste the text content directly

Available components:
- PyMuPDF: """ + ("✅" if PYMUPDF_AVAILABLE else "❌") + """
- pdf2image: """ + ("✅" if PDF2IMAGE_AVAILABLE else "❌") + """
- OCR: """ + ("✅" if OCR_BASIC_AVAILABLE else "❌")
            
        except Exception as e:
            print(f"PDF extraction error: {e}")
            return f"PDF extraction failed: {str(e)}"
    
    def extract_cv_data(self, text, user_info):
        """Enhanced CV data extraction with better pattern matching"""
        try:
            # Initialize data structure
            cv_data = {
                'personalInfo': {
                    'name': user_info.get('username', ''),
                    'email': '',
                    'phone': '',
                    'address': '',
                    'summary': ''
                },
                'skills': [],
                'experience': [],
                'education': [],
                'languages': []
            }
            
            # Extract email
            email_match = re.search(self.email_pattern, text, re.IGNORECASE)
            if email_match:
                cv_data['personalInfo']['email'] = email_match.group()
            
            # Extract phone number
            for pattern in self.phone_patterns:
                phone_match = re.search(pattern, text)
                if phone_match:
                    cv_data['personalInfo']['phone'] = phone_match.group()
                    break
            
            # Extract name (first non-email line, or use patterns)
            lines = [line.strip() for line in text.split('\n') if line.strip()]
            for line in lines[:5]:  # Check first 5 lines
                if '@' not in line and len(line.split()) <= 4 and len(line) > 5:
                    if not any(keyword in line.lower() for keyword in ['cv', 'resume', 'curriculum']):
                        cv_data['personalInfo']['name'] = line
                        break
            
            # Extract skills with confidence scoring
            skills_found = []
            text_lower = text.lower()
            
            for category, skills_list in self.skills_database.items():
                for skill in skills_list:
                    if skill.lower() in text_lower:
                        # Determine skill level based on context
                        level = self.determine_skill_level(text_lower, skill.lower())
                        skills_found.append({
                            'name': skill.title(),
                            'level': level,
                            'category': category
                        })
            
            # Remove duplicates and sort by relevance
            seen_skills = set()
            for skill in skills_found:
                skill_key = skill['name'].lower()
                if skill_key not in seen_skills:
                    cv_data['skills'].append({
                        'name': skill['name'],
                        'level': skill['level']
                    })
                    seen_skills.add(skill_key)
            
            # Extract work experience
            cv_data['experience'] = self.extract_experience(text)
            
            # Extract education
            cv_data['education'] = self.extract_education(text)
            
            # Extract languages
            cv_data['languages'] = self.extract_languages(text)
            
            # Extract summary/objective
            summary = self.extract_summary(text)
            if summary:
                cv_data['personalInfo']['summary'] = summary
            
            # Extract address
            address = self.extract_address(text)
            if address:
                cv_data['personalInfo']['address'] = address
            
            print(f"✅ CV data extraction completed:")
            print(f"  - Personal info: {bool(cv_data['personalInfo']['name'])}")
            print(f"  - Skills: {len(cv_data['skills'])}")
            print(f"  - Experience: {len(cv_data['experience'])}")
            print(f"  - Education: {len(cv_data['education'])}")
            print(f"  - Languages: {len(cv_data['languages'])}")
            
            return cv_data
            
        except Exception as e:
            print(f"CV data extraction error: {e}")
            traceback.print_exc()
            return {
                'personalInfo': {'name': 'Extraction Error', 'email': '', 'phone': '', 'address': '', 'summary': str(e)},
                'skills': [],
                'experience': [],
                'education': [],
                'languages': []
            }
    
    def determine_skill_level(self, text, skill):
        """Determine skill level based on context"""
        skill_context = []
        
        # Find sentences containing the skill
        sentences = re.split(r'[.!?]', text)
        for sentence in sentences:
            if skill in sentence.lower():
                skill_context.append(sentence.lower())
        
        context_text = ' '.join(skill_context)
        
        # Level indicators
        if any(word in context_text for word in ['expert', 'senior', 'lead', '5+ years', '3+ years', 'advanced']):
            return 'Expert'
        elif any(word in context_text for word in ['intermediate', 'proficient', '2 years', 'experienced']):
            return 'Advanced'
        elif any(word in context_text for word in ['basic', 'beginner', 'learning', 'familiar']):
            return 'Intermediate'
        else:
            return 'Advanced'  # Default assumption
    
    def extract_experience(self, text):
        """Extract work experience with better parsing"""
        experiences = []
        
        # Look for experience sections
        experience_section = self.extract_section(text, ['experience', 'work history', 'employment', 'professional experience'])
        
        if experience_section:
            # Split into individual experiences
            exp_blocks = re.split(r'\n(?=\w)', experience_section)
            
            for block in exp_blocks:
                if len(block.strip()) < 20:  # Skip short blocks
                    continue
                
                lines = [line.strip() for line in block.split('\n') if line.strip()]
                if not lines:
                    continue
                
                # Parse experience
                experience = {
                    'position': '',
                    'company': '',
                    'duration': '',
                    'description': ''
                }
                
                # First line usually contains position and company
                first_line = lines[0]
                
                # Look for company patterns
                company_match = re.search(r'at\s+([^|,\n]+)', first_line, re.IGNORECASE)
                if company_match:
                    experience['company'] = company_match.group(1).strip()
                    experience['position'] = first_line.replace(company_match.group(), '').strip()
                else:
                    # Try other patterns
                    parts = first_line.split('|')
                    if len(parts) >= 2:
                        experience['position'] = parts[0].strip()
                        experience['company'] = parts[1].strip()
                    else:
                        experience['position'] = first_line
                
                # Look for dates
                date_pattern = r'(\d{4}[-\s]*(?:to|-)?\s*(?:\d{4}|present|current))'
                for line in lines:
                    date_match = re.search(date_pattern, line, re.IGNORECASE)
                    if date_match:
                        experience['duration'] = date_match.group(1)
                        break
                
                # Combine remaining lines as description
                desc_lines = []
                for line in lines[1:]:
                    if not re.search(date_pattern, line, re.IGNORECASE):
                        desc_lines.append(line)
                
                experience['description'] = '\n'.join(desc_lines)
                
                if experience['position']:  # Only add if we found a position
                    experiences.append(experience)
        
        return experiences[:5]  # Limit to 5 most recent
    
    def extract_education(self, text):
        """Extract education information"""
        education = []
        
        # Look for education section
        education_section = self.extract_section(text, ['education', 'academic', 'qualification'])
        
        if education_section:
            # Split into individual education entries
            edu_blocks = re.split(r'\n(?=\w)', education_section)
            
            for block in edu_blocks:
                if len(block.strip()) < 15:
                    continue
                
                lines = [line.strip() for line in block.split('\n') if line.strip()]
                if not lines:
                    continue
                
                edu_entry = {
                    'institution': '',
                    'degree': '',
                    'year': '',
                    'description': ''
                }
                
                # Parse education entry
                first_line = lines[0]
                
                # Look for degree and institution
                if 'university' in first_line.lower() or 'college' in first_line.lower():
                    edu_entry['institution'] = first_line
                    if len(lines) > 1:
                        edu_entry['degree'] = lines[1]
                else:
                    edu_entry['degree'] = first_line
                    for line in lines[1:]:
                        if any(keyword in line.lower() for keyword in self.education_keywords):
                            edu_entry['institution'] = line
                            break
                
                # Look for year
                year_pattern = r'\b(19|20)\d{2}\b'
                for line in lines:
                    year_match = re.search(year_pattern, line)
                    if year_match:
                        edu_entry['year'] = year_match.group()
                        break
                
                if edu_entry['degree'] or edu_entry['institution']:
                    education.append(edu_entry)
        
        return education[:3]  # Limit to 3 entries
    
    def extract_languages(self, text):
        """Extract language skills"""
        languages = []
        
        # Common languages
        language_list = [
            'english', 'spanish', 'french', 'german', 'italian', 'portuguese',
            'chinese', 'japanese', 'korean', 'russian', 'arabic', 'hindi'
        ]
        
        # Language levels
        levels = {
            'native': 'Native',
            'fluent': 'Fluent',
            'advanced': 'Advanced',
            'intermediate': 'Intermediate',
            'basic': 'Basic',
            'beginner': 'Basic'
        }
        
        text_lower = text.lower()
        
        for lang in language_list:
            if lang in text_lower:
                # Find the context around the language
                pattern = rf'{lang}[:\-\s]*(native|fluent|advanced|intermediate|basic|beginner)?'
                match = re.search(pattern, text_lower)
                
                level = 'Intermediate'  # Default
                if match and match.group(1):
                    level = levels.get(match.group(1), 'Intermediate')
                
                languages.append({
                    'name': lang.capitalize(),
                    'level': level
                })
        
        return languages[:5]
    
    def extract_summary(self, text):
        """Extract professional summary or objective"""
        summary_keywords = ['summary', 'objective', 'profile', 'about']
        
        lines = text.split('\n')
        summary_start = -1
        
        for i, line in enumerate(lines):
            if any(keyword in line.lower() for keyword in summary_keywords):
                summary_start = i
                break
        
        if summary_start >= 0:
            # Take next 3-5 lines as summary
            summary_lines = []
            for i in range(summary_start + 1, min(summary_start + 6, len(lines))):
                line = lines[i].strip()
                if line and not any(keyword in line.lower() for keyword in ['experience', 'education', 'skills']):
                    summary_lines.append(line)
                elif line and any(keyword in line.lower() for keyword in ['experience', 'education', 'skills']):
                    break
            
            summary = ' '.join(summary_lines)
            if len(summary) > 50:
                return summary
        
        # Fallback: use first meaningful paragraph
        paragraphs = [p.strip() for p in text.split('\n\n') if len(p.strip()) > 100]
        if paragraphs:
            return paragraphs[0][:300] + '...' if len(paragraphs[0]) > 300 else paragraphs[0]
        
        return ''
    
    def extract_address(self, text):
        """Extract address information"""
        # Look for address patterns
        address_patterns = [
            r'\d+\s+[A-Za-z\s,]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln)[,\s]+[A-Za-z\s,]+\d{5}',
            r'[A-Za-z\s,]+,\s*[A-Za-z\s]+\d{5}',
            r'[A-Za-z\s,]+,\s*[A-Z]{2}\s*\d{5}'
        ]
        
        for pattern in address_patterns:
            match = re.search(pattern, text)
            if match:
                return match.group().strip()
        
        return ''
    
    def extract_section(self, text, keywords):
        """Extract a specific section from CV text"""
        lines = text.split('\n')
        section_start = -1
        section_end = len(lines)
        
        # Find section start
        for i, line in enumerate(lines):
            if any(keyword in line.lower() for keyword in keywords):
                section_start = i
                break
        
        if section_start >= 0:
            # Find section end (next major section)
            major_sections = ['experience', 'education', 'skills', 'languages', 'projects', 'certifications']
            for i in range(section_start + 1, len(lines)):
                line_lower = lines[i].lower().strip()
                if any(section in line_lower for section in major_sections if section not in keywords):
                    if len(line_lower) < 50:  # Likely a section header
                        section_end = i
                        break
            
            return '\n'.join(lines[section_start:section_end])
        
        return ''

# Initialize the extractor
cv_extractor = CVExtractor()

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'ocr_available': OCR_BASIC_AVAILABLE,
        'pdf_available': PYMUPDF_AVAILABLE or PDF2IMAGE_AVAILABLE,
        'timestamp': datetime.now().isoformat(),
        'capabilities': {
            'tesseract': OCR_BASIC_AVAILABLE,
            'pymupdf': PYMUPDF_AVAILABLE,
            'pdf2image': PDF2IMAGE_AVAILABLE
        }
    })

@app.route('/extract-cv-from-ocr', methods=['POST'])
def extract_cv_from_ocr():
    """Extract CV data from uploaded image or PDF with enhanced processing"""
    try:
        print("🔍 /extract-cv-from-ocr endpoint called")
        
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        
        uploaded_file = request.files['file']
        user_info = request.form.to_dict()
        
        if uploaded_file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        print(f"📁 Processing file: {uploaded_file.filename}")
        print(f"📊 File size: {len(uploaded_file.read())} bytes")
        uploaded_file.seek(0)  # Reset file pointer
        
        file_content = uploaded_file.read()
        file_extension = uploaded_file.filename.lower().split('.')[-1]
        
        extracted_text = ""
        processing_method = ""
        
        # Process PDF files
        if file_extension == 'pdf':
            print("📄 Processing PDF file...")
            
            if not PYMUPDF_AVAILABLE and not (PDF2IMAGE_AVAILABLE and OCR_BASIC_AVAILABLE):
                return jsonify({
                    'error': 'PDF processing not available. Please install PyMuPDF and pdf2image packages.',
                    'missing_dependencies': {
                        'PyMuPDF': not PYMUPDF_AVAILABLE,
                        'pdf2image': not PDF2IMAGE_AVAILABLE,
                        'OCR': not OCR_BASIC_AVAILABLE
                    }
                }), 400
            
            extracted_text = cv_extractor.extract_text_from_pdf(file_content)
            processing_method = "PDF Processing"
            
        # Process image files
        elif file_extension in ['jpg', 'jpeg', 'png', 'tiff', 'bmp', 'gif']:
            print(f"🖼️ Processing {file_extension.upper()} image file...")
            
            if not OCR_BASIC_AVAILABLE:
                return jsonify({
                    'error': 'Image OCR not available. Please install Tesseract OCR and required Python packages.',
                    'installation_help': 'pip install pytesseract pillow opencv-python'
                }), 400
            
            try:
                image = Image.open(io.BytesIO(file_content))
                print(f"📏 Image size: {image.size}")
                print(f"📷 Image mode: {image.mode}")
                
                extracted_text = cv_extractor.extract_text_from_image(image)
                processing_method = "OCR"
                
            except Exception as img_error:
                print(f"Image processing error: {img_error}")
                return jsonify({'error': f'Failed to process image: {str(img_error)}'}), 400
        
        else:
            return jsonify({
                'error': f'Unsupported file type: {file_extension}',
                'supported_types': ['PDF', 'JPG', 'JPEG', 'PNG', 'TIFF', 'BMP']
            }), 400
        
        print(f"📝 Extracted text length: {len(extracted_text)} characters")
        
        # Check if extraction was successful
        if not extracted_text or len(extracted_text.strip()) < 20:
            return jsonify({
                'error': 'Could not extract meaningful text from the file.',
                'suggestions': [
                    'Ensure the image/PDF is clear and readable',
                    'Try a higher resolution image',
                    'Make sure text is not rotated or skewed',
                    'Check if the file is password protected (for PDFs)'
                ],
                'extracted_text': extracted_text
            }), 400
        
        # Check for error messages in extracted text
        if "PDF processing failed" in extracted_text or "OCR failed" in extracted_text:
            return jsonify({
                'error': extracted_text,
                'processing_method': processing_method
            }), 400
        
        # Extract CV data from the text
        print("🔄 Analyzing extracted text for CV information...")
        cv_data = cv_extractor.extract_cv_data(extracted_text, user_info)
        
        # Validate extracted data
        has_meaningful_data = (
            cv_data['personalInfo']['name'] or 
            cv_data['personalInfo']['email'] or
            len(cv_data['skills']) > 0 or
            len(cv_data['experience']) > 0
        )
        
        if not has_meaningful_data:
            return jsonify({
                'warning': 'Limited information could be extracted from the document.',
                'success': True,
                'data': cv_data,
                'extracted_text': extracted_text[:1000] + "..." if len(extracted_text) > 1000 else extracted_text,
                'file_info': {
                    'filename': uploaded_file.filename,
                    'file_type': file_extension.upper(),
                    'processing_method': processing_method,
                    'text_length': len(extracted_text)
                }
            })
        
        return jsonify({
            'success': True,
            'data': cv_data,
            'extracted_text': extracted_text[:1000] + "..." if len(extracted_text) > 1000 else extracted_text,
            'file_info': {
                'filename': uploaded_file.filename,
                'file_type': file_extension.upper(),
                'processing_method': processing_method,
                'text_length': len(extracted_text),
                'skills_found': len(cv_data['skills']),
                'experience_entries': len(cv_data['experience']),
                'education_entries': len(cv_data['education'])
            }
        })
        
    except Exception as e:
        print(f"❌ Error in /extract-cv-from-ocr: {e}")
        print(f"❌ Traceback: {traceback.format_exc()}")
        return jsonify({
            'error': f'Processing failed: {str(e)}',
            'traceback': traceback.format_exc() if app.debug else None
        }), 500

@app.route('/extract-cv-data', methods=['POST'])
def extract_cv_data():
    """Extract CV data from raw text"""
    try:
        data = request.get_json()
        text = data.get('text', '')
        user_info = data.get('userInfo', {})
        
        if not text or len(text.strip()) < 50:
            return jsonify({'error': 'Please provide more text content'}), 400
        
        print(f"📝 Extracting CV data from {len(text)} characters of text")
        
        cv_data = cv_extractor.extract_cv_data(text, user_info)
        
        return jsonify({
            'success': True,
            'data': cv_data,
            'text_length': len(text)
        })
        
    except Exception as e:
        print(f"❌ Error in /extract-cv-data: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("🚀 Starting Enhanced CV Extraction AI Service...")
    print("📍 Available endpoints:")
    print("   - /health (GET) - Check service status and capabilities")
    print("   - /extract-cv-from-ocr (POST) - Extract from images/PDFs") 
    print("   - /extract-cv-data (POST) - Extract from text")
    print(f"🌐 Server starting on http://localhost:5000")
    print(f"🔧 OCR Available: {OCR_BASIC_AVAILABLE}")
    print(f"📄 PDF Available: {PYMUPDF_AVAILABLE or PDF2IMAGE_AVAILABLE}")
    
    app.run(debug=True, port=5000)