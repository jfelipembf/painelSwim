/**
 * Cria uma função debounced que atrasa a invocação até que tenham passado
 * `delay` milissegundos desde a última vez que foi invocada.
 * 
 * @param {Function} func - A função a ser debounced
 * @param {number} delay - O delay em milissegundos
 * @returns {Function} - A função debounced
 */
export const debounce = (func, delay = 300) => {
  let timeoutId

  return function debounced(...args) {
    clearTimeout(timeoutId)
    
    timeoutId = setTimeout(() => {
      func.apply(this, args)
    }, delay)
  }
}

/**
 * Hook personalizado para usar debounce em React
 * 
 * @param {any} value - O valor a ser debounced
 * @param {number} delay - O delay em milissegundos
 * @returns {any} - O valor debounced
 */
export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = React.useState(value)

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}
