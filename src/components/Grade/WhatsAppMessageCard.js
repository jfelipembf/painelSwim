import PropTypes from "prop-types"

const WhatsAppMessageCard = ({ structure, message }) => {
  if (!structure) {
    return (
      <pre className="bg-light border rounded p-3 mb-0 text-muted" style={{ whiteSpace: "pre-wrap" }}>
        {message || "Mensagem indisponível."}
      </pre>
    )
  }

  const { header, greeting, summary = [], body = [], footer = [] } = structure

  const renderSummary = () => {
    if (!summary.length) return null
    return (
      <ul className="mb-3 ps-3 text-muted">
        {summary.map((item, index) => (
          <li key={`summary-${index}`}>{item}</li>
        ))}
      </ul>
    )
  }

  const renderBody = () => {
    if (!body.length) {
      return <p className="mb-3 text-muted">Sem detalhes de objetivos nesta avaliação.</p>
    }

    return body.map((section, sectionIndex) => (
      <div key={`body-section-${section.title}-${sectionIndex}`} className="mb-3">
        <p className="fw-semibold mb-2">🎯 {section.title}</p>
        <ul className="mb-0 ps-3">
          {section.topics.map((topic, topicIndex) => (
            <li key={`topic-${topic.name}-${topicIndex}`} className="mb-1">
              <span className="me-2">{topic.icon}</span>
              <span className="fw-semibold">{topic.name}</span>
              {topic.resultLabel ? <span className="ms-2 text-success">{topic.resultLabel}</span> : null}
            </li>
          ))}
        </ul>
      </div>
    ))
  }

  const renderFooter = () => {
    if (!footer.length) return null
    return (
      <div className="pt-2 border-top">
        {footer.map((line, index) => (
          <p key={`footer-${index}`} className="mb-1 text-muted">
            {line}
          </p>
        ))}
      </div>
    )
  }

  return (
    <div className="whatsapp-message-card border rounded bg-white shadow-sm p-3">
      {header ? (
        <p className="text-success fw-bold mb-2" style={{ letterSpacing: "0.02em" }}>
          {header}
        </p>
      ) : null}
      {greeting ? <p className="fw-semibold mb-2">{greeting}</p> : null}
      {renderSummary()}
      {renderBody()}
      {renderFooter()}
      {message ? (
        <details className="mt-3">
          <summary className="cursor-pointer text-decoration-underline">Ver texto completo</summary>
          <pre className="bg-light border rounded p-3 mt-2 mb-0 text-muted" style={{ whiteSpace: "pre-wrap" }}>
            {message}
          </pre>
        </details>
      ) : null}
    </div>
  )
}

WhatsAppMessageCard.propTypes = {
  structure: PropTypes.shape({
    header: PropTypes.string,
    greeting: PropTypes.string,
    summary: PropTypes.arrayOf(PropTypes.string),
    body: PropTypes.arrayOf(
      PropTypes.shape({
        title: PropTypes.string,
        topics: PropTypes.arrayOf(
          PropTypes.shape({
            name: PropTypes.string,
            resultLabel: PropTypes.string,
            icon: PropTypes.string,
          })
        ),
      })
    ),
    footer: PropTypes.arrayOf(PropTypes.string),
  }),
  message: PropTypes.string,
}

WhatsAppMessageCard.defaultProps = {
  structure: null,
  message: "",
}

export default WhatsAppMessageCard
