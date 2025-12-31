import React, { useState } from "react";
import "./AuthForms.css";

export default function AuthForms({ onClose, users, onLogin, onRegister }) {
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    // Login Attempts State
    const [attempts, setAttempts] = useState(3);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isRegister) {
            // REGISTER LOGIC
            if (formData.password !== formData.confirmPassword) {
                alert("Password and confirm password both are must be equal or match");
                return;
            }

            // Check if user already exists
            const existingUser = users.find((u) => u.email === formData.email);
            if (existingUser) {
                alert("Account already exists with this email!");
                return;
            }

            // Successful Registration
            onRegister({
                name: formData.name,
                email: formData.email,
                password: formData.password,
            });

            alert("Your registration has been succesfully please click here to login");
            // Redirect to Login
            setIsRegister(false);
            setFormData({ name: "", email: "", password: "", confirmPassword: "" });
        } else {
            // LOGIN LOGIC
            if (attempts <= 0) {
                alert("You have out of limits please try again later");
                return;
            }

            const user = users.find((u) => u.email === formData.email);

            if (!user) {
                // User not found
                alert("You don't have an account in this application please click here to register");
                setIsRegister(true); // Redirect to register
                return;
            }

            if (user.password !== formData.password) {
                // Wrong password
                const newAttempts = attempts - 1;
                setAttempts(newAttempts);

                if (newAttempts > 0) {
                    alert(`Your credentials are not matched with your register credential and you have ${newAttempts} attempts left`);
                } else {
                    alert("You have out of limits please try again later");
                }
                return;
            }

            // Successful Login
            onLogin(user);
            onClose(); // Close modal
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-form-wrapper">
                <h2 style={{ textAlign: "center", marginBottom: "20px", color: "#eaffec" }}>
                    {isRegister ? "Create Account" : "Welcome Back"}
                </h2>

                <form className="auth-form" onSubmit={handleSubmit}>
                    {isRegister && (
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                className="auth-input"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            className="auth-input"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            className="auth-input"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {isRegister && (
                        <div className="form-group">
                            <label>Confirm Password</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                className="auth-input"
                                placeholder="••••••••"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <button type="submit" className="auth-submit-btn">
                        {isRegister ? "Register" : "Login"}
                    </button>
                </form>

                <p className="auth-toggle-text">
                    {isRegister ? "Already have an account?" : "Don't have an account?"}
                    <span
                        className="auth-toggle-link"
                        onClick={() => setIsRegister(!isRegister)}
                    >
                        {isRegister ? "Login" : "Register"}
                    </span>
                </p>
            </div>
        </div>
    );
}
