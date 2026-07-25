import { NextRequest, NextResponse } from 'next/server'
import { uploadImage, uploadImageFromUrl } from '@/lib/cloudinary'

// POST /api/upload — Upload an image to Cloudinary
// Accepts: { file: base64string } or { url: "https://..." }
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || ''

    // Handle multipart form data (direct file upload)
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      const file = formData.get('file') as File | null

      if (!file) {
        return NextResponse.json(
          { error: 'No file provided' },
          { status: 400 }
        )
      }

      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const imageUrl = await uploadImage(buffer)

      return NextResponse.json({
        success: true,
        imageUrl,
      })
    }

    // Handle JSON body (base64 or URL)
    const body = await request.json()

    if (body.url) {
      // Upload from URL
      const imageUrl = await uploadImageFromUrl(body.url)
      return NextResponse.json({
        success: true,
        imageUrl,
      })
    }

    if (body.file) {
      // Upload from base64
      const imageUrl = await uploadImage(body.file)
      return NextResponse.json({
        success: true,
        imageUrl,
      })
    }

    return NextResponse.json(
      { error: 'Provide either a file (multipart or base64) or a url' },
      { status: 400 }
    )
  } catch (error) {
    console.error('POST /api/upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload image' },
      { status: 500 }
    )
  }
}
