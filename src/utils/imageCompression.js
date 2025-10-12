/**
 * Comprime uma imagem antes do upload
 * @param {File} file - Arquivo de imagem
 * @param {Object} options - Opções de compressão
 * @returns {Promise<File>} - Arquivo comprimido
 */
export const compressImage = async (file, options = {}) => {
  const {
    maxSizeMB = 1,
    maxWidthOrHeight = 800,
    quality = 0.8,
  } = options

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      const img = new Image()
      
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        // Redimensionar mantendo proporção
        if (width > height) {
          if (width > maxWidthOrHeight) {
            height = (height * maxWidthOrHeight) / width
            width = maxWidthOrHeight
          }
        } else {
          if (height > maxWidthOrHeight) {
            width = (width * maxWidthOrHeight) / height
            height = maxWidthOrHeight
          }
        }

        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Falha ao comprimir imagem'))
              return
            }

            // Verificar se o tamanho está dentro do limite
            const sizeMB = blob.size / 1024 / 1024
            
            if (sizeMB > maxSizeMB) {
              // Se ainda estiver grande, reduzir mais a qualidade
              const newQuality = quality * (maxSizeMB / sizeMB)
              canvas.toBlob(
                (newBlob) => {
                  const compressedFile = new File([newBlob], file.name, {
                    type: file.type,
                    lastModified: Date.now(),
                  })
                  resolve(compressedFile)
                },
                file.type,
                newQuality
              )
            } else {
              const compressedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now(),
              })
              resolve(compressedFile)
            }
          },
          file.type,
          quality
        )
      }

      img.onerror = () => {
        reject(new Error('Falha ao carregar imagem'))
      }

      img.src = e.target.result
    }

    reader.onerror = () => {
      reject(new Error('Falha ao ler arquivo'))
    }

    reader.readAsDataURL(file)
  })
}

/**
 * Valida se o arquivo é uma imagem
 * @param {File} file - Arquivo para validar
 * @returns {boolean}
 */
export const isValidImageFile = (file) => {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
  return file && validTypes.includes(file.type)
}

/**
 * Formata o tamanho do arquivo para exibição
 * @param {number} bytes - Tamanho em bytes
 * @returns {string}
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}
