import {
  createEvaluationDoc,
  createEvaluationsBatchDoc,
  listenEvaluations,
} from "./evaluations.firebase"

export const createEvaluation = (params) => createEvaluationDoc(params)
export const createEvaluationsBatch = (params) => createEvaluationsBatchDoc(params)

export const subscribeEvaluations = (params) => listenEvaluations(params)
