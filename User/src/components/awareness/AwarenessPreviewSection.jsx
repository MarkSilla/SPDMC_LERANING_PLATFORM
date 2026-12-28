import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";

export default function AwarenessPreviewSection() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    api
      .get("/gallery")
      .then(({ data }) => setPosts((data.posts || []).slice(0, 4)))
      .catch(() => setPosts([]));
  }, []);

  return (
    <section className="awareness-home-section w-full px-3 py-8 sm:px-5">
      <div className="mb-6 flex w-full items-end justify-between gap-4">
        <div>
          <small className="text-[11px] font-bold tracking-[0.13em] text-spdmc-dark">HEALTH AWARENESS</small>
          <h2 className="mb-0 mt-1.5 font-serif text-[clamp(25px,3vw,32px)] font-medium text-[#20372a]">Everyday guidance for your wellbeing.</h2>
        </div>
        <Link to="/health-awareness">Browse all guides →</Link>
      </div>

      {posts.length > 0 ? (
        <div className="-mx-3 flex snap-x snap-mandatory gap-[22px] overflow-x-auto px-3 pb-2 sm:-mx-5 sm:px-5 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4">
          {posts.map((post) => (
            <Link
              className="awareness-card group flex w-[84vw] max-w-[340px] min-w-0 shrink-0 snap-start flex-col overflow-hidden rounded-[13px] border border-[#e8eee9] bg-white text-left transition duration-200 hover:-translate-y-[3px] hover:shadow-[0_12px_30px_rgba(24,65,35,0.1)] md:w-auto md:max-w-none md:shrink md:snap-none"
              key={post._id}
              to="/health-awareness"
              aria-label={`Browse health guide: ${post.title}`}
            >
              <span className="relative block overflow-hidden bg-[#f3f7f3]">
                <img className="block h-[300px] w-full object-contain transition duration-300 group-hover:scale-[1.025]" src={post.imageUrl} alt={post.altText} loading="lazy" />
              </span>
              <span className="flex flex-col items-start gap-2 p-4 pb-5">
                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-spdmc-dark">{post.category}</span>
                <strong className="text-[17px] leading-[1.35]">{post.title}</strong>
                {post.description && (
                  <span className="line-clamp-3 text-[13px] leading-relaxed text-[#6e7a72]">{post.description}</span>
                )}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#f5f9f4] p-5 text-sm text-[#6e7a72]">
          <p className="m-0">Health awareness guides from the clinic will appear here.</p>
          <Link to="/health-awareness">Visit the health gallery →</Link>
        </div>
      )}
    </section>
  );
}
