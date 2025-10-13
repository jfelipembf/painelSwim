import React from "react"

import { MembersProvider } from "../../modules/members/members.context"
import { ActivitiesProvider } from "../../modules/activities/activities.context"
import EvaluationsKioskPage from "./EvaluationsKioskPage"

const EvaluationsKiosk = () => (
  <MembersProvider>
    <ActivitiesProvider>
      <EvaluationsKioskPage />
    </ActivitiesProvider>
  </MembersProvider>
)

export default EvaluationsKiosk

