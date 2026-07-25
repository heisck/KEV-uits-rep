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

const inputBase =
  'w-full px-6 py-4 text-[15px] font-medium rounded-full border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/30 ' +
  'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 ' +
  'placeholder:text-slate-500 dark:placeholder:text-slate-400 placeholder:font-normal ' +
  'border-slate-200 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-400'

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

    const data = (await response.json()) as { imageUrl: string }
    return data.imageUrl
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)

    try {
      let finalImageUrl = imageUrl
      if (imageFile && !imageUrl) {
        finalImageUrl = await uploadImage()
        setImageUrl(finalImageUrl)
      }

      if (!finalImageUrl) {
        throw new Error('Image upload failed')
      }

      const response = await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          imageUrl: finalImageUrl,
        }),
      })

      const data = (await response.json()) as { error?: string }

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register student')
      }

      setMessage({
        type: 'success',
        text: `Student ${formData.firstName} ${formData.lastName} registered successfully!`,
      })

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
      <ImageUpload onImageSelected={handleImageSelected} previewUrl={previewUrl} />

      <div className="space-y-4">
        <div className="relative">
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleInputChange}
            placeholder="First Name"
            required
            className={inputBase}
          />
        </div>

        <div className="relative">
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleInputChange}
            placeholder="Last Name"
            required
            className={inputBase}
          />
        </div>

        <div className="relative">
          <input
            type="text"
            name="indexNumber"
            value={formData.indexNumber}
            onChange={handleInputChange}
            placeholder="Index Number"
            required
            className={inputBase}
          />
        </div>

        <div className="relative">
          <input
            type="text"
            name="studentId"
            value={formData.studentId}
            onChange={handleInputChange}
            placeholder="Student ID"
            required
            className={inputBase}
          />
        </div>

        <div className="relative">
          <input
            type="text"
            name="nfcCode"
            value={formData.nfcCode}
            onChange={handleInputChange}
            placeholder="NFC Code (from card scan)"
            required
            className={inputBase}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !imageFile}
        className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-[15px] font-semibold rounded-full hover:from-indigo-700 hover:to-blue-700 disabled:from-slate-300 disabled:to-slate-300 dark:disabled:from-slate-700 dark:disabled:to-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
      >
        {isSubmitting ? 'Registering...' : 'Register Student'}
      </button>

      {message && (
        <div
          className={`p-4 rounded-2xl text-center text-[13px] font-medium border ${
            message.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
          }`}
        >
          {message.text}
        </div>
      )}
    </form>
  )
}
