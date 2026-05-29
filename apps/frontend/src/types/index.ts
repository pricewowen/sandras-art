export interface Artwork {
  id: number
  title: string
  category: 'mural' | 'desktop' | 'commission'
  description?: string
  imageUrl: string
  dimensions?: string
  medium?: string
  year?: number
  createdAt: string
}

export interface Commission {
  id: number
  name: string
  email: string
  phone?: string
  commissionType: 'mural' | 'desktop' | 'other'
  dimensions?: string
  styleNotes?: string
  timeline?: string
  budget?: number
  status: 'received' | 'in_progress' | 'completed'
  createdAt: string
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}
