import React from "react"
import { Alert, Button, Card, CardBody } from "reactstrap"

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo)
    this.setState({
      error,
      errorInfo
    })
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    })
    
    if (this.props.onReset) {
      this.props.onReset()
    } else {
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="page-content">
          <Card>
            <CardBody className="text-center py-5">
              <div className="mb-4">
                <i className="mdi mdi-alert-circle-outline display-1 text-danger"></i>
              </div>
              <h4 className="mb-3">Ops! Algo deu errado</h4>
              <p className="text-muted mb-4">
                Ocorreu um erro inesperado. Por favor, tente novamente.
              </p>
              
              {process.env.NODE_ENV === "development" && this.state.error && (
                <Alert color="danger" className="text-start mb-4">
                  <h6>Detalhes do erro (apenas em desenvolvimento):</h6>
                  <pre className="mb-0" style={{ fontSize: "12px" }}>
                    {this.state.error.toString()}
                    {this.state.errorInfo && this.state.errorInfo.componentStack}
                  </pre>
                </Alert>
              )}

              <div className="d-flex gap-2 justify-content-center">
                <Button color="primary" onClick={this.handleReset}>
                  <i className="mdi mdi-refresh me-1"></i>
                  Tentar novamente
                </Button>
                <Button color="secondary" outline onClick={() => window.history.back()}>
                  <i className="mdi mdi-arrow-left me-1"></i>
                  Voltar
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
