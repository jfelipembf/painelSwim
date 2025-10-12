import React from "react"
import "./LoadingSkeleton.scss"

const LoadingSkeleton = ({ 
  width = "100%", 
  height = "20px", 
  borderRadius = "4px",
  className = "",
  count = 1,
  style = {}
}) => {
  const skeletons = Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className={`loading-skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
        ...style,
        marginBottom: count > 1 && index < count - 1 ? "8px" : "0"
      }}
    />
  ))

  return <>{skeletons}</>
}

export const TableSkeleton = ({ rows = 5, columns = 4 }) => (
  <tbody>
    {Array.from({ length: rows }, (_, rowIndex) => (
      <tr key={rowIndex}>
        {Array.from({ length: columns }, (_, colIndex) => (
          <td key={colIndex}>
            <LoadingSkeleton height="16px" />
          </td>
        ))}
      </tr>
    ))}
  </tbody>
)

export const CardSkeleton = () => (
  <div className="card">
    <div className="card-body">
      <LoadingSkeleton height="24px" width="60%" style={{ marginBottom: "12px" }} />
      <LoadingSkeleton height="16px" width="100%" count={3} />
    </div>
  </div>
)

export default LoadingSkeleton
