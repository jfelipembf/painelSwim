import { all } from "redux-saga/effects"

//public
import AccountSaga from "./auth/register/saga"
import ForgetSaga from "./auth/forgetpwd/saga"
import ProfileSaga from "./auth/profile/saga"
import LayoutSaga from "./layout/saga"



export default function* rootSaga() {
  yield all([
    //public
    AccountSaga(),
    ProfileSaga(),
    ForgetSaga(),
    LayoutSaga(),
  ])
}
