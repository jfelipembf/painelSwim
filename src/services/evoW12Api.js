const DEFAULT_BASE_URL = process.env.REACT_APP_EVO_W12_BASE_URL || "https://evo-integracao-api.w12app.com.br/api/v2"
const BASIC_TOKEN = process.env.REACT_APP_EVO_W12_BASIC_TOKEN || ""
const DEFAULT_TIMEOUT = Number(process.env.REACT_APP_EVO_W12_TIMEOUT_MS || 10000)

const buildUrl = (path, params = {}) => {
  const base = DEFAULT_BASE_URL.endsWith("/") ? DEFAULT_BASE_URL.slice(0, -1) : DEFAULT_BASE_URL
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const url = new URL(`${base}${normalizedPath}`)
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value)
    }
  })
  return url.toString()
}

const fetchWithTimeout = async (resource, options = {}, timeout = DEFAULT_TIMEOUT) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeout)

  try {
    return await fetch(resource, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

export const testEvoConnection = async ({ take = 1, skip = 0 } = {}) => {
  if (!BASIC_TOKEN) {
    throw new Error("Credenciais EVO não configuradas. Defina REACT_APP_EVO_W12_BASIC_TOKEN.")
  }

  const url = buildUrl("/members", {
    take,
    skip,
    onlyPersonal: false,
    showMemberships: false,
    showsResponsibles: false,
    showActivityData: false,
  })

  const response = await fetchWithTimeout(url, {
    method: "GET",
    headers: {
      authorization: `Basic ${BASIC_TOKEN}`,
      accept: "application/json",
    },
  })

  const text = await response.text()

  if (!response.ok) {
    const error = new Error("Falha ao conectar ao EVO W12")
    error.status = response.status
    error.statusText = response.statusText
    error.body = text
    throw error
  }

  try {
    return JSON.parse(text)
  } catch (parseError) {
    const error = new Error("Resposta do EVO não pôde ser convertida em JSON")
    error.body = text
    throw error
  }
}

export const evoW12Api = {
  testConnection: testEvoConnection,
}

export default evoW12Api
