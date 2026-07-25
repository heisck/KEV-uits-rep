'use client'

/* eslint-disable react-hooks/set-state-in-effect -- editing mode requires syncing URL param to state */

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import ImageUpload from '@/components/ImageUpload'
import { XIcon } from '@/components/Icons'

interface FormData {
  firstName: string
  lastName: string
  indexNumber: string
  studentId: string
  nfcCode: string
}

interface StudentRecord {
  id: string
  firstName: string
  lastName: string
  indexNumber: string
  studentId: string
  nfcCode: string
  imageUrl: string
}

// 16px to prevent iOS zoom on focus
const inputBase =
  'w-full px-6 py-4 text-[16px] font-medium rounded-full border-2 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/30 ' +
  'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 ' +
  'placeholder:text-slate-500 dark:placeholder:text-slate-400 placeholder:font-normal ' +
  'border-slate-200 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-400'

export default function StudentRegistration() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const editIndex = searchParams.get('edit')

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
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Load student for editing when ?edit=indexNumber present
  useEffect(() => {
    if (!editIndex) {
      setIsEditing(false)
      setEditingId(null)
      return
    }

    const fetchStudent = async () => {
      try {
        const res = await fetch(`/api/students?indexNumber=${encodeURIComponent(editIndex)}`)
        const json = (await res.json()) as { success?: boolean; data?: StudentRecord; error?: string }
        if (!res.ok || !json.data) {
          throw new Error(json.error || 'Student not found')
        }
        const s = json.data
        setFormData({
          firstName: s.firstName,
          lastName: s.lastName,
          indexNumber: s.indexNumber,
          studentId: s.studentId,
          nfcCode: s.nfcCode,
        })
        setImageUrl(s.imageUrl)
        setPreviewUrl(s.imageUrl)
        setEditingId(s.id)
        setIsEditing(true)
        setMessage({ type: 'success', text: `Editing ${s.firstName} ${s.lastName}` })
      } catch (err) {
        setMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Failed to load student',
        })
      }
    }

    void fetchStudent()
  }, [editIndex])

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
      // When new file chosen, clear old imageUrl so it uploads new one
      setImageUrl(null)
    } else {
      // If file cleared and we are not editing, clear all
      if (!isEditing) {
        setPreviewUrl(null)
        setImageUrl(null)
      } else {
        // In edit mode, keep existing imageUrl if no new file, but clear preview if user removed
        setPreviewUrl(imageUrl)
      }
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

      // If new file selected, upload it
      if (imageFile) {
        finalImageUrl = await uploadImage()
        setImageUrl(finalImageUrl)
      }

      if (!finalImageUrl) {
        throw new Error('Image is required')
      }

      const payload = {
        ...formData,
        imageUrl: finalImageUrl,
      }

      const response = await fetch('/api/students', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = (await response.json()) as { error?: string }

      if (!response.ok) {
        throw new Error(data.error || `Failed to ${isEditing ? 'update' : 'register'} student`)
      }

      setMessage({
        type: 'success',
        text: isEditing
          ? `Student ${formData.firstName} ${formData.lastName} updated successfully!`
          : `Student ${formData.firstName} ${formData.lastName} registered successfully!`,
      })

      if (!isEditing) {
        // Reset only when registering new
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
      } else {
        // After edit, clear edit param and stay with updated data
        router.push('/')
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'An error occurred',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditingId(null)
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
    setMessage(null)
    router.push('/')
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-5">
      {isEditing && (
        <div className="flex items-center justify-between p-3 rounded-full bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 text-[13px]">
          <span className="font-medium text-amber-800 dark:text-amber-200">
            Editing: {formData.indexNumber} {editingId ? `(${editingId.slice(0, 6)}…)` : ''}
          </span>
          <button
            type="button"
            onClick={handleCancelEdit}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/30 text-[12px]"
          >
            <XIcon className="w-3.5 h-3.5" />
            Cancel
          </button>
        </div>
      )}

      <ImageUpload onImageSelected={handleImageSelected} previewUrl={previewUrl} />

      <div className="space-y-3">
        <input
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleInputChange}
          placeholder="First Name"
          required
          className={inputBase}
          autoComplete="given-name"
        />

        <input
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleInputChange}
          placeholder="Last Name"
          required
          className={inputBase}
          autoComplete="family-name"
        />

        <input
          type="text"
          name="indexNumber"
          value={formData.indexNumber}
          onChange={handleInputChange}
          placeholder="Index Number"
          required
          className={inputBase}
          autoComplete="off"
          inputMode="numeric"
        />

        <input
          type="text"
          name="studentId"
          value={formData.studentId}
          onChange={handleInputChange}
          placeholder="Student ID"
          required
          className={inputBase}
          autoComplete="off"
        />

        <input
          type="text"
          name="nfcCode"
          value={formData.nfcCode}
          onChange={handleInputChange}
          placeholder="NFC Code (from card scan)"
          required
          className={inputBase}
          autoComplete="off"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting || (!imageFile && !imageUrl)}
        className="w-full px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-[16px] font-semibold rounded-full hover:from-indigo-700 hover:to-blue-700 disabled:from-slate-300 disabled:to-slate-300 dark:disabled:from-slate-700 dark:disabled:to-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-all"
      >
        {isSubmitting ? (isEditing ? 'Updating...' : 'Registering...') : isEditing ? 'Save Changes' : 'Register Student'}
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
