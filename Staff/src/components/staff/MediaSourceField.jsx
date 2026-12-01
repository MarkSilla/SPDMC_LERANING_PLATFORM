import { useRef, useState } from 'react'
import { detectMediaLink } from '../../utils/mediaLink'

export default function MediaSourceField({ value, onChange, file, onFileChange }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const detected = value ? detectMediaLink(value) : null
  const pick = (next) => {
    if (next && !next.type.startsWith('video/')) return
    onFileChange(next || null)
    if (next) onChange('')
  }
  return (
    <div
      className={`source-field ${dragging ? 'source-dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        pick(e.dataTransfer.files?.[0])
      }}
    >
      <div className="source-input-row">
        <span className="source-icon">▶</span>
        <input
          aria-label="Video file or video link"
          type="text"
          autoComplete="url"
          spellCheck="false"
          value={file?.name || value}
          onChange={(e) => {
            onFileChange(null)
            onChange(e.target.value)
          }}
          onPaste={(event) => {
            const pastedText = event.clipboardData.getData('text').trim()
            if (pastedText) {
              event.preventDefault()
              onFileChange(null)
              onChange(pastedText)
            }
          }}
          placeholder="Paste a YouTube/Facebook link or drop a video file"
        />
        <input
          ref={inputRef}
          className="visually-hidden"
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
          onChange={(e) => pick(e.target.files?.[0])}
        />
        <button
          type="button"
          className="choose-file-button"
          onClick={() => inputRef.current?.click()}
        >
          {file ? 'Change file' : 'Choose file'}
        </button>
      </div>
      <div className="source-help">
        {file
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB selected · MP4, WebM or MOV`
          : detected
            ? detected.message
            : 'One source field for video uploads and links. Public Facebook videos can be embedded.'}
      </div>
      {file && (
        <button
          className="remove-source"
          type="button"
          onClick={() => {
            pick(null)
            if (inputRef.current) inputRef.current.value = ''
          }}
        >
          Remove selected file
        </button>
      )}
    </div>
  )
}
