// SHARED CONTRACT — keep in sync with the Admin & Doctor apps (src/types/schema.ts)

export interface Laboratory {
  id: string
  name: string
  kind: 'internal' | 'external'
  accountUsername: string
  accountStatus: 'active' | 'inactive'
  profileStatus: 'pendingLabCompletion' | 'completed'
  profile?: {
    logoUrl?: string
    bio?: string
    description?: string
    address?: string
    location?: { lat: number; lng: number }
    contactPerson?: string
    phone?: string
    email?: string
    availableTests?: string[]
    workingHours?: string
  }
  createdByAdminId: string
  createdAt: string
  lastActivity?: string
}

export interface LabTestRequest {
  id: string
  patientFileNo: string
  requestedBy: string // doctor OR admin id
  laboratoryId: string
  labKind: 'internal' | 'external'
  testTypes: string[]
  priority: 'routine' | 'urgent' | 'emergency'
  clinicalIndication?: string
  treatmentStage: string
  requestDate: string
  status: 'pending' | 'accepted' | 'rejected' | 'results-available'
  rejectionReason?: string
}

export interface LabResult {
  id: string
  requestId: string
  patientFileNo: string
  laboratoryId: string
  testType: string
  resultFilePath: string
  resultDate: string
  version: number // append-only; corrections increment version
  isRead: boolean
  summary?: string
}

// Least-privilege patient reference the lab is allowed to see:
export interface PatientLabRef {
  fileNoBasma: string
  age?: number
  gender?: 'male' | 'female'
}

export interface Notification {
  id: string
  userId: string
  type: 'alert' | 'info' | 'reminder'
  message: string
  relatedRequestId?: string
  relatedPatientFileNo?: string
  timestamp: string
  isRead: boolean
}

// ---- App-local helpers (not part of the shared contract) ----

export type RequestStatus = LabTestRequest['status']
export type Priority = LabTestRequest['priority']

// The requesting doctor/source — display-only metadata the lab may see.
export interface RequesterInfo {
  id: string
  name: string
  role: 'doctor' | 'admin'
}
