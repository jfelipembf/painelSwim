import {
  createEvaluationDoc,
  createEvaluationsBatchDoc,
} from "./evaluations.firebase"

export const createEvaluation = (params) => createEvaluationDoc(params)
export const createEvaluationsBatch = (params) => createEvaluationsBatchDoc(params)
