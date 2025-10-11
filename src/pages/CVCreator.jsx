import React, { useState } from "react";
import OCRCVCreator from "../components/OCRCVCreator";

export default function CVCreator() {
  const [currentStep, setCurrentStep] = useState('method-selection');
  const [cvData, setCvData] = useState({
    personalInfo: {
      name: "",
      email: "",
      phone: "",
      address: "",
      summary: ""
    },
    skills: [],
    experience: [],
    education: [],
    languages: []
  });

  // Add debugging state
  const [debugMode, setDebugMode] = useState(false);

  const methods = [
    {
      id: 'upload',
      title: '🔍 Upload CV Document',
      description: 'Extract from existing CV (PDF, Image)', 
      component: 'ocr',
      icon: '📄',
      color: '#8b5cf6'
    },
    {
      id: 'text',
      title: '📄 Paste CV Text',
      description: 'Paste your CV content directly',
      component: 'text',
      icon: '📋',
      color: '#f59e0b'
    }
  ];

  const handleMethodSelect = (methodComponent) => {
    console.log("🔄 Method selected:", methodComponent);
    setCurrentStep(methodComponent);
  };

  // Fixed OCR data handler
  const handleOCRDataExtracted = (extractedData) => {
    console.log("🎉 OCR Data received in CVCreator:", extractedData);
    
    if (!extractedData) {
      console.error("❌ No OCR data received!");
      alert("❌ No data received from OCR");
      return;
    }

    // Set the extracted data
    setCvData(extractedData);
    
    // Show extraction results
    setCurrentStep('extracted-preview');
    
    console.log("✅ OCR data set, switched to extracted-preview");
  };

  // Text extraction handler
  const handleTextExtracted = (extractedData) => {
    console.log("🎉 Text Data received:", extractedData);
    setCvData(extractedData);
    setCurrentStep('extracted-preview');
  };

  const handleBack = () => {
    setCurrentStep('method-selection');
    setCvData({
      personalInfo: { name: "", email: "", phone: "", address: "", summary: "" },
      skills: [],
      experience: [],
      education: [],
      languages: []
    });
  };

  const handleNext = () => {
    console.log("✅ Final CV Data:", cvData);
    alert("🎉 CV extraction completed! Ready to generate your CV template.");
    // Here you would typically navigate to template selection or CV preview
  };

  const handleEditData = () => {
    // Since we removed the form, we'll show a simple edit interface
    alert("Edit functionality coming soon! For now, you can re-upload your document or paste updated text.");
    setCurrentStep('method-selection');
  };

  // Debug panel (optional)
  const DebugPanel = () => {
    if (!debugMode) return null;
    
    return (
      <div style={{
        position: 'fixed',
        top: '10px',
        right: '10px',
        background: 'rgba(0,0,0,0.8)',
        color: 'white',
        padding: '10px',
        borderRadius: '5px',
        fontSize: '12px',
        maxWidth: '300px',
        zIndex: 1000
      }}>
        <div>Current Step: {currentStep}</div>
        <div>Data: {cvData.personalInfo.name || 'No name'}</div>
        <button onClick={() => setDebugMode(false)} style={{float: 'right'}}>❌</button>
      </div>
    );
  };

  return (
    <div style={{ padding: '20px', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <DebugPanel />
      
      {/* Method Selection - Only OCR and Text */}
      {currentStep === 'method-selection' && (
        <div style={{ textAlign: 'center', maxWidth: '1000px', margin: '0 auto' }}>
          <h1 style={{ 
            fontSize: '3rem', 
            fontWeight: 'bold', 
            color: '#1e293b', 
            marginBottom: '10px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Create Your CV
          </h1>
          <p style={{ 
            fontSize: '1.2rem', 
            color: '#64748b', 
            marginBottom: '50px' 
          }}>
            Choose how you'd like to extract your CV information:
          </p>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
            gap: '40px',
            padding: '0 20px',
            maxWidth: '800px',
            margin: '0 auto'
          }}>
            {methods.map(method => (
              <div 
                key={method.id}
                style={{
                  backgroundColor: 'white',
                  padding: '40px 30px',
                  borderRadius: '25px',
                  boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  border: '3px solid transparent',
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onClick={() => handleMethodSelect(method.component)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-10px)';
                  e.currentTarget.style.borderColor = method.color;
                  e.currentTarget.style.boxShadow = `0 25px 50px ${method.color}30`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'transparent';
                  e.currentTarget.style.boxShadow = '0 15px 35px rgba(0,0,0,0.1)';
                }}
              >
                {/* Background gradient */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '5px',
                  background: `linear-gradient(135deg, ${method.color}, ${method.color}cc)`
                }} />
                
                <div style={{ fontSize: '4rem', marginBottom: '20px' }}>
                  {method.icon}
                </div>
                <h3 style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: 'bold', 
                  color: '#1e293b', 
                  marginBottom: '15px' 
                }}>
                  {method.title}
                </h3>
                <p style={{ 
                  color: '#64748b', 
                  marginBottom: '25px', 
                  lineHeight: '1.6',
                  fontSize: '1rem'
                }}>
                  {method.description}
                </p>
                <div style={{
                  background: `linear-gradient(135deg, ${method.color}, ${method.color}dd)`,
                  color: 'white',
                  padding: '15px 25px',
                  borderRadius: '15px',
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  transition: 'all 0.3s ease',
                  display: 'inline-block'
                }}>
                  Select This Method
                </div>
              </div>
            ))}
          </div>
          
          {/* Features highlight */}
          <div style={{
            marginTop: '60px',
            padding: '30px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '20px',
            color: 'white',
            textAlign: 'center'
          }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>✨ AI-Powered CV Extraction</h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
              marginTop: '20px'
            }}>
              <div>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🔍</div>
                <div>Smart OCR Technology</div>
              </div>
              <div>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>📄</div>
                <div>PDF & Image Support</div>
              </div>
              <div>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🤖</div>
                <div>AI Data Extraction</div>
              </div>
              <div>
                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⚡</div>
                <div>Instant Processing</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Extracted Data Preview */}
      {currentStep === 'extracted-preview' && (
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: 'white',
            padding: '30px',
            borderRadius: '20px',
            marginBottom: '30px',
            boxShadow: '0 15px 35px rgba(0,0,0,0.2)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🎉</div>
            <h2 style={{ fontSize: '2.2rem', marginBottom: '15px' }}>
              CV Data Extracted Successfully!
            </h2>
            <p style={{ opacity: 0.9, fontSize: '1.1rem' }}>
              We've successfully extracted your CV information. Review the details below.
            </p>
          </div>

          {/* Personal Info */}
          <div style={{ background: 'white', padding: '30px', borderRadius: '20px', marginBottom: '25px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
            <h3 style={{ 
              color: '#1e293b', 
              marginBottom: '20px', 
              fontSize: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <span style={{ fontSize: '1.5rem' }}>👤</span>
              Personal Information
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
              <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ fontWeight: 'bold', color: '#374151', marginBottom: '5px' }}>Name:</div>
                <div style={{ color: '#1f2937' }}>{cvData.personalInfo?.name || 'Not provided'}</div>
              </div>
              <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ fontWeight: 'bold', color: '#374151', marginBottom: '5px' }}>Email:</div>
                <div style={{ color: '#1f2937' }}>{cvData.personalInfo?.email || 'Not provided'}</div>
              </div>
              <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ fontWeight: 'bold', color: '#374151', marginBottom: '5px' }}>Phone:</div>
                <div style={{ color: '#1f2937' }}>{cvData.personalInfo?.phone || 'Not provided'}</div>
              </div>
              <div style={{ padding: '15px', background: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ fontWeight: 'bold', color: '#374151', marginBottom: '5px' }}>Address:</div>
                <div style={{ color: '#1f2937' }}>{cvData.personalInfo?.address || 'Not provided'}</div>
              </div>
            </div>
            {cvData.personalInfo?.summary && (
              <div style={{ marginTop: '20px', padding: '20px', background: '#f0f9ff', borderRadius: '10px', borderLeft: '4px solid #3b82f6' }}>
                <div style={{ fontWeight: 'bold', color: '#374151', marginBottom: '10px' }}>Professional Summary:</div>
                <p style={{ color: '#1f2937', lineHeight: '1.6', margin: 0 }}>{cvData.personalInfo.summary}</p>
              </div>
            )}
          </div>

          {/* Skills */}
          {cvData.skills && cvData.skills.length > 0 && (
            <div style={{ background: 'white', padding: '30px', borderRadius: '20px', marginBottom: '25px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
              <h3 style={{ 
                color: '#1e293b', 
                marginBottom: '20px', 
                fontSize: '1.4rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ fontSize: '1.5rem' }}>🔧</span>
                Technical Skills ({cvData.skills.length})
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {cvData.skills.map((skill, index) => (
                  <div key={index} style={{
                    background: 'linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%)',
                    color: '#0369a1',
                    padding: '10px 18px',
                    borderRadius: '25px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    border: '2px solid transparent',
                    transition: 'all 0.3s'
                  }}>
                    {skill.name} {skill.level && (
                      <span style={{ 
                        opacity: 0.8, 
                        fontSize: '12px',
                        background: '#0369a1',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        marginLeft: '8px'
                      }}>
                        {skill.level}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          {cvData.experience && cvData.experience.length > 0 && (
            <div style={{ background: 'white', padding: '30px', borderRadius: '20px', marginBottom: '25px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
              <h3 style={{ 
                color: '#1e293b', 
                marginBottom: '20px', 
                fontSize: '1.4rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ fontSize: '1.5rem' }}>💼</span>
                Work Experience ({cvData.experience.length})
              </h3>
              {cvData.experience.map((exp, index) => (
                <div key={index} style={{ 
                  borderLeft: '4px solid #3b82f6', 
                  paddingLeft: '25px', 
                  marginBottom: '25px',
                  paddingBottom: '20px',
                  borderBottom: index < cvData.experience.length - 1 ? '1px solid #e5e7eb' : 'none'
                }}>
                  <h4 style={{ color: '#1e293b', marginBottom: '8px', fontSize: '1.2rem' }}>
                    {exp.position}
                  </h4>
                  <div style={{ 
                    display: 'flex', 
                    gap: '15px', 
                    marginBottom: '10px',
                    flexWrap: 'wrap'
                  }}>
                    <p style={{ color: '#6366f1', fontWeight: 'bold', margin: 0 }}>
                      🏢 {exp.company}
                    </p>
                    {exp.duration && (
                      <p style={{ color: '#059669', fontWeight: 'bold', margin: 0 }}>
                        📅 {exp.duration}
                      </p>
                    )}
                  </div>
                  {exp.description && (
                    <p style={{ 
                      color: '#4b5563', 
                      lineHeight: '1.6', 
                      margin: 0,
                      whiteSpace: 'pre-line'
                    }}>
                      {exp.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {cvData.education && cvData.education.length > 0 && (
            <div style={{ background: 'white', padding: '30px', borderRadius: '20px', marginBottom: '25px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
              <h3 style={{ 
                color: '#1e293b', 
                marginBottom: '20px', 
                fontSize: '1.4rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ fontSize: '1.5rem' }}>🎓</span>
                Education ({cvData.education.length})
              </h3>
              {cvData.education.map((edu, index) => (
                <div key={index} style={{ 
                  marginBottom: '20px',
                  padding: '20px',
                  background: '#fefce8',
                  borderRadius: '15px',
                  border: '2px solid #fef3c7'
                }}>
                  <h4 style={{ color: '#1e293b', marginBottom: '8px', fontSize: '1.1rem' }}>
                    {edu.degree}
                  </h4>
                  <div style={{ 
                    display: 'flex', 
                    gap: '15px', 
                    marginBottom: '8px',
                    flexWrap: 'wrap'
                  }}>
                    <p style={{ color: '#d97706', fontWeight: 'bold', margin: 0 }}>
                      🏫 {edu.institution}
                    </p>
                    {edu.year && (
                      <p style={{ color: '#059669', fontWeight: 'bold', margin: 0 }}>
                        📅 {edu.year}
                      </p>
                    )}
                  </div>
                  {edu.description && (
                    <p style={{ color: '#4b5563', margin: 0 }}>{edu.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Languages */}
          {cvData.languages && cvData.languages.length > 0 && (
            <div style={{ background: 'white', padding: '30px', borderRadius: '20px', marginBottom: '30px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
              <h3 style={{ 
                color: '#1e293b', 
                marginBottom: '20px', 
                fontSize: '1.4rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <span style={{ fontSize: '1.5rem' }}>🌍</span>
                Languages ({cvData.languages.length})
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px' }}>
                {cvData.languages.map((lang, index) => (
                  <div key={index} style={{
                    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                    color: '#92400e',
                    padding: '12px 20px',
                    borderRadius: '20px',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    border: '2px solid #f59e0b20'
                  }}>
                    {lang.name} 
                    <span style={{
                      background: '#92400e',
                      color: 'white',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      marginLeft: '8px',
                      fontSize: '12px'
                    }}>
                      {lang.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ 
            display: 'flex', 
            gap: '20px', 
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={handleNext}
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                padding: '18px 35px',
                borderRadius: '15px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 12px 25px rgba(16, 185, 129, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.3)';
              }}
            >
              ✅ Generate CV Template
            </button>
            
            <button
              onClick={handleEditData}
              style={{
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                color: 'white',
                border: 'none',
                padding: '18px 35px',
                borderRadius: '15px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 12px 25px rgba(59, 130, 246, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 8px 20px rgba(59, 130, 246, 0.3)';
              }}
            >
              ✏️ Re-extract Data
            </button>
            
            <button
              onClick={handleBack}
              style={{
                background: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
                color: 'white',
                border: 'none',
                padding: '18px 35px',
                borderRadius: '15px',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s',
                boxShadow: '0 8px 20px rgba(107, 114, 128, 0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 12px 25px rgba(107, 114, 128, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 8px 20px rgba(107, 114, 128, 0.3)';
              }}
            >
              🔙 Start Over
            </button>
          </div>
        </div>
      )}

      {/* OCR Input */}
      {currentStep === 'ocr' && (
        <OCRCVCreator onOCRDataExtracted={handleOCRDataExtracted} />
      )}

      {/* Text Input */}
      {currentStep === 'text' && (
        <TextCVCreator onTextDataExtracted={handleTextExtracted} />
      )}
    </div>
  );
}

// Enhanced Text CV Creator component
function TextCVCreator({ onTextDataExtracted }) {
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const processText = async () => {
    if (!text.trim()) {
      alert('Please enter some CV text first!');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await fetch('http://localhost:5000/extract-cv-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          userInfo: {
            username: 'User',
            email: 'user@example.com'
          }
        })
      });

      const result = await response.json();

      if (result.success) {
        onTextDataExtracted(result.data);
      } else {
        alert('Failed to extract CV data: ' + result.error);
      }
    } catch (error) {
      console.error('Text processing error:', error);
      alert('Error processing text: ' + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const loadSampleText = () => {
    const sampleCV = `John Michael Smith
Software Developer
Email: john.smith@email.com
Phone: +1-555-123-4567
Address: 123 Tech Street, San Francisco, CA 94105

PROFESSIONAL SUMMARY
Experienced software developer with 5+ years of expertise in full-stack web development. Skilled in JavaScript, React, Python, and cloud technologies. Proven track record of delivering high-quality applications and leading development teams.

WORK EXPERIENCE

Senior Software Developer - Google Inc.
March 2021 - Present
• Led development of React-based web applications serving 10M+ users
• Implemented microservices architecture using Python and Docker
• Collaborated with cross-functional teams to deliver features on time
• Mentored junior developers and conducted code reviews

Software Developer - Microsoft Corporation  
June 2019 - February 2021
• Developed responsive web applications using JavaScript and React
• Built RESTful APIs using Node.js and Express
• Worked with MySQL and MongoDB databases
• Participated in agile development methodologies

TECHNICAL SKILLS
Programming Languages: JavaScript, Python, Java, TypeScript, HTML, CSS
Frameworks: React, Node.js, Express, Django, Flask
Databases: MySQL, PostgreSQL, MongoDB
Tools: Git, Docker, AWS, Jenkins, VS Code

EDUCATION
Bachelor of Science in Computer Science
Stanford University, California
Graduated: May 2020
GPA: 3.8/4.0

LANGUAGES
English: Native
Spanish: Fluent  
French: Intermediate`;
    
    setText(sampleCV);
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '25px' }}>
      <div style={{
        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        color: 'white',
        padding: '30px',
        borderRadius: '20px',
        marginBottom: '30px',
        textAlign: 'center',
        boxShadow: '0 15px 35px rgba(0,0,0,0.2)'
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '15px' }}>📋</div>
        <h3 style={{ fontSize: '2rem', marginBottom: '10px' }}>Paste Your CV Text</h3>
        <p style={{ opacity: 0.9, fontSize: '1.1rem' }}>Copy and paste your CV content below and let AI extract the information</p>
      </div>

      <div style={{ background: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 8px 25px rgba(0,0,0,0.1)' }}>
        <div style={{ marginBottom: '20px', textAlign: 'center' }}>
          <button 
            onClick={loadSampleText}
            style={{
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'white',
              border: 'none',
              padding: '12px 25px',
              borderRadius: '15px',
              cursor: 'pointer',
              fontSize: '1rem',
              fontWeight: 'bold',
              boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 20px rgba(16, 185, 129, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.3)';
            }}
          >
            📄 Load Sample CV Text
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Paste your CV content here... or click 'Load Sample CV Text' to see an example

Example format:
John Smith
Email: john@example.com
Phone: +1-555-123-4567

PROFESSIONAL SUMMARY
Your professional summary here...

WORK EXPERIENCE
Position - Company (Dates)
• Achievement 1
• Achievement 2

SKILLS
JavaScript, Python, React, HTML, CSS

EDUCATION
Degree, University, Year`}
          style={{
            width: '100%',
            height: '450px',
            padding: '20px',
            border: '2px solid #e5e7eb',
            borderRadius: '15px',
            fontSize: '14px',
            fontFamily: 'monospace',
            resize: 'vertical',
            lineHeight: '1.5',
            transition: 'border-color 0.3s'
          }}
          onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
          onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
        />

        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <button
            onClick={processText}
            disabled={isProcessing || !text.trim()}
            style={{
              background: isProcessing ? '#9ca3af' : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: 'white',
              border: 'none',
              padding: '18px 35px',
              borderRadius: '15px',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              opacity: !text.trim() ? 0.5 : 1,
              boxShadow: isProcessing ? 'none' : '0 8px 20px rgba(245, 158, 11, 0.3)',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              if (!isProcessing && text.trim()) {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 12px 25px rgba(245, 158, 11, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              if (!isProcessing) {
                e.target.style.boxShadow = '0 8px 20px rgba(245, 158, 11, 0.3)';
              }
            }}
          >
            {isProcessing ? (
              <>
                <span style={{ marginRight: '10px' }}>🔄</span>
                Processing Text...
              </>
            ) : (
              <>
                <span style={{ marginRight: '10px' }}>✨</span>
                Extract CV Data from Text
              </>
            )}
          </button>
        </div>

        {/* Character count */}
        <div style={{ 
          textAlign: 'center', 
          marginTop: '15px',
          color: '#6b7280',
          fontSize: '0.9rem'
        }}>
          {text.length} characters
          {text.length < 100 && text.length > 0 && (
            <span style={{ color: '#f59e0b', marginLeft: '10px' }}>
              ⚠️ Consider adding more details for better extraction
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
