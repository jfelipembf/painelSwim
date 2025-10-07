import {
  listenEnrollments,
  createEnrollmentDoc,
  updateEnrollmentDoc,
  softDeleteEnrollmentDoc,
} from "./enrollments.firebase"

export const subscribeEnrollments = (params) => listenEnrollments(params)

export const createEnrollment = (params) => createEnrollmentDoc(params)
export const updateEnrollment = (params) => updateEnrollmentDoc(params)
export const softDeleteEnrollment = (id) => softDeleteEnrollmentDoc(id)
