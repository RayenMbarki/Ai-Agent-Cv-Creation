import React, { useState } from "react";

export default function OCRCVCreator({ onOCRDataExtracted }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [processingProgress, setProcessingProgress] = useState("");

  const handleFileSelect = (file) => {
    if (file) {
      // Support both images and PDFs
      const validTypes = [
        'image/jpeg', 'image/png', 'image/tiff', 'image/bmp', 'image/gif',
        'application/pdf'
      ];
      
      if (!validTypes.includes(file.type)) {
        alert('Please select a valid file (JPG, PNG, TIFF, BMP, GIF, PDF)');
        return;
      }

      if (file.size > 50 * 1024 * 1024) { // 50MB limit for PDFs
        alert('File size must be less than 50MB');
        return;
      }

      setSelectedFile(file);
      console.log("📁 File selected:", file.name, file.type, `${(file.size / 1024 / 1024).toFixed(2)}MB`);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const processFile = async () => {
    if (!selectedFile) {
      alert('Please select a file first!');
      return;
    }

    setIsProcessing(true);
    setProcessingProgress("Starting OCR processing...");
    console.log("🔄 Processing file with OCR...");

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      
      // Add user info
      const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
      formData.append('username', currentUser.username || 'User');
      formData.append('email', currentUser.email || 'user@example.com');

      console.log("🌐 Sending file to OCR service...");
      const response = await fetch('http://localhost:5000/extract-cv-from-ocr', {
        method: 'POST',
        body: formData
      });

      console.log("📡 OCR response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("✅ OCR result:", result);

      if (!result.success) {
        throw new Error(result.error || 'OCR extraction failed');
      }

      const extractedData = result.data;
      const extractedText = result.extracted_text;

      setExtractedText(extractedText || "");
      console.log("🎉 OCR extraction successful!");
      
      // Call parent component with extracted data
      onOCRDataExtracted(extractedData);
      alert('✅ CV data extracted successfully from your document!');

    } catch (error) {
      console.error('❌ OCR processing error:', error);
      alert(`❌ Error: ${error.message}`);
    } finally {
      setIsProcessing(false);
      setProcessingProgress("");
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setExtractedText("");
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3>🔍 OCR CV Extractor</h3>
        <p>Upload your existing CV image and let AI extract all information automatically!</p>
      </div>

      {/* File Upload Area */}
      <div 
        style={{
          ...styles.uploadArea,
          ...(dragActive ? styles.uploadAreaActive : {}),
        }}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {!selectedFile ? (
          <div style={styles.uploadPrompt}>
            <div style={styles.uploadIcon}>📄</div>
            <h4>Drag & Drop your CV here</h4>
            <p>or click to browse files</p>
            <div style={styles.supportedFormats}>
              <span>Supported: JPG, PNG, TIFF, BMP, GIF, PDF</span>
              <span>Max size: 50MB</span>
            </div>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.tiff,.bmp,.gif,.pdf"
              onChange={handleFileInputChange}
              style={styles.fileInput}
            />
          </div>
        ) : (
          <div style={styles.fileSelected}>
            <div style={styles.fileInfo}>
              <div style={styles.fileIcon}>🖼️</div>
              <div>
                <h4>{selectedFile.name}</h4>
                <p>
                  {selectedFile.type} • {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
            <button 
              style={styles.clearBtn}
              onClick={clearFile}
              disabled={isProcessing}
            >
              ❌
            </button>
          </div>
        )}
      </div>

      {/* Process Button */}
      {selectedFile && (
        <div style={styles.processControls}>
          <button 
            style={{
              ...styles.processBtn,
              ...(isProcessing ? styles.processBtnDisabled : {})
            }}
            onClick={processFile}
            disabled={isProcessing}
          >
            {isProcessing ? '🔄 Processing...' : '✨ Extract CV Data with OCR'}
          </button>
        </div>
      )}

      {/* Processing Progress */}
      {isProcessing && (
        <div style={styles.progressContainer}>
          <div style={styles.progressBarWrapper}>
            <div style={styles.progressBar}>
              <div style={{ ...styles.progressFill, width: `${processingProgress}%` }} />
            </div>
          </div>
          <div style={styles.progressText}>
            {processingProgress < 100 ? `Processing: ${processingProgress}%` : 'Processing complete!'}
          </div>
        </div>
      )}

      {/* Extracted Text Display */}
      {extractedText && (
        <div style={styles.extractedResult}>
          <h4>📝 Extracted Text:</h4>
          <div style={styles.extractedContent}>
            {extractedText}
          </div>
        </div>
      )}

      {/* Instructions */}
      <div style={styles.instructions}>
        <h4>💡 How to use OCR CV Extractor:</h4>
        <ol>
          <li><strong>Prepare your CV:</strong> Take a clear photo or screenshot of your CV</li>
          <li><strong>Upload:</strong> Drag & drop or click to select your CV image</li>
          <li><strong>Process:</strong> Click "Extract CV Data with OCR" to analyze</li>
          <li><strong>Review:</strong> Check the extracted information and edit if needed</li>
        </ol>
        
        <div style={styles.tips}>
          <h5>📋 Tips for better results:</h5>
          <ul>
            <li>Use high-resolution images (clear and sharp text)</li>
            <li>Ensure good contrast (dark text on light background)</li>
            <li>Keep text horizontal (not rotated or skewed)</li>
            <li>Avoid shadows or reflections on the document</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '25px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    borderRadius: '15px',
    color: 'white',
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
  },
  header: {
    textAlign: 'center',
    marginBottom: '25px'
  },
  uploadArea: {
    border: '3px dashed rgba(255,255,255,0.3)',
    borderRadius: '15px',
    padding: '40px 20px',
    textAlign: 'center',
    margin: '20px 0',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    position: 'relative'
  },
  uploadAreaActive: {
    borderColor: 'rgba(255,255,255,0.8)',
    background: 'rgba(255,255,255,0.05)',
    transform: 'translateY(-2px)'
  },
  uploadPrompt: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  uploadIcon: {
    fontSize: '48px',
    marginBottom: '15px'
  },
  supportedFormats: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    fontSize: '14px',
    opacity: 0.7,
    marginTop: '10px'
  },
  fileInput: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0,
    cursor: 'pointer'
  },
  fileSelected: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'rgba(255,255,255,0.1)',
    padding: '20px',
    borderRadius: '10px'
  },
  fileInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px'
  },
  fileIcon: {
    fontSize: '32px'
  },
  clearBtn: {
    background: 'rgba(239, 68, 68, 0.2)',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '50%',
    cursor: 'pointer',
    fontSize: '16px',
    transition: 'all 0.3s'
  },
  processControls: {
    textAlign: 'center',
    margin: '25px 0'
  },
  processBtn: {
    padding: '15px 30px',
    background: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '25px',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.3s'
  },
  processBtnDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed'
  },
  progressContainer: {
    textAlign: 'center',
    margin: '15px 0'
  },
  progressBarWrapper: {
    background: 'rgba(255,255,255,0.2)',
    borderRadius: '10px',
    overflow: 'hidden',
    height: '10px',
    margin: '10px 0'
  },
  progressBar: {
    background: '#10b981',
    height: '100%',
    transition: 'width 0.3s ease'
  },
  progressText: {
    fontSize: '14px',
    color: 'white',
    marginTop: '5px'
  },
  extractedResult: {
    background: 'rgba(255,255,255,0.1)',
    padding: '20px',
    borderRadius: '15px',
    margin: '20px 0',
    borderLeft: '5px solid #10b981'
  },
  extractedContent: {
    background: 'rgba(255,255,255,0.9)',
    color: '#1f2937',
    padding: '15px',
    borderRadius: '10px',
    marginTop: '10px',
    maxHeight: '300px',
    overflowY: 'auto',
    lineHeight: '1.6',
    fontFamily: 'monospace',
    fontSize: '14px',
    whiteSpace: 'pre-wrap'
  },
  instructions: {
    background: 'rgba(255,255,255,0.1)',
    padding: '20px',
    borderRadius: '10px',
    marginTop: '25px'
  },
  tips: {
    marginTop: '15px',
    paddingTop: '15px',
    borderTop: '1px solid rgba(255,255,255,0.2)'
  }
};