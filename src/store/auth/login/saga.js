// src/store/auth/login/saga.js
import { call, put, takeEvery, takeLatest } from "redux-saga/effects"

// Login Redux States
import { LOGIN_USER, LOGOUT_USER, SOCIAL_LOGIN } from "./actionTypes"
import { apiError, loginSuccess, logoutUserSuccess } from "./actions"

// Helpers
import { getFirebaseBackend } from "../../../helpers/firebase_helper"
import { postFakeLogin, postJwtLogin } from "../../../helpers/fakebackend_helper"

function* loginUser({ payload: { user, history } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "firebase") {
      const fireBaseBackend = getFirebaseBackend()
      if (!fireBaseBackend) throw new Error("Firebase não inicializado. Chame initFirebaseBackend(config).")

      const loggedUser = yield call(fireBaseBackend.loginUser, user.email, user.password)
      // Dica: o onAuthStateChanged do backend já persiste no localStorage.
      // Se quiser redundância:
      // localStorage.setItem("authUser", JSON.stringify(loggedUser))
      yield put(loginSuccess(loggedUser))
    } else if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtLogin, { email: user.email, password: user.password })
      localStorage.setItem("authUser", JSON.stringify(response))
      yield put(loginSuccess(response))
    } else if (process.env.REACT_APP_DEFAULTAUTH === "fake") {
      const response = yield call(postFakeLogin, { email: user.email, password: user.password })
      localStorage.setItem("authUser", JSON.stringify(response))
      yield put(loginSuccess(response))
    }

    history("/dashboard")
  } catch (error) {
    yield put(apiError(error?.message || String(error)))
  }
}

function* logoutUser({ payload: { history } }) {
  try {
    // Primeiro limpamos localStorage para todos os provedores
    localStorage.removeItem("authUser")

    if (process.env.REACT_APP_DEFAULTAUTH === "firebase") {
      const fireBaseBackend = getFirebaseBackend()
      if (!fireBaseBackend) throw new Error("Firebase não inicializado. Chame initFirebaseBackend(config).")

      const ok = yield call(fireBaseBackend.logout)
      yield put(logoutUserSuccess(ok))
    }

    history("/login")
  } catch (error) {
    yield put(apiError(error?.message || String(error)))
  }
}

function* socialLogin({ payload: { type, history } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH !== "firebase") {
      // Se quiser, trate outros provedores aqui
      throw new Error("Social login está habilitado apenas para Firebase.")
    }

    const fireBaseBackend = getFirebaseBackend()
    if (!fireBaseBackend) throw new Error("Firebase não inicializado. Chame initFirebaseBackend(config).")

    // UMA única chamada ao backend:
    const user = yield call(fireBaseBackend.socialLoginUser, type)

    // Opcional: redundância de storage (onAuthStateChanged já grava)
    localStorage.setItem("authUser", JSON.stringify(user))

    yield put(loginSuccess(user))
    history("/dashboard")
  } catch (error) {
    yield put(apiError(error?.message || String(error)))
    // Em caso de falha, volta pro login
    history("/login")
  }
}

function* authSaga() {
  // Opcional: use takeLatest para LOGIN_USER para evitar corrida de múltiplos cliques
  yield takeLatest(LOGIN_USER, loginUser)
  yield takeLatest(SOCIAL_LOGIN, socialLogin)
  yield takeEvery(LOGOUT_USER, logoutUser)
}

export default authSaga
