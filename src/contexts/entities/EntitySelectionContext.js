import { createContext, useContext, useMemo, useReducer } from "react"

const initialState = {
  client: null,
  staff: null,
  classItem: null,
  area: null,
  level: null,
}

const ACTIONS = {
  SET: "SET",
  CLEAR: "CLEAR",
  RESET: "RESET",
}

const reducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET:
      return {
        ...state,
        [action.payload.scope]: action.payload.value,
      }
    case ACTIONS.CLEAR:
      return {
        ...state,
        [action.payload.scope]: null,
      }
    case ACTIONS.RESET:
      return initialState
    default:
      return state
  }
}

const EntitySelectionContext = createContext(null)

export const EntitySelectionProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState)

  const value = useMemo(() => ({
    selections: state,
    setSelection: (scope, value) => dispatch({ type: ACTIONS.SET, payload: { scope, value } }),
    clearSelection: (scope) => dispatch({ type: ACTIONS.CLEAR, payload: { scope } }),
    resetSelections: () => dispatch({ type: ACTIONS.RESET }),
  }), [state])

  return (
    <EntitySelectionContext.Provider value={value}>
      {children}
    </EntitySelectionContext.Provider>
  )
}

export const useEntitySelection = () => {
  const context = useContext(EntitySelectionContext)
  if (!context) {
    throw new Error("useEntitySelection must be used within an EntitySelectionProvider")
  }
  return context
}

export default EntitySelectionContext
