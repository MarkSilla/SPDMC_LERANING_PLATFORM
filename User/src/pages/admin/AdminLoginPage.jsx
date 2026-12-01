import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, setToken } from "../../api/client";
export default function AdminLoginPage() {
  const [error, E] = useState("");
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(
        "/auth/login",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      setToken(data.token);
      localStorage.setItem("spdmc-user", JSON.stringify(data.user));
      nav("/admin");
    } catch (x) {
      E(x.response?.data?.message || "Sign in failed");
    }
  };
  return (
    <main className="page narrow">
      <h1>Staff sign in</h1>
      <form onSubmit={submit}>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" required />
        </label>
        <p>{error}</p>
        <button className="button">Sign in</button>
      </form>
    </main>
  );
}
