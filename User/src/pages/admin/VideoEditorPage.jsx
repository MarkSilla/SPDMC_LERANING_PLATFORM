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
    <main className="mx-auto min-h-[65vh] w-full max-w-[700px] px-3 py-12 sm:px-5 md:py-[70px]">
      <h1 className="my-5 font-serif text-[clamp(38px,5vw,60px)] font-medium leading-[1.1] tracking-[-0.03em]">{id ? "Edit" : "Add"} video</h1>
      <form className="grid gap-4 rounded-xl border border-[#e8eee9] bg-white p-6" onSubmit={submit}>
        <label className="block text-[13px] text-[#405146]">
          Title
          <input
            className="my-1.5 mb-4 w-full rounded-md border border-[#dce5dd] p-3 focus:border-spdmc-green focus:outline-2 focus:outline-[#22a12e]/25"
            required
            maxLength="160"
            value={v.title}
            onChange={(e) => S({ ...v, title: e.target.value })}
          />
        </label>
        <label className="block text-[13px] text-[#405146]">
          Description
          <textarea
            className="my-1.5 mb-4 min-h-32 w-full rounded-md border border-[#dce5dd] p-3 focus:border-spdmc-green focus:outline-2 focus:outline-[#22a12e]/25"
            required
            value={v.description}
            onChange={(e) => S({ ...v, description: e.target.value })}
          />
        </label>
        <label className="block text-[13px] text-[#405146]">
          Category
          <select
            className="my-1.5 mb-4 w-full rounded-md border border-[#dce5dd] p-3 focus:border-spdmc-green focus:outline-2 focus:outline-[#22a12e]/25"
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
        <label className="block text-[13px] text-[#405146]">
          Video URL
          <input
            className="my-1.5 mb-4 w-full rounded-md border border-[#dce5dd] p-3 focus:border-spdmc-green focus:outline-2 focus:outline-[#22a12e]/25"
            required
            value={v.videoUrl}
            onChange={(e) => S({ ...v, videoUrl: e.target.value })}
          />
        </label>
        <label className="block text-[13px] text-[#405146]">
          Thumbnail URL
          <input
            className="my-1.5 mb-4 w-full rounded-md border border-[#dce5dd] p-3 focus:border-spdmc-green focus:outline-2 focus:outline-[#22a12e]/25"
            value={v.thumbnailUrl}
            onChange={(e) => S({ ...v, thumbnailUrl: e.target.value })}
          />
        </label>
        <label className="flex items-center gap-2 text-[13px] text-[#405146]">
          <input
            className="size-4 w-auto accent-spdmc-green"
            type="checkbox"
            checked={v.published}
            onChange={(e) => S({ ...v, published: e.target.checked })}
          />{" "}
          Publish
        </label>
        <p className="m-0 text-sm text-red-700">{error}</p>
        <button className="mt-2 inline-block w-max rounded-[7px] bg-spdmc-green px-[18px] py-[13px] text-sm font-semibold text-white">Save video</button>
      </form>
    </main>
  );
}
