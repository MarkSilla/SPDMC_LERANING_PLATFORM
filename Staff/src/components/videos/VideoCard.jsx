import { Link } from 'react-router-dom'
import doctorPortrait from '../../assets/Doctor_Hero.jpg'
export default function VideoCard({ video }) {
  return (
    <Link className="video-card" to={`/video/${video._id}`}>
      <img src={video.thumbnailUrl || doctorPortrait} alt="" />
      <small>{video.category}</small>
      <h3>{video.title}</h3>
      <p>{(video.views || 0).toLocaleString()} views · SPDMC</p>
    </Link>
  )
}
