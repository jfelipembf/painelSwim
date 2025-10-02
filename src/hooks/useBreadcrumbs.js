import { useEffect } from 'react'

/**
 * Hook customizado para configuração de breadcrumbs
 * @param {Function} setBreadcrumbItems - Função do Redux para definir breadcrumbs
 * @param {string} currentPage - Nome da página atual
 * @param {string} parentPage - Nome da página pai (opcional)
 */
export const useBreadcrumbs = (setBreadcrumbItems, currentPage, parentPage = "Painel Swim") => {
  useEffect(() => {
    const breadcrumbItems = [
      { title: parentPage, link: "#" },
      { title: currentPage, link: "#" },
    ]
    setBreadcrumbItems(currentPage, breadcrumbItems)
  }, [setBreadcrumbItems, currentPage, parentPage])
}
