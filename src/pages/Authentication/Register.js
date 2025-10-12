import React, { useEffect } from 'react'
// Formik Validation
import * as Yup from "yup";
import { useFormik } from "formik";

import logoSwim from "../../assets/images/logoSwim.png";

// action
import { registerUser, apiError } from "../../store/actions";

//redux
import { useSelector, useDispatch } from "react-redux";
import { createSelector } from "reselect";

import { Link, useNavigate } from "react-router-dom";
import { Alert, Card, CardBody, Col, Container, Form, FormFeedback, Input, Label, Row } from 'reactstrap';

const Register = props => {
  //meta title
  document.title = "Cadastro | Painel Swim";

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const validation = useFormik({
    // enableReinitialize : use this flag when initial values needs to be changed
    enableReinitialize: true,

    initialValues: {
      email: '',
      nome: '',
      sobrenome: '',
      senha: '',
    },
    validationSchema: Yup.object({
      email: Yup.string().required("Informe seu e-mail"),
      nome: Yup.string().required("Informe seu nome"),
      sobrenome: Yup.string().required("Informe seu sobrenome"),
      senha: Yup.string().required("Crie uma senha"),
    }),
    onSubmit: (values) => {
      dispatch(registerUser({
        email: values.email,
        username: `${values.nome} ${values.sobrenome}`.trim(),
        firstName: values.nome,
        lastName: values.sobrenome,
        password: values.senha,
      }));
    }
  });


  const selectAccountState = (state) => state.Account;
  const AccountProperties = createSelector(
    selectAccountState,
    (account) => ({
      user: account.user,
      registrationError: account.registrationError,
      success: account.success
      // loading: account.loading,
    })
  );

  const {
    user,
    registrationError, success
    // loading
  } = useSelector(AccountProperties);

  useEffect(() => {
    dispatch(apiError(""));
  }, [dispatch]);

useEffect(() => {
  success && setTimeout(() => navigate("/login"), 2000)
}, [success,navigate])

  return (
    <React.Fragment>
      <div className="account-pages my-5 pt-sm-5">
            <Container>
                <Row className="justify-content-center">
                    <Col md={8} lg={6} xl={5}>
                        <Card className="overflow-hidden">
                            <CardBody className="pt-0">
                                <h3 className="text-center mt-4 mb-3">
                                    <Link to="/" className="d-block auth-logo">
                                        <img src={logoSwim} alt="Painel Swim" style={{ height: "90px" }} />
                                    </Link>
                                </h3>
                                <div className="p-3">
                                    <h4 className="text-muted font-size-18 mb-2 text-center">Crie sua conta</h4>
                                    <p className="text-muted text-center">Cadastre-se para acessar o Painel Swim.</p>
                                    <Form
                                      className="form-horizontal mt-4"
                                      onSubmit={(e) => {
                                        e.preventDefault();
                                        validation.handleSubmit();
                                        return false;
                                      }}
                                    >
                                      {user && user ? (
                                        <Alert color="success">
                                          Usuário cadastrado com sucesso.
                                        </Alert>
                                      ) : null}

                                      {registrationError && registrationError ? (
                                        <Alert color="danger">{registrationError}</Alert>
                                      ) : null}

                                        <div className="mb-3">
                                            <Label htmlFor="useremail">E-mail</Label>
                                            <Input
                                              id="email"
                                              name="email"
                                              className="form-control"
                                              placeholder="Digite seu e-mail"
                                              type="email"
                                              onChange={validation.handleChange}
                                              onBlur={validation.handleBlur}
                                              value={validation.values.email || ""}
                                              invalid={
                                                validation.touched.email && validation.errors.email ? true : false
                                              }
                                            />
                                            {validation.touched.email && validation.errors.email ? (
                                              <FormFeedback type="invalid">{validation.errors.email}</FormFeedback>
                                            ) : null}
                                        </div>

                                        <div className="mb-3">
                                            <Label htmlFor="nome">Nome</Label>
                                            <Input
                                              name="nome"
                                              type="text"
                                              placeholder="Digite seu nome"
                                              onChange={validation.handleChange}
                                              onBlur={validation.handleBlur}
                                              value={validation.values.nome || ""}
                                              invalid={
                                                validation.touched.nome && validation.errors.nome ? true : false
                                              }
                                            />
                                            {validation.touched.nome && validation.errors.nome ? (
                                              <FormFeedback type="invalid">{validation.errors.nome}</FormFeedback>
                                            ) : null}
                                        </div>

                                        <div className="mb-3">
                                            <Label htmlFor="sobrenome">Sobrenome</Label>
                                            <Input
                                              name="sobrenome"
                                              type="text"
                                              placeholder="Digite seu sobrenome"
                                              onChange={validation.handleChange}
                                              onBlur={validation.handleBlur}
                                              value={validation.values.sobrenome || ""}
                                              invalid={
                                                validation.touched.sobrenome && validation.errors.sobrenome ? true : false
                                              }
                                            />
                                            {validation.touched.sobrenome && validation.errors.sobrenome ? (
                                              <FormFeedback type="invalid">{validation.errors.sobrenome}</FormFeedback>
                                            ) : null}
                                        </div>

                                        <div className="mb-3">
                                            <Label htmlFor="userpassword">Senha</Label>
                                            <Input
                                              name="senha"
                                              type="password"
                                              placeholder="Crie uma senha"
                                              onChange={validation.handleChange}
                                              onBlur={validation.handleBlur}
                                              value={validation.values.senha || ""}
                                              invalid={
                                                validation.touched.senha && validation.errors.senha ? true : false
                                              }
                                            />
                                            {validation.touched.senha && validation.errors.senha ? (
                                              <FormFeedback type="invalid">{validation.errors.senha}</FormFeedback>
                                            ) : null}
                                        </div>

                                        <div className="mb-3 row mt-4">
                                            <div className="col-12 text-end">
                                                <button className="btn btn-primary w-md waves-effect waves-light" type="submit">Cadastrar</button>
                                            </div>
                                        </div>

                                        <div className="mb-0 row">
                                            <div className="col-12 mt-4">
                                                <p className="text-muted mb-0 font-size-14">Ao se cadastrar você concorda com os <Link to="#" className="text-primary">Termos de Uso</Link>.</p>
                                            </div>
                                        </div>
                                    </Form>
                                </div>
                            </CardBody>
                        </Card>
                        <div className="mt-5 text-center">
                            <p>Já tem uma conta? <Link to="/login" className="text-primary"> Entrar </Link> </p>
                            © {new Date().getFullYear()} Painel Swim
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
      
    </React.Fragment>
  )
}

export default Register
