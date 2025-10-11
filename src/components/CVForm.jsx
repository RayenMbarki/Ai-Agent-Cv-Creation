import React, { useState } from "react";
import OCRCVCreator from './OCRCVCreator';

export default function CVForm({ initialData, onUpdate, onNext, onBack }) {
  const [cvData, setCvData] = useState(initialData);

  const updatePersonalInfo = (field, value) => {
    const updated = {
      ...cvData,
      personalInfo: { ...cvData.personalInfo, [field]: value }
    };
    setCvData(updated);
    onUpdate(updated);
  };

  const updateSkills = (index, field, value) => {
    const updated = { ...cvData };
    if (field === 'delete') {
      updated.skills.splice(index, 1);
    } else {
      updated.skills[index] = { ...updated.skills[index], [field]: value };
    }
    setCvData(updated);
    onUpdate(updated);
  };

  const addSkill = () => {
    const updated = {
      ...cvData,
      skills: [...cvData.skills, { name: "", level: "Beginner" }]
    };
    setCvData(updated);
    onUpdate(updated);
  };

  const updateExperience = (index, field, value) => {
    const updated = { ...cvData };
    if (field === 'delete') {
      updated.experience.splice(index, 1);
    } else {
      updated.experience[index] = { ...updated.experience[index], [field]: value };
    }
    setCvData(updated);
    onUpdate(updated);
  };

  const addExperience = () => {
    const updated = {
      ...cvData,
      experience: [...cvData.experience, { position: "", company: "", duration: "", description: "" }]
    };
    setCvData(updated);
    onUpdate(updated);
  };

  const updateEducation = (index, field, value) => {
    const updated = { ...cvData };
    if (field === 'delete') {
      updated.education.splice(index, 1);
    } else {
      updated.education[index] = { ...updated.education[index], [field]: value };
    }
    setCvData(updated);
    onUpdate(updated);
  };

  const addEducation = () => {
    const updated = {
      ...cvData,
      education: [...cvData.education, { institution: "", degree: "", year: "", description: "" }]
    };
    setCvData(updated);
    onUpdate(updated);
  };

  const updateLanguages = (index, field, value) => {
    const updated = { ...cvData };
    if (field === 'delete') {
      updated.languages.splice(index, 1);
    } else {
      updated.languages[index] = { ...updated.languages[index], [field]: value };
    }
    setCvData(updated);
    onUpdate(updated);
  };

  const addLanguage = () => {
    const updated = {
      ...cvData,
      languages: [...cvData.languages, { name: "", level: "Beginner" }]
    };
    setCvData(updated);
    onUpdate(updated);
  };

  const creationMethods = [
    { id: 'form', title: '✏️ Manual Form', description: 'Fill out a detailed form' },
    { id: 'voice', title: '🎤 Voice Recording', description: 'Record yourself talking' },
    { id: 'ocr', title: '🔍 Upload CV', description: 'Extract from existing CV/document' }
  ];

  return (
    <div style={styles.container}>
      <h2>Edit Your CV Information</h2>
      <p style={styles.subtitle}>Review and modify the information extracted from your paragraph:</p>

      {/* Personal Information */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Personal Information</h3>
        <div style={styles.grid}>
          <div style={styles.inputGroup}>
            <label>Full Name</label>
            <input
              type="text"
              value={cvData.personalInfo.name}
              onChange={(e) => updatePersonalInfo('name', e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label>Email</label>
            <input
              type="email"
              value={cvData.personalInfo.email}
              onChange={(e) => updatePersonalInfo('email', e.target.value)}
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label>Phone</label>
            <input
              type="text"
              value={cvData.personalInfo.phone}
              onChange={(e) => updatePersonalInfo('phone', e.target.value)}
              placeholder="Your phone number"
              style={styles.input}
            />
          </div>
          <div style={styles.inputGroup}>
            <label>Address</label>
            <input
              type="text"
              value={cvData.personalInfo.address}
              onChange={(e) => updatePersonalInfo('address', e.target.value)}
              placeholder="Your address"
              style={styles.input}
            />
          </div>
        </div>
        <div style={styles.inputGroup}>
          <label>Professional Summary</label>
          <textarea
            value={cvData.personalInfo.summary}
            onChange={(e) => updatePersonalInfo('summary', e.target.value)}
            style={styles.textarea}
            rows={4}
          />
        </div>
      </div>

      {/* Skills */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Skills</h3>
          <button onClick={addSkill} style={styles.addBtn}>Add Skill</button>
        </div>
        {cvData.skills.map((skill, index) => (
          <div key={index} style={styles.itemRow}>
            <input
              type="text"
              value={skill.name}
              onChange={(e) => updateSkills(index, 'name', e.target.value)}
              placeholder="Skill name"
              style={styles.input}
            />
            <select
              value={skill.level}
              onChange={(e) => updateSkills(index, 'level', e.target.value)}
              style={styles.select}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
            <button 
              onClick={() => updateSkills(index, 'delete')}
              style={styles.deleteBtn}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {/* Experience */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Work Experience</h3>
          <button onClick={addExperience} style={styles.addBtn}>Add Experience</button>
        </div>
        {cvData.experience.map((exp, index) => (
          <div key={index} style={styles.experienceItem}>
            <div style={styles.grid}>
              <input
                type="text"
                value={exp.position}
                onChange={(e) => updateExperience(index, 'position', e.target.value)}
                placeholder="Job position"
                style={styles.input}
              />
              <input
                type="text"
                value={exp.company}
                onChange={(e) => updateExperience(index, 'company', e.target.value)}
                placeholder="Company name"
                style={styles.input}
              />
              <input
                type="text"
                value={exp.duration}
                onChange={(e) => updateExperience(index, 'duration', e.target.value)}
                placeholder="Duration (e.g., Jan 2020 - Present)"
                style={styles.input}
              />
            </div>
            <textarea
              value={exp.description}
              onChange={(e) => updateExperience(index, 'description', e.target.value)}
              placeholder="Job responsibilities and achievements"
              style={styles.textarea}
              rows={3}
            />
            <button 
              onClick={() => updateExperience(index, 'delete')}
              style={styles.deleteBtn}
            >
              Delete Experience
            </button>
          </div>
        ))}
      </div>

      {/* Education */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Education</h3>
          <button onClick={addEducation} style={styles.addBtn}>Add Education</button>
        </div>
        {cvData.education.map((edu, index) => (
          <div key={index} style={styles.experienceItem}>
            <div style={styles.grid}>
              <input
                type="text"
                value={edu.institution}
                onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                placeholder="Institution name"
                style={styles.input}
              />
              <input
                type="text"
                value={edu.degree}
                onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                placeholder="Degree/Certificate"
                style={styles.input}
              />
              <input
                type="text"
                value={edu.year}
                onChange={(e) => updateEducation(index, 'year', e.target.value)}
                placeholder="Year or duration"
                style={styles.input}
              />
            </div>
            <textarea
              value={edu.description}
              onChange={(e) => updateEducation(index, 'description', e.target.value)}
              placeholder="Additional details (optional)"
              style={styles.textarea}
              rows={2}
            />
            <button 
              onClick={() => updateEducation(index, 'delete')}
              style={styles.deleteBtn}
            >
              Delete Education
            </button>
          </div>
        ))}
      </div>

      {/* Languages */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h3 style={styles.sectionTitle}>Languages</h3>
          <button onClick={addLanguage} style={styles.addBtn}>Add Language</button>
        </div>
        {cvData.languages.map((lang, index) => (
          <div key={index} style={styles.itemRow}>
            <input
              type="text"
              value={lang.name}
              onChange={(e) => updateLanguages(index, 'name', e.target.value)}
              placeholder="Language name"
              style={styles.input}
            />
            <select
              value={lang.level}
              onChange={(e) => updateLanguages(index, 'level', e.target.value)}
              style={styles.select}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Native">Native</option>
              <option value="Fluent">Fluent</option>
            </select>
            <button 
              onClick={() => updateLanguages(index, 'delete')}
              style={styles.deleteBtn}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <div style={styles.buttonGroup}>
        <button onClick={onBack} style={styles.secondaryBtn}>
          Start Over
        </button>
        <button onClick={onNext} style={styles.primaryBtn}>
          Preview CV
        </button>
      </div>

      {/* Method Selection */}
      <div style={styles.methodSection}>
        <h3 style={styles.methodTitle}>Select CV Creation Method</h3>
        <div style={styles.methodOptions}>
          {creationMethods.map((method) => (
            <div key={method.id} style={styles.methodCard}>
              <h4 style={styles.methodName}>{method.title}</h4>
              <p style={styles.methodDescription}>{method.description}</p>
              <button 
                onClick={() => setSelectedMethod(method.id)} 
                style={styles.methodSelectBtn}
              >
                {selectedMethod === method.id ? 'Selected' : 'Select'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {selectedMethod === 'ocr' && (
        <OCRCVCreator onOCRDataExtracted={handleVoiceDataExtracted} />
      )}
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: "#fff",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  subtitle: {
    color: "#666",
    marginBottom: "30px"
  },
  section: {
    marginBottom: "30px",
    paddingBottom: "20px",
    borderBottom: "1px solid #eee"
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "15px"
  },
  sectionTitle: {
    color: "#3a86ff",
    margin: 0
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "15px",
    marginBottom: "15px"
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "5px"
  },
  input: {
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    fontSize: "14px"
  },
  textarea: {
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    fontSize: "14px",
    fontFamily: "Arial, sans-serif",
    resize: "vertical"
  },
  select: {
    padding: "10px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    fontSize: "14px",
    backgroundColor: "#fff"
  },
  itemRow: {
    display: "flex",
    gap: "15px",
    alignItems: "center",
    marginBottom: "10px"
  },
  experienceItem: {
    border: "1px solid #eee",
    padding: "15px",
    borderRadius: "5px",
    marginBottom: "15px"
  },
  addBtn: {
    padding: "8px 16px",
    backgroundColor: "#28a745",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px"
  },
  deleteBtn: {
    padding: "8px 16px",
    backgroundColor: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px",
    whiteSpace: "nowrap"
  },
  buttonGroup: {
    display: "flex",
    gap: "15px",
    justifyContent: "center",
    marginTop: "30px"
  },
  primaryBtn: {
    padding: "12px 24px",
    backgroundColor: "#3a86ff",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "bold"
  },
  secondaryBtn: {
    padding: "12px 24px",
    backgroundColor: "#6c757d",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "16px"
  },
  methodSection: {
    marginTop: "40px",
    paddingTop: "20px",
    borderTop: "1px solid #eee"
  },
  methodTitle: {
    color: "#333",
    margin: 0,
    marginBottom: "15px"
  },
  methodOptions: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px"
  },
  methodCard: {
    backgroundColor: "#f9f9f9",
    padding: "15px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    transition: "transform 0.2s",
    cursor: "pointer"
  },
  methodName: {
    margin: 0,
    fontSize: "16px",
    color: "#3a86ff"
  },
  methodDescription: {
    fontSize: "14px",
    color: "#666",
    marginBottom: "10px"
  },
  methodSelectBtn: {
    padding: "10px 20px",
    backgroundColor: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px",
    width: "100%",
    textAlign: "center"
  }
};
