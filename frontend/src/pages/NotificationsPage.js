import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { getNotifications, markNotificationsRead } from '../utils/api';
import './NotificationsPage.css';

const typeIcon = { like: '❤️', comment: '💬', follow: '👤', mention: '@', reply: '↩️' };

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getNotifications();
        setNotifications(data.notifications);
        markNotificationsRead().catch(() => {});
      } catch {} finally { setLoading(false); }
    };
    fetch();
  }, []);

  const getMessage = (n) => {
    switch (n.type) {
      case 'like': return 'liked your photo.';
      case 'comment': return `commented: "${n.message?.substring(0, 30)}${n.message?.length > 30 ? '…' : ''}"`;
      case 'follow': return 'started following you.';
      case 'reply': return 'replied to your comment.';
      default: return 'interacted with your post.';
    }
  };

  return (
    <div className="notifs-page">
      <h1 className="notifs-page__title">Notifications</h1>
      {loading ? (
        <div className="notifs-page__loading"><div className="spinner dark" /></div>
      ) : notifications.length === 0 ? (
        <div className="notifs-page__empty">
          <p>No notifications yet</p>
        </div>
      ) : (
        <div className="notifs-page__list">
          {notifications.map(n => (
            <div key={n._id} className={`notifs-page__item ${!n.isRead ? 'notifs-page__item--unread' : ''}`}>
              <Link to={`/${n.sender?.username}`}>
                <img src={n.sender?.profilePicture} alt={n.sender?.username} className="avatar" width={44} height={44} />
              </Link>
              <p className="notifs-page__text">
                <Link to={`/${n.sender?.username}`} className="notifs-page__sender">{n.sender?.username}</Link>
                {' '}{getMessage(n)}
                {' '}
                <span className="notifs-page__time">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
              </p>
              {n.post && (
                <Link to={`/p/${n.post._id}`} className="notifs-page__post-thumb">
                  <img src={n.post.images?.[0]} alt="post" width={44} height={44} className="notifs-page__thumb-img" />
                </Link>
              )}
              <span className="notifs-page__type-icon">{typeIcon[n.type]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
