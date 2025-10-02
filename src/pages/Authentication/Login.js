// src/pages/Auth/Login.js
import React from "react"
import { Link } from "react-router-dom"
import {
  Container, Row, Col, Card, CardBody, Label, Form, Alert, Input, FormFeedback, Button
} from "reactstrap"
import logoSwim from "../../assets/images/logoSwim.png"
import logoIcon from "../../assets/images/logoIcon.png"
import { useSelector, useDispatch } from "react-redux"
import { createSelector } from "reselect"
import PropTypes from "prop-types"
import * as Yup from "yup"
import { useFormik } from "formik"
import withRouter from "components/Common/withRouter"

// actions
import { loginUser, socialLogin } from "../../store/actions"

const Login = (props) => {
  React.useEffect(() => {
    document.title = "Login | Painel Swim - Sistema de Gestão Esportiva"
  }, [])

  const dispatch = useDispatch()

  const initialEmail =
    process.env.NODE_ENV === "development" ? "admin@themesbrand.com" : ""
  const initialPassword = process.env.NODE_ENV === "development" ? "123456" : ""

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      email: initialEmail,
      password: initialPassword,
    },
    validationSchema: Yup.object({
      email: Yup.string().email("E-mail inválido").required("Por favor, digite seu e-mail"),
      password: Yup.string().required("Por favor, digite sua senha"),
    }),
    onSubmit: (values) => {
      dispatch(loginUser(values, props.router.navigate))
    },
  })

  const selectLoginState = (state) => state.Login
  const loginSliceSelector = createSelector(selectLoginState, (login) => ({
    error: login.error,
  }))
  const { error } = useSelector(loginSliceSelector)

  const friendlyError = React.useMemo(() => {
    if (!error) return null

    const message = (typeof error === "string" ? error : error?.message || "").toLowerCase()

    if (message.includes("auth/invalid-credential")) {
      return "Dados inválidos. Verifique seu e-mail e senha e tente novamente."
    }

    if (message.includes("auth/user-not-found")) {
      return "Usuário não encontrado. Confira o e-mail informado."
    }

    if (message.includes("auth/wrong-password")) {
      return "Senha incorreta. Tente novamente."
    }

    if (message.includes("auth/network-request-failed")) {
      return "Falha de conexão. Verifique sua internet e tente novamente."
    }

    return "Não foi possível realizar o login. Tente novamente em instantes."
  }, [error])

  const handleSocialClick = (type) => {
    dispatch(socialLogin(type, props.router.navigate))
  }

  return (
    <React.Fragment>
      <div className="account-pages my-5 pt-sm-5">
        <Container>
          <Row className="justify-content-center">
            <Col md={8} lg={6} xl={5}>
              <Card className="overflow-hidden">
                <CardBody className="pt-0">
                  {/* Logo centralizada */}
                  <div className="text-center mt-5 mb-3">
                    <Link to="/" className="d-block auth-logo d-flex flex-column align-items-center">
                      {/* Logo principal aumentada */}
                      <img
                        src={logoSwim}
                        alt="Painel Swim"
                        height="130"
                        className="auth-logo-dark mb-2"
                      />
                      {/* Logo secundária menor */}
                      <img
                        src={logoIcon}
                        alt="Painel Swim"
                        height="50"
                        className="auth-logo-light"
                      />
                    </Link>
                  </div>

                  {/* Mensagem de boas-vindas (mais próxima da logo) */}
                  <div className="text-center mb-3">
                    <h4 className="text-muted font-size-20 mb-1">Bem-vindo de volta!</h4>
                    <p className="text-muted mb-3">Entre para continuar no Painel Swim.</p>
                  </div>

                  {/* Formulário de login */}
                  <div className="px-3">
                    <Form
                      className="form-horizontal mt-3"
                      onSubmit={(e) => {
                        e.preventDefault()
                        validation.handleSubmit()
                        return false
                      }}
                    >
                      {friendlyError ? <Alert color="danger">{friendlyError}</Alert> : null}

                      <div className="mb-3">
                        <Label htmlFor="email">E-mail</Label>
                        <Input
                          id="email"
                          name="email"
                          className="form-control"
                          placeholder="Digite seu e-mail"
                          type="email"
                          autoComplete="username"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          value={validation.values.email || ""}
                          invalid={!!(validation.touched.email && validation.errors.email)}
                        />
                        {validation.touched.email && validation.errors.email ? (
                          <FormFeedback type="invalid">{validation.errors.email}</FormFeedback>
                        ) : null}
                      </div>

                      <div className="mb-3">
                        <Label htmlFor="password">Senha</Label>
                        <Input
                          id="password"
                          name="password"
                          value={validation.values.password || ""}
                          type="password"
                          placeholder="Digite sua senha"
                          autoComplete="current-password"
                          onChange={validation.handleChange}
                          onBlur={validation.handleBlur}
                          invalid={!!(validation.touched.password && validation.errors.password)}
                        />
                        {validation.touched.password && validation.errors.password ? (
                          <FormFeedback type="invalid">{validation.errors.password}</FormFeedback>
                        ) : null}
                      </div>

                      <Row className="mb-3 mt-4 align-items-center">
                        <Col xs="6">
                          <div className="form-check">
                            <input type="checkbox" className="form-check-input" id="rememberMe" />
                            <label className="form-check-label" htmlFor="rememberMe">
                              Lembrar-me
                            </label>
                          </div>
                        </Col>
                        <Col xs="6" className="text-end">
                          <Button color="primary" className="w-md waves-effect waves-light" type="submit">
                            Entrar
                          </Button>
                        </Col>
                      </Row>

                      <Row className="mb-0">
                        <Col xs="12" className="mt-2 text-center">
                          <Link to="/forgot-password" className="text-muted">
                            <i className="mdi mdi-lock"></i> Esqueceu sua senha?
                          </Link>
                        </Col>
                      </Row>
                    </Form>
                  </div>
                </CardBody>
              </Card>

              {/* Botão Google */}
              <div className="text-center mt-3">
                <Button
                  type="button"
                  className="social-list-item bg-danger text-white border-danger"
                  onClick={() => handleSocialClick("google")}
                >
                  <i className="mdi mdi-google me-2" />
                  Entrar com Google
                </Button>
              </div>

              {/* Rodapé */}
              <div className="mt-4 text-center">
                <p>
                  Não tem uma conta?{" "}
                  <Link to="/register" className="text-primary">
                    Registre-se agora
                  </Link>
                </p>
                © {new Date().getFullYear()} Painel Swim{" "}
                <span className="d-none d-sm-inline-block">
                  {" "}
                  - Crafted with <i className="mdi mdi-heart text-danger"></i> by Themesbrand.
                </span>
              </div>
            </Col>
          </Row>
        </Container>
      </div>
    </React.Fragment>
  )
}

export default withRouter(Login)

Login.propTypes = {
  router: PropTypes.shape({
    navigate: PropTypes.func.isRequired,
  }),
}
