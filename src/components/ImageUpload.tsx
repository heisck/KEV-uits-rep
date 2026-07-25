'use client'

import { useState, useRef } from 'react'

interface ImageUploadProps {
  onImageSelected: (file: File | null) => void
  previewUrl: string | null
}

export default function ImageUpload({ onImageSelected, previewUrl }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    onImageSelected(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0] || null
    if (file && file.type.startsWith('image/')) {
      onImageSelected(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Student Photo
      </label>

      {/* Preview */}
      {previewUrl && (
        <div className="relative w-48 h-48 mx-auto mb-4">
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full h-full object-cover rounded-full border-4 border-blue-500"
          />
          <button
            type="button"
            onClick={() => onImageSelected(null)}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors"
          >
            ×
          </button>
        </div>
      )}

      {/* Upload area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-2 border-dashed rounded-3xl p-8 text-center transition-colors ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            {previewUrl ? 'Change photo' : 'Drop image here or choose an option'}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {/* File upload button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors font-medium"
            >
              📁 Choose File
            </button>

            {/* Camera button */}
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="px-6 py-3 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors font-medium"
            >
              📷 Take Photo
            </button>
          </div>
        </div>
      </div>

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
