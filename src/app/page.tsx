import StudentForm from '@/components/StudentForm'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Student Registration
          </h1>
          <p className="text-xl text-gray-600">
            Register students for face verification system
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
          <StudentForm />
        </div>

        <div className="mt-8 text-center space-y-3">
          <a
            href="/sessions"
            className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors"
          >
            View Sync Sessions
          </a>
          <p className="text-sm text-gray-500">KEV Student Management System</p>
        </div>
      </div>
    </div>
  )
}
