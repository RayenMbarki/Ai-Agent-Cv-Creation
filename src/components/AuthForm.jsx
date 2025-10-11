import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function AuthForm({ type }) {
  const [form, setForm] = useState({ email: "", password: "", username: "" });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear specific error when user starts typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = "Please enter a valid email";
    }

    // Password validation
    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    // Username validation for registration
    if (type === "register") {
      if (!form.username) {
        newErrors.username = "Username is required";
      } else if (form.username.length < 3) {
        newErrors.username = "Username must be at least 3 characters";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      if (type === "login") {
        // Check if user exists in localStorage
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        const user = users.find(u => u.email === form.email && u.password === form.password);
        
        if (user) {
          localStorage.setItem("currentUser", JSON.stringify(user));
          setMessage("Login successful! Redirecting...");
          setTimeout(() => navigate("/dashboard"), 1500);
        } else {
          setMessage("Invalid email or password");
        }
      } else {
        // Registration
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        
        // Check if user already exists
        if (users.find(u => u.email === form.email)) {
          setMessage("User with this email already exists");
          return;
        }

        // Add new user
        const newUser = {
          id: Date.now(),
          username: form.username,
          email: form.email,
          password: form.password,
          createdAt: new Date().toISOString()
        };

        users.push(newUser);
        localStorage.setItem("users", JSON.stringify(users));
        setMessage("Registration successful! Please login.");
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.logo}>MOSTA9BLI</h1>
      <h2>{type === "login" ? "Login" : "Register"}</h2>
      
      {message && (
        <div style={{
          ...styles.message,
          backgroundColor: message.includes("successful") ? "#d4edda" : "#f8d7da",
          color: message.includes("successful") ? "#155724" : "#721c24"
        }}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        {type === "register" && (
          <div style={styles.inputGroup}>
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              required
              style={{
                ...styles.input,
                borderColor: errors.username ? "#dc3545" : "#ddd"
              }}
            />
            {errors.username && <span style={styles.error}>{errors.username}</span>}
          </div>
        )}
        
        <div style={styles.inputGroup}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            style={{
              ...styles.input,
              borderColor: errors.email ? "#dc3545" : "#ddd"
            }}
          />
          {errors.email && <span style={styles.error}>{errors.email}</span>}
        </div>
        
        <div style={styles.inputGroup}>
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            style={{
              ...styles.input,
              borderColor: errors.password ? "#dc3545" : "#ddd"
            }}
          />
          {errors.password && <span style={styles.error}>{errors.password}</span>}
        </div>
        
        <button 
          type="submit" 
          style={{
            ...styles.button,
            opacity: isLoading ? 0.7 : 1,
            cursor: isLoading ? "not-allowed" : "pointer"
          }}
          disabled={isLoading}
        >
          {isLoading ? "Processing..." : (type === "login" ? "Login" : "Register")}
        </button>
      </form>
      
      <p>
        {type === "login" ? (
          <>
            Don't have an account? <Link to="/register" style={styles.link}>Register</Link>
          </>
        ) : (
          <>
            Already have an account? <Link to="/login" style={styles.link}>Login</Link>
          </>
        )}
      </p>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "400px",
    margin: "80px auto",
    padding: "20px",
    border: "1px solid #ccc",
    borderRadius: "10px",
    textAlign: "center",
    fontFamily: "Arial",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
  },
  logo: {
    color: "#3a86ff",
    marginBottom: "10px"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    marginTop: "20px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    textAlign: "left"
  },
  input: {
    padding: "12px",
    fontSize: "16px",
    border: "1px solid #ddd",
    borderRadius: "5px",
    transition: "border-color 0.3s"
  },
  button: {
    padding: "12px",
    backgroundColor: "#3a86ff",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
    borderRadius: "5px",
    fontWeight: "bold",
    transition: "background-color 0.3s"
  },
  error: {
    color: "#dc3545",
    fontSize: "14px",
    marginTop: "5px"
  },
  message: {
    padding: "10px",
    borderRadius: "5px",
    marginBottom: "15px",
    border: "1px solid",
    borderColor: "transparent"
  },
  link: {
    color: "#3a86ff",
    textDecoration: "none",
    fontWeight: "bold"
  }
};
