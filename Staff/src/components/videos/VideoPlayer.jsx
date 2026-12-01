import { detectMediaLink } from '../../utils/mediaLink'

export default function VideoPlayer({ source, title, poster }) {
  const media = detectMediaLink(source || '')
  if (media.provider === 'youtube' || media.provider === 'facebook')
    return (
      <iframe
        className="video-embed"
        src={media.embedUrl}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    )
  if (media.provider === 'file-url')
    return (
      <video className="video-native" controls playsInline src={media.embedUrl} poster={poster} />
    )
  return <div className="video-source-error">This video source is unavailable.</div>
}
