import { AuthProvider } from "./auth/AuthContext"
import { EntitySelectionProvider } from "./entities/EntitySelectionContext"
import { LayoutProvider } from "./layout/LayoutContext"
import { ActivitiesProvider } from "./activities/ActivitiesContext"
import { AreasProvider } from "./areas/AreasContext"
import { StaffProvider } from "./staff/StaffContext"
import { ClientsProvider } from "./clients/ClientsContext"
import { EnrollmentsProvider } from "./enrollments/EnrollmentsContext"
import { TasksProvider } from "./tasks/TasksContext"
import { EvaluationPeriodsProvider } from "./evaluationPeriods/EvaluationPeriodsContext"
import { ScheduleProvider } from "./schedule/ScheduleContext"
import { ToastContainer } from "react-toastify"

const AppProviders = ({ children }) => (
  <AuthProvider>
    <LayoutProvider>
      <EntitySelectionProvider>
        <ActivitiesProvider>
          <AreasProvider>
            <StaffProvider>
              <ClientsProvider>
                <EnrollmentsProvider>
                  <TasksProvider>
                    <EvaluationPeriodsProvider>
                      <ScheduleProvider>
                        <>
                          {children}
                          <ToastContainer
                            position="top-right"
                            autoClose={4000}
                            newestOnTop
                            closeOnClick
                            pauseOnHover
                            theme="colored"
                            limit={3}
                          />
                        </>
                      </ScheduleProvider>
                    </EvaluationPeriodsProvider>
                  </TasksProvider>
                </EnrollmentsProvider>
              </ClientsProvider>
            </StaffProvider>
          </AreasProvider>
        </ActivitiesProvider>
      </EntitySelectionProvider>
    </LayoutProvider>
  </AuthProvider>
)

export default AppProviders
