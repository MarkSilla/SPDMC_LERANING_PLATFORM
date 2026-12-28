import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { api, setToken } from "../../api/client";
export default function AdminDashboardPage() {
  const user = JSON.parse(localStorage.getItem("spdmc-user") || "null");
  const [v, S] = useState([]);
  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((r) => S(r.data.videos || []))
      .catch(() => {});
  }, []);
  if (!user) return <Navigate to="/admin/login" />;
  return (
    <main className="min-h-[65vh] w-full px-3 py-12 sm:px-5 md:py-[70px]">
      <small className="text-[11px] font-bold tracking-[0.13em] text-spdmc-dark">SPDMC ADMIN</small>
      <h1 className="my-5 font-serif text-[clamp(38px,5vw,60px)] font-medium leading-[1.1] tracking-[-0.03em]">Video dashboard</h1>
      <Link className="mb-4 inline-block rounded-[7px] bg-spdmc-green px-[18px] py-[13px] text-sm font-semibold text-white" to="/admin/videos/new">
        Add video
      </Link>
      <button className="ml-3 rounded-md border border-[#dce5dd] px-4 py-2 text-sm text-[#405146] hover:bg-[#f5f9f4]"
        onClick={() => {
          setToken("");
          localStorage.removeItem("spdmc-user");
          location.href = "/";
        }}
      >
        Sign out
      </button>
      {v.map((x) => (
        <article className="border-b border-[#e8eee9] p-4" key={x._id}>
          <b>{x.title}</b> · {x.category} ·{" "}
          {x.published ? "Published" : "Draft"}{" "}
          <Link className="ml-3 font-semibold text-spdmc-dark underline underline-offset-2" to={`/admin/videos/${x._id}/edit`}>Edit</Link>
        </article>
      ))}
    </main>
  );
}
