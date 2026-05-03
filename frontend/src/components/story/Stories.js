import React, { useState, useEffect } from 'react';
import { getStories } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import StoryViewer from './StoryViewer';
import './Stories.css';

const Stories = () => {
  const { user } = useAuth();
  const [storyGroups, setStoryGroups] = useState([]);
  const [viewing, setViewing] = useState(null);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const { data } = await getStories();
        setStoryGroups(data.stories);
      } catch {}
    };
    fetchStories();
  }, []);

  return (
    <div className="stories">
      <div className="stories__list">
        {storyGroups.map((group, i) => (
          <button key={i} className="stories__item" onClick={() => setViewing(i)}>
            <div className={`stories__ring ${group.hasUnviewed ? 'stories__ring--active' : 'stories__ring--viewed'}`}>
              <img src={group.user.profilePicture} alt={group.user.username} className="stories__avatar avatar" width={56} height={56} />
            </div>
            <span className="stories__username">{group.user._id === user._id ? 'Your story' : group.user.username}</span>
          </button>
        ))}
        {storyGroups.length === 0 && (
          <p className="stories__empty">No stories from people you follow</p>
        )}
      </div>
      {viewing !== null && (
        <StoryViewer
          storyGroups={storyGroups}
          initialIndex={viewing}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  );
};

export default Stories;
