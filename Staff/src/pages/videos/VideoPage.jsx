import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../../api/client'
import VideoPlayer from '../../components/videos/VideoPlayer'
export default function VideoPage() {
  const { id } = useParams()
  const [v, setV] = useState(null)
  useEffect(() => {
    api
      .get(`/videos/${id}`)
      .then((r) => setV(r.data.video))
      .catch(() => setV(null))
  }, [id])
  if (!v)
    return (
      <main className="page">
        <h1>Video not found</h1>
        <Link to="/videos">Return to library</Link>
      </main>
    )
  return (
    <main className="page">
      <div className="player">
        <VideoPlayer source={v.videoUrl} title={v.title} poster={v.thumbnailUrl} />
      </div>
      <small>{v.category}</small>
      <h1>{v.title}</h1>
      <p>{v.description}</p>
    </main>
  )
}
