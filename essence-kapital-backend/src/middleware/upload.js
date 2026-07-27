const multer = require('multer')
const { CloudinaryStorage } = require('multer-storage-cloudinary')
const cloudinary = require('../config/cloudinary')

const IMAGE_FORMATS = ['jpg', 'jpeg', 'png', 'webp', 'gif']
const VIDEO_FORMATS = ['mp4', 'mov', 'webm', 'avi', 'mkv', 'm4v']
const ALL_MEDIA = [...IMAGE_FORMATS, ...VIDEO_FORMATS]

function createUploader(folder, formats, sizeLimitMB) {
  const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: async function (req, file) {
      const isVideo = file.mimetype && file.mimetype.startsWith('video/')

      const baseParams = {
        folder: 'essence-kapital/' + folder,
        resource_type: isVideo ? 'video' : 'image',
        allowed_formats: formats || ALL_MEDIA,
      }

      if (isVideo) {
        // VIDEO-SPECIFIC settings — process in background, don't hold connection
        return {
          ...baseParams,
          chunk_size: 6000000,           // 6MB chunks for large uploads
          eager_async: true,              // Process transformations in background
          eager: [
            { quality: 'auto:good', format: 'mp4' },  // Web-friendly version
          ],
          eager_notification_url: undefined, // No webhook needed
        }
      }

      // IMAGE settings
      return {
        ...baseParams,
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      }
    },
  })

  return multer({
    storage: storage,
    limits: {
      fileSize: (sizeLimitMB || 100) * 1024 * 1024,
    },
    fileFilter: function (req, file, cb) {
      const ext = file.originalname.split('.').pop().toLowerCase()
      const allowed = formats || ALL_MEDIA
      if (allowed.indexOf(ext) === -1) {
        return cb(new Error(
          'File type "' + ext + '" not allowed. Accepted: ' + allowed.join(', ')
        ), false)
      }
      cb(null, true)
    },
  })
}

const uploadImage = createUploader('general', IMAGE_FORMATS, 25)
const uploadMedia = createUploader('media', ALL_MEDIA, 200)
const uploadProductImage = createUploader('products', ALL_MEDIA, 200)
const uploadProjectImage = createUploader('portfolio', ALL_MEDIA, 200)

module.exports = {
  uploadImage,
  uploadMedia,
  uploadProductImage,
  uploadProjectImage,
}