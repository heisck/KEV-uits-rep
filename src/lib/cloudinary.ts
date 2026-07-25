import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function uploadImage(file: Buffer | string): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: 'kev-students',
      resource_type: 'image' as const,
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          reject(error)
        } else {
          resolve(result!.secure_url)
        }
      }
    )

    if (Buffer.isBuffer(file)) {
      uploadStream.end(file)
    } else {
      uploadStream.end(file)
    }
  })
}

export async function uploadImageFromUrl(url: string): Promise<string> {
  const result = await cloudinary.uploader.upload(url, {
    folder: 'kev-students',
    resource_type: 'image',
  })
  return result.secure_url
}

// Download image from URL and convert to base64 data URI
export async function imageToBase64(imageUrl: string): Promise<string> {
  try {
    const response = await fetch(imageUrl)
    if (!response.ok) {
      console.warn(`Failed to fetch image: ${imageUrl}`)
      return ''
    }
    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const base64 = buffer.toString('base64')
    const contentType = response.headers.get('content-type') || 'image/jpeg'
    return `data:${contentType};base64,${base64}`
  } catch (error) {
    console.warn(`Error converting image to base64: ${imageUrl}`, error)
    return ''
  }
}

export default cloudinary
