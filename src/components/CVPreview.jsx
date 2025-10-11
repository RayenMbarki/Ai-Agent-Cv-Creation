import React from "react";

export default function CVPreview({ cvData, onBack, onStartOver }) {
  const exportToPDF = () => {
    // In a real application, you would use a library like jsPDF or Puppeteer
    // For now, we'll use the browser's print functionality
    window.print();
  };

  const downloadAsHTML = () => {
    const cvHTML = generateCVHTML(cvData);
    const blob = new Blob([cvHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cvData.personalInfo.name.replace(/\s+/g, '_')}_CV.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const generateCVHTML = (data) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.personalInfo.name} - CV</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 3px solid #3a86ff; padding-bottom: 20px; margin-bottom: 30px; }
        .name { font-size: 2.5em; color: #3a86ff; margin: 0; }
        .contact { margin: 10px 0; }
        .section { margin-bottom: 30px; }
        .section-title { color: #3a86ff; border-bottom: 2px solid #3a86ff; padding-bottom: 5px; margin-bottom: 15px; }
        .item { margin-bottom: 15px; }
        .item-header { font-weight: bold; color: #333; }
        .item-meta { color: #666; font-style: italic; }
        .skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; }
        .skill-item { background: #f8f9fa; padding: 10px; border-radius: 5px; }
        @media print { body { margin: 0; padding: 15px; } }
    </style>
</head>
<body>
    <div class="header">
        <h1 class="name">${data.personalInfo.name}</h1>
        <div class="contact">
            ${data.personalInfo.email} ${data.personalInfo.phone ? '| ' + data.personalInfo.phone : ''}
            ${data.personalInfo.address ? '| ' + data.personalInfo.address : ''}
        </div>
    </div>

    ${data.personalInfo.summary ? `
    <div class="section">
        <h2 class="section-title">Professional Summary</h2>
        <p>${data.personalInfo.summary}</p>
    </div>
    ` : ''}

    ${data.skills.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Skills</h2>
        <div class="skills-grid">
            ${data.skills.map(skill => `
                <div class="skill-item">
                    <strong>${skill.name}</strong> - ${skill.level}
                </div>
            `).join('')}
        </div>
    </div>
    ` : ''}

    ${data.experience.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Work Experience</h2>
        ${data.experience.map(exp => `
            <div class="item">
                <div class="item-header">${exp.position} at ${exp.company}</div>
                <div class="item-meta">${exp.duration}</div>
                <p>${exp.description}</p>
            </div>
        `).join('')}
    </div>
    ` : ''}

    ${data.education.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Education</h2>
        ${data.education.map(edu => `
            <div class="item">
                <div class="item-header">${edu.degree}</div>
                <div class="item-meta">${edu.institution} - ${edu.year}</div>
                ${edu.description ? `<p>${edu.description}</p>` : ''}
            </div>
        `).join('')}
    </div>
    ` : ''}

    ${data.languages.length > 0 ? `
    <div class="section">
        <h2 class="section-title">Languages</h2>
        <div class="skills-grid">
            ${data.languages.map(lang => `
                <div class="skill-item">
                    <strong>${lang.name}</strong> - ${lang.level}
                </div>
            `).join('')}
        </div>
    </div>
    ` : ''}
</body>
</html>
    `;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>CV Preview</h2>
        <div style={styles.actionButtons}>
          <button onClick={exportToPDF} style={styles.exportBtn}>
            Print/Save as PDF
          </button>
          <button onClick={downloadAsHTML} style={styles.exportBtn}>
            Download HTML
          </button>
        </div>
      </div>

      <div style={styles.cvContainer} id="cv-content">
        {/* CV Header */}
        <div style={styles.cvHeader}>
          <h1 style={styles.cvName}>{cvData.personalInfo.name}</h1>
          <div style={styles.cvContact}>
            {cvData.personalInfo.email}
            {cvData.personalInfo.phone && ` | ${cvData.personalInfo.phone}`}
            {cvData.personalInfo.address && ` | ${cvData.personalInfo.address}`}
          </div>
        </div>

        {/* Professional Summary */}
        {cvData.personalInfo.summary && (
          <div style={styles.cvSection}>
            <h2 style={styles.cvSectionTitle}>Professional Summary</h2>
            <p style={styles.cvText}>{cvData.personalInfo.summary}</p>
          </div>
        )}

        {/* Skills */}
        {cvData.skills.length > 0 && (
          <div style={styles.cvSection}>
            <h2 style={styles.cvSectionTitle}>Skills</h2>
            <div style={styles.skillsGrid}>
              {cvData.skills.map((skill, index) => (
                <div key={index} style={styles.skillItem}>
                  <strong>{skill.name}</strong> - {skill.level}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Work Experience */}
        {cvData.experience.length > 0 && (
          <div style={styles.cvSection}>
            <h2 style={styles.cvSectionTitle}>Work Experience</h2>
            {cvData.experience.map((exp, index) => (
              <div key={index} style={styles.cvItem}>
                <div style={styles.cvItemHeader}>
                  {exp.position} at {exp.company}
                </div>
                <div style={styles.cvItemMeta}>{exp.duration}</div>
                <p style={styles.cvText}>{exp.description}</p>
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {cvData.education.length > 0 && (
          <div style={styles.cvSection}>
            <h2 style={styles.cvSectionTitle}>Education</h2>
            {cvData.education.map((edu, index) => (
              <div key={index} style={styles.cvItem}>
                <div style={styles.cvItemHeader}>{edu.degree}</div>
                <div style={styles.cvItemMeta}>
                  {edu.institution} - {edu.year}
                </div>
                {edu.description && <p style={styles.cvText}>{edu.description}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Languages */}
        {cvData.languages.length > 0 && (
          <div style={styles.cvSection}>
            <h2 style={styles.cvSectionTitle}>Languages</h2>
            <div style={styles.skillsGrid}>
              {cvData.languages.map((lang, index) => (
                <div key={index} style={styles.skillItem}>
                  <strong>{lang.name}</strong> - {lang.level}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={styles.buttonGroup}>
        <button onClick={onBack} style={styles.secondaryBtn}>
          Edit CV
        </button>
        <button onClick={onStartOver} style={styles.secondaryBtn}>
          Start Over
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: "#fff",
    borderRadius: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    overflow: "hidden"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 30px",
    backgroundColor: "#f8f9fa",
    borderBottom: "1px solid #dee2e6"
  },
  actionButtons: {
    display: "flex",
    gap: "10px"
  },
  exportBtn: {
    padding: "8px 16px",
    backgroundColor: "#28a745",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px"
  },
  cvContainer: {
    padding: "40px",
    backgroundColor: "#fff",
    fontFamily: "Arial, sans-serif",
    lineHeight: "1.6",
    color: "#333",
    maxWidth: "800px",
    margin: "0 auto"
  },
  cvHeader: {
    textAlign: "center",
    borderBottom: "3px solid #3a86ff",
    paddingBottom: "20px",
    marginBottom: "30px"
  },
  cvName: {
    fontSize: "2.5em",
    color: "#3a86ff",
    margin: 0,
    marginBottom: "10px"
  },
  cvContact: {
    fontSize: "1.1em",
    color: "#666"
  },
  cvSection: {
    marginBottom: "30px"
  },
  cvSectionTitle: {
    color: "#3a86ff",
    borderBottom: "2px solid #3a86ff",
    paddingBottom: "5px",
    marginBottom: "15px",
    fontSize: "1.4em"
  },
  cvItem: {
    marginBottom: "20px"
  },
  cvItemHeader: {
    fontWeight: "bold",
    fontSize: "1.1em",
    color: "#333",
    marginBottom: "5px"
  },
  cvItemMeta: {
    color: "#666",
    fontStyle: "italic",
    marginBottom: "10px"
  },
  cvText: {
    margin: "0 0 10px 0",
    lineHeight: "1.6"
  },
  skillsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "10px"
  },
  skillItem: {
    backgroundColor: "#f8f9fa",
    padding: "10px",
    borderRadius: "5px",
    textAlign: "center"
  },
  buttonGroup: {
    display: "flex",
    gap: "15px",
    justifyContent: "center",
    padding: "20px",
    backgroundColor: "#f8f9fa"
  },
  secondaryBtn: {
    padding: "12px 24px",
    backgroundColor: "#6c757d",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "16px"
  }
};
