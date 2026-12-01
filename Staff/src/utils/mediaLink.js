const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtube-nocookie.com',
])
const FACEBOOK_HOSTS = new Set([
  'facebook.com',
  'www.facebook.com',
  'm.facebook.com',
  'fb.watch',
  'www.fb.watch',
])

export function detectMediaLink(input = '') {
  let url
  try {
    url = new URL(input.trim())
  } catch {
    return {
      provider: 'invalid',
      embedUrl: '',
      message: 'Paste a valid video link or choose a video file.',
    }
  }
  if (!['http:', 'https:'].includes(url.protocol))
    return {
      provider: 'invalid',
      embedUrl: '',
      message: 'Use a secure YouTube, Facebook, or direct video link.',
    }
  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  if (YOUTUBE_HOSTS.has(url.hostname.toLowerCase())) {
    const id =
      host === 'youtu.be'
        ? url.pathname.split('/').filter(Boolean)[0]
        : url.searchParams.get('v') || url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1]
    return id
      ? {
          provider: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`,
          message: 'YouTube link detected.',
        }
      : { provider: 'invalid', embedUrl: '', message: 'That YouTube URL does not include a video.' }
  }
  if (FACEBOOK_HOSTS.has(url.hostname.toLowerCase()))
    return {
      provider: 'facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url.href)}&show_text=false&width=720`,
      message:
        'Facebook link detected. It must be a public video post URL to embed; /share/r/ links may need to be replaced with the direct post link.',
    }
  if (/\.(mp4|webm|mov|m4v)(?:$|\?)/i.test(url.href))
    return { provider: 'file-url', embedUrl: url.href, message: 'Direct video link detected.' }
  return {
    provider: 'invalid',
    embedUrl: '',
    message: 'Supported sources: YouTube, Facebook, or a direct video file link.',
  }
}

export function mediaPreviewUrl(input) {
  return detectMediaLink(input).embedUrl
}
