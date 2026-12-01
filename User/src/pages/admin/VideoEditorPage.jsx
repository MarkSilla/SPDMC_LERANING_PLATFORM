import { useState } from "react";
import { useNavigate, useParams, Navigate } from "react-router-dom";
import { api } from "../../api/client";
import { videoCategories } from "../../data/clinic";
export default function VideoEditorPage() {
  const user = JSON.parse(localStorage.getItem("spdmc-user") || "null");
  const [id] = [useParams().id];
  const nav = useNavigate();
  const [v, S] = useState({
    title: "",
    description: "",
    category: "",
    videoUrl: "",
    thumbnailUrl: "",
    published: false,
  });
  const [error, E] = useState("");
  if (!user) return <Navigate to="/admin/login" />;
  const submit = async (e) => {
    e.preventDefault();
    try {
      await (id
        ? api.patch(`/admin/videos/${id}`, v)
        : api.post("/admin/videos", v));
      nav("/admin");
    } catch (x) {
      E(x.response?.data?.message || "Could not save video");
    }
  };
  return (
    <main className="page narrow">
      <h1>{id ? "Edit" : "Add"} video</h1>
      <form onSubmit={submit}>
        <label>
          Title
          <input
            required
            maxLength="160"
            value={v.title}
            onChange={(e) => S({ ...v, title: e.target.value })}
          />
        </label>
        <label>
          Description
          <textarea
            required
            value={v.description}
            onChange={(e) => S({ ...v, description: e.target.value })}
          />
        </label>
        <label>
          Category
          <select
            required
            value={v.category}
            onChange={(e) => S({ ...v, category: e.target.value })}
          >
            <option value="">Choose</option>
            {videoCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Video URL
          <input
            required
            value={v.videoUrl}
            onChange={(e) => S({ ...v, videoUrl: e.target.value })}
          />
        </label>
        <label>
          Thumbnail URL
          <input
            value={v.thumbnailUrl}
            onChange={(e) => S({ ...v, thumbnailUrl: e.target.value })}
          />
        </label>
        <label>
          <input
            type="checkbox"
            checked={v.published}
            onChange={(e) => S({ ...v, published: e.target.checked })}
          />{" "}
          Publish
        </label>
        <p>{error}</p>
        <button className="button">Save video</button>
      </form>
    </main>
  );
}
