import React from "react"
import { Container, Row, Col } from "reactstrap"
import logoInteli from "../../assets/images/Logo_inteli.png"

const Footer = () => {
  return (
    <React.Fragment>
      <footer className="footer">
        <Container fluid={true}>
          <Row className="align-items-center">
            <Col md={6} className="text-center text-md-start mb-3 mb-md-0">
              <div className="d-flex align-items-center justify-content-center justify-content-md-start">
                <img 
                  src={logoInteli} 
                  alt="Intelitec" 
                  height="40" 
                  className="me-3"
                />
                <div>
                  <div className="fw-bold">Produto Intelitec</div>
                  <div className="text-muted small">Desenvolvido por Felipe Macedo</div>
                </div>
              </div>
            </Col>
            <Col md={6} className="text-center text-md-end">
              <span className="text-muted">
                © {new Date().getFullYear()} Painel Swim - Todos os direitos reservados
              </span>
            </Col>
          </Row>
        </Container>
      </footer>
    </React.Fragment>
  )
}

export default Footer
