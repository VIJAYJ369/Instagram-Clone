const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const postStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'instagram-clone/posts',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'mp4', 'webm'],
    resource_type: 'auto',
  },
});

const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'instagram-clone/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [{ width: 400, height: 400, crop: 'fill' }],
  },
});

const storyStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'instagram-clone/stories',
    allowed_formats: ['jpg', 'jpeg', 'png', 'mp4', 'webm'],
    resource_type: 'auto',
  },
});

const uploadPost = multer({ storage: postStorage });
const uploadAvatar = multer({ storage: avatarStorage });
const uploadStory = multer({ storage: storyStorage });

module.exports = { cloudinary, uploadPost, uploadAvatar, uploadStory };
