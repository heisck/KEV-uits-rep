'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { ImageIcon, UploadIcon, CameraIcon } from '@/components/Icons'

interface ImageUploadProps {
  onImageSelected: (file: File | null) => void
  previewUrl: string | null
}

export default function ImageUpload({ onImageSelected, previewUrl }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState<boolean>(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0] ?? null
    onImageSelected(file)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0] ?? null
    if (file && file.type.startsWith('image/')) {
      onImageSelected(file)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (): void => {
    setIsDragging(false)
  }

  return (
    <div className="space-y-3">
      <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">
        Student Photo <span className="text-red-500">*</span>
      </label>

      {previewUrl && (
        <div className="relative w-44 h-44 sm:w-48 sm:h-48 mx-auto mb-2">
          <Image
            src={previewUrl}
            alt="Preview"
            fill
            unoptimized
            className="object-cover rounded-full border-[3px] border-indigo-500 shadow-sm"
          />
          <button
            type="button"
            onClick={() => onImageSelected(null)}
            className="absolute -top-1 -right-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full w-7 h-7 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-colors text-[14px]"
          >
            ×
          </button>
        </div>
      )}

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`group border-2 border-dashed rounded-[20px] p-6 sm:p-7 text-center transition-all ${
          isDragging
            ? 'border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30 dark:border-indigo-700'
            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800/50'
        }`}
      >
        <div className="space-y-3">
          <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center mx-auto">
            <ImageIcon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </div>
          <p className="text-[13px] font-medium text-slate-700 dark:text-slate-300">
            {previewUrl ? 'Change photo' : 'Drop image here or choose an option'}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">JPG, PNG up to 10MB</p>

          <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors text-[13px] font-medium"
            >
              <UploadIcon className="w-4 h-4" />
              Choose File
            </button>

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-[13px] font-medium"
            >
              <CameraIcon className="w-4 h-4" />
              Take Photo
            </button>
          </div>
        </div>
      </div>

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
