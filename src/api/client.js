const BASE_URL = import.meta.env.VITE_API_URL || 'https://adminsekolah-production.up.railway.app'

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.message || 'Request gagal')
  return data
}

export const api = {
  // Dashboard
  getStats: () => request('/api/v1/dashboard/stats'),

  // Students
  getStudents: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/api/v1/students?${q}`)
  },
  getStudent: (id) => request(`/api/v1/students/${id}`),
  createStudent: (body) => request('/api/v1/students', { method: 'POST', body: JSON.stringify(body) }),
  updateStudent: (id, body) => request(`/api/v1/students/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteStudent: (id) => request(`/api/v1/students/${id}`, { method: 'DELETE' }),

  // Teachers
  getTeachers: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/api/v1/teachers?${q}`)
  },
  createTeacher: (body) => request('/api/v1/teachers', { method: 'POST', body: JSON.stringify(body) }),
  updateTeacher: (id, body) => request(`/api/v1/teachers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTeacher: (id) => request(`/api/v1/teachers/${id}`, { method: 'DELETE' }),

  // Classes
  getClasses: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/api/v1/classes?${q}`)
  },
  createClass: (body) => request('/api/v1/classes', { method: 'POST', body: JSON.stringify(body) }),
  updateClass: (id, body) => request(`/api/v1/classes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteClass: (id) => request(`/api/v1/classes/${id}`, { method: 'DELETE' }),

  // Subjects
  getSubjects: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/api/v1/subjects?${q}`)
  },
  createSubject: (body) => request('/api/v1/subjects', { method: 'POST', body: JSON.stringify(body) }),
  updateSubject: (id, body) => request(`/api/v1/subjects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSubject: (id) => request(`/api/v1/subjects/${id}`, { method: 'DELETE' }),
}
