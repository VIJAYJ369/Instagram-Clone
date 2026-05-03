# 📸 Instagram Clone — MERN Stack

A full-featured Instagram clone built with MongoDB Atlas, Express.js, React, and Node.js.

---

## 🌟 Features

- **Authentication** — Register, login, JWT-protected routes
- **Posts** — Create (multi-image), like, comment, delete, save
- **Stories** — 24-hour expiring stories with auto-progress viewer
- **Explore** — Discover posts from users you don't follow
- **Profile** — Edit profile, follow/unfollow, profile grid
- **Real-time Messaging** — Socket.IO powered DMs with typing indicators
- **Notifications** — Like, comment, follow notifications with unread count
- **Search** — Search users by username or full name
- **Responsive** — Mobile-first with bottom nav on small screens
- **Cloud Media** — Image/video uploads via Cloudinary

---

## 🗂️ Project Structure

```
instagram-clone/
├── backend/               # Express + Node.js API
│   ├── config/            # Cloudinary config
│   ├── controllers/       # Route handlers
│   ├── middleware/        # Auth middleware
│   ├── models/            # Mongoose schemas
│   ├── routes/            # Express routers
│   └── server.js          # Entry point
└── frontend/              # React app
    └── src/
        ├── components/    # Reusable UI components
        ├── context/       # Auth + Socket context
        ├── pages/         # Page components
        └── utils/         # Axios API helpers
```

---

## ⚙️ Setup Instructions

### 1. MongoDB Atlas Setup

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com) and create a free account
2. Create a new **Cluster** (free M0 tier is fine)
3. Click **Connect** → **Connect your application**
4. Copy the connection string — it looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/instagram_clone?retryWrites=true&w=majority
   ```
5. Replace `<username>` and `<password>` with your Atlas credentials
6. In **Network Access**, add `0.0.0.0/0` to allow all IPs (for development)

### 2. Cloudinary Setup

1. Go to [https://cloudinary.com](https://cloudinary.com) and create a free account
2. From your Dashboard, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**

### 3. Backend Setup

```bash
cd backend
npm install

# Create your .env file
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/instagram_clone?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:3000
```

Start backend:
```bash
npm run dev      # Development (nodemon)
npm start        # Production
```

### 4. Frontend Setup

```bash
cd frontend
npm install

# Create your .env file
cp .env.example .env
```

Edit `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

Start frontend:
```bash
npm start
```

The app will open at **http://localhost:3000**

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/:username` | Get profile |
| PUT | `/api/users/profile` | Update profile |
| PUT | `/api/users/profile-picture` | Update avatar |
| POST | `/api/users/:id/follow` | Follow/unfollow |
| GET | `/api/users/search?q=` | Search users |
| GET | `/api/users/suggestions` | Suggested users |
| POST | `/api/users/save/:postId` | Save/unsave post |
| GET | `/api/users/saved` | Get saved posts |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts/feed` | Feed posts |
| GET | `/api/posts/explore` | Explore posts |
| POST | `/api/posts` | Create post |
| GET | `/api/posts/:id` | Get single post |
| POST | `/api/posts/:id/like` | Like/unlike |
| DELETE | `/api/posts/:id` | Delete post |

### Comments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/comments/:postId` | Get comments |
| POST | `/api/comments/:postId` | Add comment |
| DELETE | `/api/comments/:id` | Delete comment |
| POST | `/api/comments/:id/like` | Like comment |
| POST | `/api/comments/:id/reply` | Reply to comment |

### Stories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stories` | Get stories |
| POST | `/api/stories` | Create story |
| PUT | `/api/stories/:id/view` | Mark as viewed |
| DELETE | `/api/stories/:id` | Delete story |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/conversations` | All conversations |
| GET | `/api/messages/:userId` | Get messages |
| POST | `/api/messages/:userId` | Send message |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Get notifications |
| PUT | `/api/notifications/read` | Mark all read |
| GET | `/api/notifications/unread-count` | Get unread count |

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT + bcryptjs |
| Real-time | Socket.IO |
| Media | Cloudinary |
| Icons | React Icons (Feather) |
| Date | date-fns |

---

## 🚀 Deployment Tips

### Backend (e.g. Render / Railway)
- Set all environment variables from `.env.example`
- Set `NODE_ENV=production`
- The `CLIENT_URL` must match your frontend deployment URL

### Frontend (e.g. Vercel / Netlify)
- Set `REACT_APP_API_URL` to your backend URL
- Set `REACT_APP_SOCKET_URL` to your backend URL
- Run `npm run build` → deploy the `build/` folder

---

## 📝 License

MIT — free to use for learning and personal projects.
