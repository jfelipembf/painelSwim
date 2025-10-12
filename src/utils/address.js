export const fetchAddressByCep = async (cep, signal) => {
  if (!cep) {
    throw new Error("CEP não informado")
  }

  const sanitizedCep = cep.replace(/\D/g, "")
  if (sanitizedCep.length !== 8) {
    throw new Error("CEP deve conter 8 dígitos")
  }

  const response = await fetch(`https://viacep.com.br/ws/${sanitizedCep}/json/`, {
    signal,
  })

  if (!response.ok) {
    throw new Error("Não foi possível consultar o CEP")
  }

  const data = await response.json()
  if (data.erro) {
    throw new Error("CEP não encontrado")
  }

  return {
    address: data.logradouro || "",
    neighborhood: data.bairro || "",
    city: data.localidade || "",
    state: data.uf || "",
    complement: data.complemento || "",
    zipCode: data.cep || sanitizedCep,
  }
}
