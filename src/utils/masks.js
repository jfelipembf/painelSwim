/**
 * Aplica máscara de CPF (000.000.000-00)
 */
export const maskCPF = value => {
  if (!value) return ""
  const digits = value.replace(/\D/g, "")
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})/, "$1-$2")
    .replace(/(-\d{2})\d+?$/, "$1")
}

/**
 * Aplica máscara de RG (00.000.000-0)
 */
export const maskRG = value => {
  if (!value) return ""
  const digits = value.replace(/\D/g, "")
  return digits
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1})/, "$1-$2")
    .replace(/(-\d{1})\d+?$/, "$1")
}

/**
 * Aplica máscara de CEP (00000-000)
 */
export const maskCEP = value => {
  if (!value) return ""
  const digits = value.replace(/\D/g, "")
  return digits.replace(/(\d{5})(\d)/, "$1-$2").replace(/(-\d{3})\d+?$/, "$1")
}

/**
 * Aplica máscara de telefone (00) 0000-0000 ou (00) 00000-0000
 */
export const maskPhone = value => {
  if (!value) return ""
  const digits = value.replace(/\D/g, "")
  if (digits.length <= 10) {
    return digits
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2")
      .replace(/(-\d{4})\d+?$/, "$1")
  }
  return digits
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .replace(/(-\d{4})\d+?$/, "$1")
}

/**
 * Aplica máscara de CREF (000000-G/UF)
 * Formato: 6 dígitos + G (graduação) + / + UF
 * Exemplo: 123456-G/SP
 */
export const maskCREF = value => {
  if (!value) return ""
  const cleaned = value.replace(/[^0-9A-Za-z]/g, "").toUpperCase()
  
  // Extrai números e letras
  const numbers = cleaned.replace(/[^0-9]/g, "")
  const letters = cleaned.replace(/[^A-Z]/g, "")
  
  let result = numbers.slice(0, 6)
  
  if (letters.length > 0) {
    result += `-${letters[0]}`
    if (letters.length > 1) {
      result += `/${letters.slice(1, 3)}`
    }
  }
  
  return result
}

/**
 * Remove todos os caracteres não numéricos
 */
export const unmask = value => {
  if (!value) return ""
  return value.replace(/\D/g, "")
}
