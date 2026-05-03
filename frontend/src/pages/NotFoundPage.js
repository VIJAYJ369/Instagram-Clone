import React from 'react';
import { Link } from 'react-router-dom';
import './NotFoundPage.css';

const NotFoundPage = () => (
  <div className="not-found-page">
    <h1 className="not-found-page__code">404</h1>
    <p className="not-found-page__msg">Sorry, this page isn't available.</p>
    <p className="not-found-page__sub">
      The link you followed may be broken, or the page may have been removed.{' '}
      <Link to="/" className="not-found-page__link">Go back to Instagram.</Link>
    </p>
  </div>
);

export default NotFoundPage;
