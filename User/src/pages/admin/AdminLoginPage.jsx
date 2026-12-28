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
    <main className="mx-auto min-h-[65vh] w-full max-w-[700px] px-3 py-12 sm:px-5 md:py-[70px]">
      <h1 className="my-5 font-serif text-[clamp(38px,5vw,60px)] font-medium leading-[1.1] tracking-[-0.03em]">Staff sign in</h1>
      <form className="grid gap-4 rounded-xl border border-[#e8eee9] bg-white p-6" onSubmit={submit}>
        <label className="block text-[13px] text-[#405146]">
          Email
          <input className="my-1.5 mb-4 w-full rounded-md border border-[#dce5dd] p-3 focus:border-spdmc-green focus:outline-2 focus:outline-[#22a12e]/25" name="email" type="email" required />
        </label>
        <label className="block text-[13px] text-[#405146]">
          Password
          <input className="my-1.5 mb-4 w-full rounded-md border border-[#dce5dd] p-3 focus:border-spdmc-green focus:outline-2 focus:outline-[#22a12e]/25" name="password" type="password" required />
        </label>
        <p className="m-0 text-sm text-red-700">{error}</p>
        <button className="mt-2 inline-block w-max rounded-[7px] bg-spdmc-green px-[18px] py-[13px] text-sm font-semibold text-white">Sign in</button>
      </form>
    </main>
  );
}
