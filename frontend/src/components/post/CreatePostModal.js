import React, { useState, useRef } from 'react';
import { FiX, FiImage } from 'react-icons/fi';
import { createPost } from '../../utils/api';
import './CreatePostModal.css';

const CreatePostModal = ({ onClose, onPostCreated }) => {
  const [step, setStep] = useState('select'); // select | edit | share
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
    setPreviews(selected.map(f => URL.createObjectURL(f)));
    setStep('edit');
  };

  const handleShare = async () => {
    if (!files.length) return;
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      files.forEach(f => formData.append('images', f));
      formData.append('caption', caption);
      formData.append('location', location);
      await createPost(formData);
      onPostCreated && onPostCreated();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="create-post" onClick={e => e.stopPropagation()}>
        <div className="create-post__header">
          <button className="create-post__close" onClick={onClose}><FiX size={22} /></button>
          <h2 className="create-post__title">
            {step === 'select' ? 'Create new post' : step === 'edit' ? 'Crop' : 'Share'}
          </h2>
          {step === 'edit' && (
            <button className="create-post__next" onClick={() => setStep('share')}>Next</button>
          )}
          {step === 'share' && (
            <button className="create-post__next" onClick={handleShare} disabled={loading}>
              {loading ? <span className="spinner" /> : 'Share'}
            </button>
          )}
        </div>

        <div className="create-post__body">
          {step === 'select' && (
            <div className="create-post__select" onClick={() => fileRef.current.click()}>
              <FiImage size={80} strokeWidth={1} color="var(--text-secondary)" />
              <p className="create-post__select-text">Drag photos and videos here</p>
              <button className="btn-primary create-post__select-btn">Select from computer</button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleFiles}
                style={{ display: 'none' }}
              />
            </div>
          )}

          {(step === 'edit' || step === 'share') && (
            <div className="create-post__content">
              <div className="create-post__preview">
                <img src={previews[0]} alt="preview" className="create-post__preview-img" />
                {previews.length > 1 && (
                  <div className="create-post__thumbs">
                    {previews.map((p, i) => (
                      <img key={i} src={p} alt={`preview-${i}`} className="create-post__thumb" />
                    ))}
                  </div>
                )}
              </div>

              {step === 'share' && (
                <div className="create-post__form">
                  <textarea
                    className="create-post__caption"
                    placeholder="Write a caption…"
                    value={caption}
                    onChange={e => setCaption(e.target.value)}
                    maxLength={2200}
                  />
                  <div className="create-post__char-count">{caption.length}/2,200</div>
                  <div className="create-post__divider" />
                  <input
                    type="text"
                    className="create-post__location"
                    placeholder="Add location"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                  />
                  {error && <p className="create-post__error">{error}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;
