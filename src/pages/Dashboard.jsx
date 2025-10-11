import React from "react";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  if (!currentUser) {
    navigate("/login");
    return null;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>MOSTA9BLI</h1>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Logout
        </button>
      </div>
      
      <div style={styles.content}>
        <h2 style={styles.welcome}>Welcome, {currentUser.username}!</h2>
        <div style={styles.userInfo}>
          <p><strong>Email:</strong> {currentUser.email}</p>
          <p><strong>Member since:</strong> {new Date(currentUser.createdAt).toLocaleDateString()}</p>
        </div>
        
        <div style={styles.features}>
          <h3>Dashboard Features</h3>
          <div style={styles.featureGrid}>
            <div style={styles.featureCard} onClick={() => navigate("/cv-creator")}>
              <h4>🎯 CV Creator</h4>
              <p>Create your professional CV with AI assistance. Just write about yourself and let AI help structure your CV!</p>
              <button style={styles.featureButton}>Create CV</button>
            </div>
            <div style={styles.featureCard}>
              <h4>👤 Profile Management</h4>
              <p>Manage your personal information and preferences</p>
              <button style={styles.featureButton}>Manage Profile</button>
            </div>
            <div style={styles.featureCard}>
              <h4>⚙️ Settings</h4>
              <p>Configure your account settings and privacy options</p>
              <button style={styles.featureButton}>Open Settings</button>
            </div>
            <div style={styles.featureCard}>
              <h4>📊 Activity</h4>
              <p>View your recent activity and usage statistics</p>
              <button style={styles.featureButton}>View Activity</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#f8f9fa"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 40px",
    backgroundColor: "#fff",
    borderBottom: "1px solid #dee2e6",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  logo: {
    color: "#3a86ff",
    margin: 0
  },
  logoutBtn: {
    padding: "8px 16px",
    backgroundColor: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold"
  },
  content: {
    maxWidth: "800px",
    margin: "40px auto",
    padding: "0 20px"
  },
  welcome: {
    color: "#333",
    textAlign: "center",
    marginBottom: "30px"
  },
  userInfo: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "30px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  features: {
    backgroundColor: "#fff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
  },
  featureGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginTop: "20px"
  },
  featureCard: {
    padding: "20px",
    border: "1px solid #dee2e6",
    borderRadius: "8px",
    textAlign: "center",
    cursor: "pointer",
    transition: "transform 0.2s, box-shadow 0.2s",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 4px 8px rgba(0,0,0,0.1)"
    }
  },
  featureButton: {
    marginTop: "10px",
    padding: "8px 16px",
    backgroundColor: "#3a86ff",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "bold"
  }
};
