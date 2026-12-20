import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Auth() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === "register") {
        await api.post("/auth/register", form);
        setMode("login");
        setMsg("Registered! Please log in.");
      } else {
        const res = await api.post("/auth/login", form);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
        navigate("/app");
      }
    } catch (err) {
      setMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="auth">
      <h1 className="brand big">HireFit<span>.</span></h1>
      <p className="tagline">See how well your resume fits the job.</p>
      <form className="card" onSubmit={handleSubmit}>
        <h2>{mode === "login" ? "Welcome back" : "Create account"}</h2>
        {mode === "register" && (
          <input name="name" placeholder="Name" onChange={handleChange} />
        )}
        <input name="email" placeholder="Email" onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} />
        <button type="submit" className="btn fire">
          {mode === "login" ? "Login" : "Register"}
        </button>
        <p className="msg">{msg}</p>
        <p className="switch">
          {mode === "login" ? "New here? " : "Have an account? "}
          <span onClick={() => { setMode(mode === "login" ? "register" : "login"); setMsg(""); }}>
            {mode === "login" ? "Register" : "Login"}
          </span>
        </p>
      </form>
    </div>
  );
}