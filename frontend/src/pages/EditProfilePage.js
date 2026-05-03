import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateProfile, updateProfilePicture } from '../utils/api';
import './EditProfilePage.css';

const EditProfilePage = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef();

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    username: user?.username || '',
    bio: user?.bio || '',
    website: user?.website || '',
  });
  const [loading, setLoading] = useState(false);
  const [picLoading, setPicLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(user?.profilePicture);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePicChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setPicLoading(true);
    try {
      const formData = new FormData();
      formData.append('profilePicture', file);
      const { data } = await updateProfilePicture(formData);
      updateUser(data.user);
      setSuccess('Profile picture updated!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update picture');
    } finally {
      setPicLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await updateProfile(form);
      updateUser(data.user);
      setSuccess('Profile updated successfully!');
      setTimeout(() => navigate(`/${data.user.username}`), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-profile-page">
      <div className="edit-profile-page__container">
        <h1 className="edit-profile-page__title">Edit Profile</h1>

        {/* Avatar section */}
        <div className="edit-profile-page__avatar-section">
          <div className="edit-profile-page__avatar-wrap">
            <img src={preview} alt={user?.username} className="avatar edit-profile-page__avatar" width={88} height={88} />
            {picLoading && (
              <div className="edit-profile-page__avatar-loading">
                <div className="spinner" />
              </div>
            )}
          </div>
          <div>
            <p className="edit-profile-page__avatar-username">{user?.username}</p>
            <button
              type="button"
              className="edit-profile-page__change-photo"
              onClick={() => fileRef.current.click()}
              disabled={picLoading}
            >
              Change profile photo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handlePicChange}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {/* Form */}
        <form className="edit-profile-page__form" onSubmit={handleSubmit}>
          <div className="edit-profile-page__field">
            <label className="edit-profile-page__label">Name</label>
            <input
              type="text"
              name="fullName"
              className="edit-profile-page__input"
              value={form.fullName}
              onChange={handleChange}
              maxLength={50}
              placeholder="Name"
            />
            <p className="edit-profile-page__hint">
              Help people discover your account by using the name you're known by.
            </p>
          </div>

          <div className="edit-profile-page__field">
            <label className="edit-profile-page__label">Username</label>
            <input
              type="text"
              name="username"
              className="edit-profile-page__input"
              value={form.username}
              onChange={handleChange}
              maxLength={30}
              placeholder="Username"
            />
          </div>

          <div className="edit-profile-page__field">
            <label className="edit-profile-page__label">Website</label>
            <input
              type="url"
              name="website"
              className="edit-profile-page__input"
              value={form.website}
              onChange={handleChange}
              placeholder="Website"
            />
          </div>

          <div className="edit-profile-page__field">
            <label className="edit-profile-page__label">Bio</label>
            <textarea
              name="bio"
              className="edit-profile-page__textarea"
              value={form.bio}
              onChange={handleChange}
              maxLength={150}
              rows={3}
              placeholder="Bio"
            />
            <div className="edit-profile-page__char-count">{form.bio.length} / 150</div>
          </div>

          {success && <p className="edit-profile-page__success">{success}</p>}
          {error && <p className="edit-profile-page__error">{error}</p>}

          <div className="edit-profile-page__actions">
            <button
              type="submit"
              className="btn-primary edit-profile-page__submit"
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : 'Submit'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate(`/${user?.username}`)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfilePage;
