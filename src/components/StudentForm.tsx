'use client'

import { useState } from 'react'
import ImageUpload from '@/components/ImageUpload'

interface FormData {
  firstName: string
  lastName: string
  indexNumber: string
  studentId: string
  nfcCode: string
}

export default function StudentRegistration() {
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    indexNumber: '',
    studentId: '',
    nfcCode: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageSelected = (file: File | null) => {
    setImageFile(file)
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    } else {
      setPreviewUrl(null)
      setImageUrl(null)
    }
  }

  const uploadImage = async (): Promise<string> => {
    if (!imageFile) {
      throw new Error('No image selected')
    }

    const formDataUpload = new FormData()
    formDataUpload.append('file', imageFile)

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formDataUpload,
    })

    if (!response.ok) {
      throw new Error('Failed to upload image')
    }

    const data = await response.json()
    return data.imageUrl
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)

    try {
      // Upload image first
      let finalImageUrl = imageUrl
      if (imageFile && !imageUrl) {
        finalImageUrl = await uploadImage()
        setImageUrl(finalImageUrl)
      }

      if (!finalImageUrl) {
        throw new Error('Image upload failed')
      }

      // Submit student data
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          imageUrl: finalImageUrl,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register student')
      }

      setMessage({
        type: 'success',
        text: `Student ${formData.firstName} ${formData.lastName} registered successfully!`,
      })

      // Reset form
      setFormData({
        firstName: '',
        lastName: '',
        indexNumber: '',
        studentId: '',
        nfcCode: '',
      })
      setImageFile(null)
      setImageUrl(null)
      setPreviewUrl(null)
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'An error occurred',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
      {/* Image Upload */}
      <ImageUpload onImageSelected={handleImageSelected} previewUrl={previewUrl} />

      {/* Form Inputs */}
      <div className="space-y-4">
        <input
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleInputChange}
          placeholder="First Name"
          required
          className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
        />

        <input
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleInputChange}
          placeholder="Last Name"
          required
          className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
        />

        <input
          type="text"
          name="indexNumber"
          value={formData.indexNumber}
          onChange={handleInputChange}
          placeholder="Index Number"
          required
          className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
        />

        <input
          type="text"
          name="studentId"
          value={formData.studentId}
          onChange={handleInputChange}
          placeholder="Student ID"
          required
          className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
        />

        <input
          type="text"
          name="nfcCode"
          value={formData.nfcCode}
          onChange={handleInputChange}
          placeholder="NFC Code (from card scan)"
          required
          className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-full focus:border-blue-500 focus:outline-none transition-colors"
        />
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting || !imageFile}
        className="w-full px-6 py-4 bg-blue-600 text-white text-lg font-semibold rounded-full hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {isSubmitting ? 'Registering...' : 'Register Student'}
      </button>

      {/* Message */}
      {message && (
        <div
          className={`p-4 rounded-full text-center font-medium ${
            message.type === 'success'
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}
    </form>
  )
}
