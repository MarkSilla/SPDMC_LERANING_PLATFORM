import { buildFacebookReelEmbed } from "../../utils/facebookReel";

export default function FacebookReelEmbed({ url, title, className = "" }) {
  const reel = buildFacebookReelEmbed(url);
  if (!reel) return null;

  return (
    <div className={`w-full ${className}`}>
      <div className="relative mx-auto aspect-[9/16] w-full max-w-[420px] overflow-hidden rounded-xl bg-[#101411]">
        <iframe
          className="absolute inset-0 size-full border-0"
          src={reel.facebookEmbedUrl}
          title={title}
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <a
        className="mt-2 inline-flex text-sm font-semibold text-spdmc-dark underline underline-offset-2"
        href={reel.facebookUrl}
        target="_blank"
        rel="noreferrer"
      >
        Watch on Facebook
      </a>
    </div>
  );
}
