import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../api/client'

const categories = ['Patient Stories', 'Certificates', 'Awards', 'Milestones', 'Clinic Events']
const emptyForm = {
  title: '',
  description: '',
  category: '',
  altText: '',
  eventDate: '',
  published: false,
}

export default function StaffHighlightsPage() {
  const [posts, setPosts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [files, setFiles] = useState([])
  const [altTexts, setAltTexts] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const previewUrls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files])

  useEffect(
    () => () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url))
    },
    [previewUrls],
  )

  const loadPosts = () =>
    api
      .get('/admin/highlights')
      .then(({ data }) => setPosts(data.posts || []))
      .catch((err) => setError(err.response?.data?.message || 'Could not load clinic highlights.'))
      .finally(() => setLoading(false))

  useEffect(() => {
    loadPosts()
  }, [])

  const chooseImages = (event) => {
    const selectedFiles = Array.from(event.target.files || [])
    const keyFor = (file) => `${file.name}-${file.size}-${file.lastModified}`
    const existingKeys = new Set(files.map(keyFor))
    const additions = selectedFiles.filter((file) => !existingKeys.has(keyFor(file)))
    if (files.length + additions.length > 7) {
      setError(`This post can contain up to 7 photos. You already selected ${files.length}.`)
      event.target.value = ''
      return
    }
    const existingAltTexts = new Map(files.map((file, index) => [keyFor(file), altTexts[index]]))
    const combinedFiles = [...files, ...additions]
    setError('')
    setFiles(combinedFiles)
    setAltTexts(
      combinedFiles.map(
        (file, index) =>
          existingAltTexts.get(keyFor(file)) ||
          `${form.title || 'Clinic highlight'} photo ${index + 1}`,
      ),
    )
    event.target.value = ''
  }

  const removeSelectedImage = (removeIndex) => {
    setFiles((current) => current.filter((_, index) => index !== removeIndex))
    setAltTexts((current) => current.filter((_, index) => index !== removeIndex))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (files.length < 1) return setError('Choose at least one image for this clinic highlight.')
    if (files.length > 7) return setError('Choose up to 7 images for each highlight.')
    if (files.some((file) => !file.type.startsWith('image/')))
      return setError('Please choose image files only.')
    if (files.some((file) => file.size > 15 * 1024 * 1024))
      return setError('Each image must be 15 MB or smaller.')
    setSaving(true)
    try {
      const { data: signature } = await api.post('/admin/highlights/upload-signature')
      const images = await Promise.all(
        files.map(async (file, index) => {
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
          return {
            url: uploaded.secure_url,
            publicId: uploaded.public_id,
            altText: altTexts[index],
          }
        }),
      )
      const { data } = await api.post('/admin/highlights', {
        ...form,
        images,
        eventDate: form.eventDate || null,
      })
      setPosts((current) => [data.post, ...current])
      setForm(emptyForm)
      setFiles([])
      setAltTexts([])
      event.target.reset()
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error?.message ||
          'Could not upload this highlight. Check your connection and try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  const togglePublished = async (post) => {
    try {
      const { data } = await api.patch(`/admin/highlights/${post._id}`, {
        published: !post.published,
      })
      setPosts((current) => current.map((item) => (item._id === post._id ? data.post : item)))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update the highlight status.')
    }
  }

  const removePost = async (post) => {
    if (!window.confirm(`Delete “${post.title}” and its uploaded image?`)) return
    try {
      await api.delete(`/admin/highlights/${post._id}`)
      setPosts((current) => current.filter((item) => item._id !== post._id))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete this highlight.')
    }
  }

  return (
    <main className="staff-page staff-gallery-page">
      <header className="staff-page-heading">
        <span className="staff-eyebrow">SPDMC STAFF PORTAL</span>
        <h1>Clinic Updates &amp; Highlights</h1>
        <p>Share clinic awards, certificates, milestones, events, and patient stories.</p>
      </header>

      <form className="staff-editor" onSubmit={submit}>
        <h2 className="staff-gallery-form-title">Add a clinic highlight</h2>
        {error && (
          <div className="staff-error" role="alert">
            {error}
          </div>
        )}
        <label>
          Highlight images
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            onChange={chooseImages}
          />
          <small className="staff-field-help">
            Add photos one by one or select several at once. New selections append to this post up
            to the 7-photo limit.
          </small>
          <small className="staff-field-help">
            Choose 1–7 images · JPG, PNG, WebP or AVIF · up to 15 MB each
          </small>
          <small className="staff-field-help">
            All selected photos stay together in one post and share one title and caption.
          </small>
        </label>
        {files.length > 0 && (
          <div className="staff-highlight-image-grid">
            {files.map((file, index) => (
              <div
                className="staff-highlight-image-preview"
                key={`${file.name}-${file.lastModified}`}
              >
                <button
                  className="staff-highlight-photo-remove"
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => removeSelectedImage(index)}
                >
                  ×
                </button>
                <img src={previewUrls[index]} alt={`Selected photo ${index + 1}`} />
                <label>
                  Photo {index + 1} description
                  <input
                    maxLength="240"
                    required
                    value={altTexts[index] || ''}
                    onChange={(event) =>
                      setAltTexts((current) =>
                        current.map((text, itemIndex) =>
                          itemIndex === index ? event.target.value : text,
                        ),
                      )
                    }
                  />
                </label>
              </div>
            ))}
          </div>
        )}
        <label>
          Title
          <input
            maxLength="160"
            required
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
            placeholder="e.g. Recognized for integrative wellness care"
          />
        </label>
        <label>
          Caption / details
          <textarea
            maxLength="3000"
            rows="4"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            placeholder="Share what this award, milestone, or story means to the clinic"
          />
          {form.category === 'Patient Stories' && (
            <small className="staff-field-help">
              Keep patient stories anonymous and share them only with permission.
            </small>
          )}
        </label>
        <div className="staff-highlight-fields">
          <label>
            Highlight type
            <select
              required
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
            >
              <option value="">Choose a type</option>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            Event / achievement date <span className="staff-optional-label">Optional</span>
            <input
              type="date"
              value={form.eventDate}
              onChange={(event) => setForm({ ...form, eventDate: event.target.value })}
            />
          </label>
        </div>
        <label className="staff-publish-toggle">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(event) => setForm({ ...form, published: event.target.checked })}
          />
          Publish this highlight as soon as it is saved
        </label>
        <div className="staff-form-actions">
          <button disabled={saving} type="submit">
            {saving ? 'Uploading…' : 'Save highlight'}
          </button>
        </div>
      </form>

      <section className="staff-gallery-list-section">
        <header className="staff-section-heading">
          <div>
            <h2>Clinic highlights</h2>
            <p>{posts.length} total · published posts appear on the public site</p>
          </div>
        </header>
        {loading ? (
          <p className="staff-analytics-loading">Loading highlights…</p>
        ) : posts.length === 0 ? (
          <div className="staff-empty">
            <p>No highlights yet. Add the first one above.</p>
          </div>
        ) : (
          <div className="staff-gallery-list">
            {posts.map((post) => (
              <article className="staff-gallery-row" key={post._id}>
                <img src={post.images?.[0]?.url || post.imageUrl} alt="" loading="lazy" />
                <div className="staff-gallery-row-copy">
                  <b>{post.title}</b>
                  <span>
                    {post.category} · {post.createdBy?.name || 'SPDMC Staff'} ·{' '}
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
