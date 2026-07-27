const cloudinary = require('../../config/cloudinary')
const Media = require('./media.model')

exports.getAll = async function (req, res) {
  try {
    const filter = {}
    if (req.query.type) filter.type = req.query.type
    const items = await Media.find(filter).sort({ createdAt: -1 }).limit(200)
    res.json({ success: true, data: items })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.upload = async function (req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' })
    }

    const isVideo = req.file.mimetype.startsWith('video/')
    const resourceType = isVideo ? 'video' : 'image'

    // Upload to Cloudinary using stream
    const result = await new Promise(function (resolve, reject) {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: resourceType, folder: 'essence-kapital' },
        function (error, result) {
          if (error) reject(error)
          else resolve(result)
        }
      )
      uploadStream.end(req.file.buffer)
    })

    const media = await Media.create({
      url: result.secure_url,
      public_id: result.public_id,
      type: isVideo ? 'VIDEO' : 'IMAGE',
      filename: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      width: result.width,
      height: result.height,
      duration: result.duration,
      uploaded_by: req.user?._id,
    })

    res.status(201).json({ success: true, data: media })
  } catch (err) {
    console.error('Media upload error:', err)
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.delete = async function (req, res) {
  try {
    const media = await Media.findById(req.params.id)
    if (!media) return res.status(404).json({ success: false, message: 'Not found' })

    if (media.public_id) {
      try {
        await cloudinary.uploader.destroy(media.public_id, {
          resource_type: media.type === 'VIDEO' ? 'video' : 'image',
        })
      } catch (e) {
        console.error('Cloudinary delete failed:', e.message)
      }
    }

    await Media.findByIdAndDelete(req.params.id)
    res.json({ success: true, message: 'Deleted' })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}