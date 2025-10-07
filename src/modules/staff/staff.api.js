import { listenStaff, createStaffDoc, updateStaffDoc, deleteStaffDoc } from "./staff.firebase"

export const subscribeStaff = (params) => listenStaff(params)
export const createStaff = (params) => createStaffDoc(params)
export const updateStaff = (params) => updateStaffDoc(params)
export const deleteStaff = (id) => deleteStaffDoc(id)
