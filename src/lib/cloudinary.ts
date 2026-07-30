import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

/**
 * Delivery transformation for face-recognition reference photos.
 *
 * `c_limit` scales down to fit without upscaling and keeps the full frame —
 * the consumer runs its own face detector, so pre-cropping with `g_face` would
 * discard context and silently center-crop whenever Cloudinary finds no face.
 * `f_jpg` is explicit rather than `f_auto` because the consumer decodes with
 * OpenCV, which has no guaranteed AVIF/WebP support.
 */
const FACE_REFERENCE_TRANSFORM = 'c_limit,w_800,q_auto:good,f_jpg'
const UPLOAD_SEGMENT = '/image/upload/'

/**
 * Derive a lightweight, recognition-ready URL from a stored Cloudinary URL.
 * Non-Cloudinary URLs pass through untouched.
 */
export function faceReferenceUrl(imageUrl: string): string {
  const marker = imageUrl.indexOf(UPLOAD_SEGMENT)
  if (marker === -1) return imageUrl
  const boundary = marker + UPLOAD_SEGMENT.length
  return `${imageUrl.slice(0, boundary)}${FACE_REFERENCE_TRANSFORM}/${imageUrl.slice(boundary)}`
}

export async function uploadImage(file: Buffer | string): Promise<string> {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: 'kev-students',
      resource_type: 'image' as const,
      // Pre-generate the derivative so the first consumer fetch is a CDN hit,
      // not a cold on-the-fly transform.
      eager: [{ raw_transformation: FACE_REFERENCE_TRANSFORM }],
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
    eager: [{ raw_transformation: FACE_REFERENCE_TRANSFORM }],
  })
  return result.secure_url
}

export default cloudinary
