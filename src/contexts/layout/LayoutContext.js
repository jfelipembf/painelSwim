import { createContext, useContext, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"

import {
  changeColor,
  changeLayout,
  changeLayoutWidth,
  changeMode,
  changePreloader,
  changeSidebarTheme,
  changeSidebarType,
  changeTopbarTheme,
  showRightSidebarAction,
  showSidebar,
  toggleLeftmenu,
} from "../../store/layout/actions"

const LayoutContext = createContext(null)

export const LayoutProvider = ({ children }) => {
  const dispatch = useDispatch()
  const layout = useSelector(state => state.Layout)

  const value = useMemo(() => ({
    ...layout,
    setLayoutType: (type) => dispatch(changeLayout(type)),
    setLayoutWidth: (width) => dispatch(changeLayoutWidth(width)),
    setSidebarTheme: (theme) => dispatch(changeSidebarTheme(theme)),
    setSidebarType: (sidebarType, isMobile) => dispatch(changeSidebarType(sidebarType, isMobile)),
    setTopbarTheme: (theme) => dispatch(changeTopbarTheme(theme)),
    toggleRightSidebar: (isOpen) => dispatch(showRightSidebarAction(isOpen)),
    toggleSidebar: (isOpen) => dispatch(showSidebar(isOpen)),
    toggleLeftMenu: (isOpen) => dispatch(toggleLeftmenu(isOpen)),
    setPreloader: (value) => dispatch(changePreloader(value)),
    setLayoutColor: (color) => dispatch(changeColor(color)),
    setLayoutMode: (mode) => dispatch(changeMode(mode)),
  }), [dispatch, layout])

  return (
    <LayoutContext.Provider value={value}>
      {children}
    </LayoutContext.Provider>
  )
}

export const useLayout = () => {
  const context = useContext(LayoutContext)
  if (!context) {
    throw new Error("useLayout must be used within a LayoutProvider")
  }
  return context
}

export default LayoutContext
