import { takeEvery, fork, put, all, call } from "redux-saga/effects"

//Account Redux states
import { REGISTER_USER } from "./actionTypes"
import { registerUserSuccessful, registerUserFailed } from "./actions"

//Include Both Helper File with needed methods
import { getFirebaseBackend } from "../../../helpers/firebase_helper"
import {
  postFakeRegister,
  postJwtRegister,
} from "../../../helpers/fakebackend_helper"

// Is user register successfull then direct plot user in redux.
function* registerUser({ payload: { user } }) {
  try {
    if (process.env.REACT_APP_DEFAULTAUTH === "firebase") {
      const fireBaseBackend = getFirebaseBackend()
      if (!fireBaseBackend) {
        throw new Error("Firebase backend not initialized")
      }
      const response = yield call(
        fireBaseBackend.registerUser,
        user.email,
        user.password,
        {
          displayName: user.username,
          extra: {
            fullName: user.username,
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            document: user.document || "",
            documentId: user.documentId || "",
            cellphone: user.cellphone || "",
            gender: user.gender || "",
            birthday: user.birthday || "",
            country: user.country || "",
            address: user.address || "",
            state: user.state || "",
            city: user.city || "",
            passport: user.passport || null,
            zipCode: user.zipCode || "",
            complement: user.complement || "",
            neighborhood: user.neighborhood || "",
            number: user.number || "",
            active: user.active ?? true,
            createdAtSource: "app",
          },
        }
      )
      yield put(registerUserSuccessful(response))
    } else if (process.env.REACT_APP_DEFAULTAUTH === "jwt") {
      const response = yield call(postJwtRegister, "/post-jwt-register", user)
      yield put(registerUserSuccessful(response))
    } else if (process.env.REACT_APP_DEFAULTAUTH === "fake") {
      const response = yield call(postFakeRegister, user)
      yield put(registerUserSuccessful(response))
    }
  } catch (error) {
    yield put(registerUserFailed(error))
  }
}

export function* watchUserRegister() {
  yield takeEvery(REGISTER_USER, registerUser)
}

function* accountSaga() {
  yield all([fork(watchUserRegister)])
}

export default accountSaga
