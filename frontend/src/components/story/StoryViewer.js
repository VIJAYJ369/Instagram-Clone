import React, { useState, useEffect } from 'react';
import { FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { viewStory } from '../../utils/api';
import './StoryViewer.css';

const StoryViewer = ({ storyGroups, initialIndex, onClose }) => {
  const [groupIndex, setGroupIndex] = useState(initialIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const group = storyGroups[groupIndex];
  const story = group?.stories[storyIndex];

  useEffect(() => {
    if (!story) return;
    viewStory(story._id).catch(() => {});
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          goNext();
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [groupIndex, storyIndex]);

  const goNext = () => {
    if (storyIndex < group.stories.length - 1) {
      setStoryIndex(storyIndex + 1);
    } else if (groupIndex < storyGroups.length - 1) {
      setGroupIndex(groupIndex + 1);
      setStoryIndex(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (storyIndex > 0) {
      setStoryIndex(storyIndex - 1);
    } else if (groupIndex > 0) {
      setGroupIndex(groupIndex - 1);
      setStoryIndex(0);
    }
  };

  if (!story) return null;

  return (
    <div className="story-viewer" onClick={onClose}>
      <div className="story-viewer__container" onClick={e => e.stopPropagation()}>
        {/* Progress bars */}
        <div className="story-viewer__progress">
          {group.stories.map((_, i) => (
            <div key={i} className="story-viewer__progress-bar">
              <div
                className="story-viewer__progress-fill"
                style={{ width: i < storyIndex ? '100%' : i === storyIndex ? `${progress}%` : '0%' }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="story-viewer__header">
          <Link to={`/${group.user.username}`} className="story-viewer__user" onClick={onClose}>
            <img src={group.user.profilePicture} alt={group.user.username} className="avatar" width={32} height={32} />
            <span className="story-viewer__username">{group.user.username}</span>
            <span className="story-viewer__time">{formatDistanceToNow(new Date(story.createdAt), { addSuffix: true })}</span>
          </Link>
          <button className="story-viewer__close" onClick={onClose}><FiX size={24} color="#fff" /></button>
        </div>

        {/* Media */}
        {story.mediaType === 'video' ? (
          <video src={story.media} autoPlay muted loop className="story-viewer__media" />
        ) : (
          <img src={story.media} alt="story" className="story-viewer__media" />
        )}

        {/* Navigation */}
        <button className="story-viewer__nav story-viewer__nav--prev" onClick={goPrev}><FiChevronLeft size={32} /></button>
        <button className="story-viewer__nav story-viewer__nav--next" onClick={goNext}><FiChevronRight size={32} /></button>
      </div>
    </div>
  );
};

export default StoryViewer;
