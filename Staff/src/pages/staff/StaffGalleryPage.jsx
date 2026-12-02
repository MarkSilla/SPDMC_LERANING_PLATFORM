import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../api/client'

const topics = [
  'Nutrition',
  'Wellness',
  'Heart Health',
  'Mental Health',
  'Preventive Care',
  'Herbal & Integrative Medicine',
]
const emptyForm = { title: '', description: '', category: '', altText: '', published: false }

export default function StaffGalleryPage() {
  const [posts, setPosts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    },
    [previewUrl],
  )

  const loadPosts = () =>
    api
      .get('/admin/gallery')
      .then(({ data }) => setPosts(data.posts || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load gallery posts.'))
      .finally(() => setLoading(false))

  useEffect(() => {
    loadPosts()
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!file) return setError('Choose an infographic image to upload.')
    if (!file.type.startsWith('image/')) return setError('Please choose an image file.')
    if (file.size > 15 * 1024 * 1024) return setError('The maximum image size is 15 MB.')
    setSaving(true)
    try {
      const { data: signature } = await api.post('/admin/gallery/upload-signature')
      const payload = new FormData()
      payload.append('file', file)
      payload.append('api_key', signature.apiKey)
      payload.append('timestamp', String(signature.timestamp))
      payload.append('folder', signature.folder)
      payload.append('signature', signature.signature)
      const { data: uploaded } = await axios.post(
        `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
        payload,
        { timeout: 120000 },
      )
      const { data } = await api.post('/admin/gallery', {
        ...form,
        imageUrl: uploaded.secure_url,
        imagePublicId: uploaded.public_id,
      })
      setPosts((current) => [data.post, ...current])
      setForm(emptyForm)
      setFile(null)
      event.target.reset()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error?.message ||
          'Could not upload the image. Check your connection and try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  const togglePublished = async (post) => {
    try {
      const { data } = await api.patch(`/admin/gallery/${post._id}`, { published: !post.published })
      setPosts((current) => current.map((item) => (item._id === post._id ? data.post : item)))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the post status.')
    }
  }

  const removePost = async (post) => {
    if (!window.confirm(`Delete “${post.title}” and its uploaded image?`)) return
    try {
      await api.delete(`/admin/gallery/${post._id}`)
      setPosts((current) => current.filter((item) => item._id !== post._id))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete this post.')
    }
  }

  return (
    <main className="staff-page staff-gallery-page">
      <header className="staff-page-heading">
        <span className="staff-eyebrow">SPDMC STAFF PORTAL</span>
        <h1>Health awareness gallery</h1>
        <p>Post clinic infographics and health guides for the public gallery.</p>
      </header>

      <form className="staff-editor" onSubmit={submit}>
        <h2 className="staff-gallery-form-title">Add an infographic</h2>
        {error && (
          <div className="staff-error" role="alert">
            {error}
          </div>
        )}
        <label>
          Infographic image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            required
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
          <small className="staff-field-help">JPG, PNG, WebP or AVIF · up to 15 MB</small>
        </label>
        {previewUrl && (
          <img
            className="staff-gallery-upload-preview"
            src={previewUrl}
            alt="Selected infographic preview"
          />
        )}
        <label>
          Title
          <input
            maxLength="160"
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="e.g. Everyday habits for heart health"
          />
        </label>
        <label>
          Short description
          <textarea
            maxLength="3000"
            rows="3"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Add a short context or helpful summary"
          />
        </label>
        <label>
          Topic
          <select
            required
            value={form.category}
            onChange={(event) => setForm({ ...form, category: event.target.value })}
          >
            <option value="">Choose a topic</option>
            {topics.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
        </label>
        <label>
          Image description for accessibility
          <input
            maxLength="240"
            required
            value={form.altText}
            onChange={(event) => setForm({ ...form, altText: event.target.value })}
            placeholder="Briefly describe what the infographic shows"
          />
        </label>
        <label className="staff-publish-toggle">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(event) => setForm({ ...form, published: event.target.checked })}
          />
          Publish this post as soon as it is saved
        </label>
        <div className="staff-form-actions">
          <button disabled={saving} type="submit">
            {saving ? 'Uploading…' : 'Save infographic'}
          </button>
        </div>
      </form>

      <section className="staff-gallery-list-section">
        <header className="staff-section-heading">
          <div>
            <h2>Gallery posts</h2>
            <p>{posts.length} total · published posts appear on the public site</p>
          </div>
        </header>
        {loading ? (
          <p className="staff-analytics-loading">Loading posts…</p>
        ) : posts.length === 0 ? (
          <div className="staff-empty">
            <p>No awareness posts yet. Add the first infographic above.</p>
          </div>
        ) : (
          <div className="staff-gallery-list">
            {posts.map((post) => (
              <article className="staff-gallery-row" key={post._id}>
                <img src={post.imageUrl} alt="" loading="lazy" />
                <div className="staff-gallery-row-copy">
                  <b>{post.title}</b>
                  <span>
                    {post.category} ·{' '}
                    <i className={post.published ? 'published' : ''}>
                      {post.published ? 'Published' : 'Draft'}
                    </i>
                  </span>
                </div>
                <button type="button" onClick={() => togglePublished(post)}>
                  {post.published ? 'Unpublish' : 'Publish'}
                </button>
                <button className="staff-delete" type="button" onClick={() => removePost(post)}>
                  Delete
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
