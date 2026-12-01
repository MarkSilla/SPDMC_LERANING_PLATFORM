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
    <main className="page">
      <small>SPDMC ADMIN</small>
      <h1>Video dashboard</h1>
      <Link className="button" to="/admin/videos/new">
        Add video
      </Link>
      <button
        onClick={() => {
          setToken("");
          localStorage.removeItem("spdmc-user");
          location.href = "/";
        }}
      >
        Sign out
      </button>
      {v.map((x) => (
        <article className="admin-row" key={x._id}>
          <b>{x.title}</b> · {x.category} ·{" "}
          {x.published ? "Published" : "Draft"}{" "}
          <Link to={`/admin/videos/${x._id}/edit`}>Edit</Link>
        </article>
      ))}
    </main>
  );
}
