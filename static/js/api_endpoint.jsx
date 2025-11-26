import React, { useState } from 'react';
import PropTypes from 'prop-types';

/**
 * ApiEndpoint - A collapsible component for displaying API endpoint documentation
 *
 * @component
 * @example
 * <ApiEndpoint method="GET" path="/api/config" unprotected={false}>
 *   <p>Returns the current configuration</p>
 * </ApiEndpoint>
 */

// Styles for this element are defined in src/css/custom.css

export default function ApiEndpoint({ method, path, unprotected, children }) {
  const [open, setOpen] = useState(false);

  const toggleInfo = () => {
    setOpen(!open);
  };

  const authTitle = unprotected
    ? "Authentication is not required for this endpoint"
    : "Authentication is required for this endpoint";

  return (
    <div className="api-endpoint">
      <div
        onClick={toggleInfo}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleInfo();
          }
        }}
        className="api-endpoint-header"
        role="button"
        tabIndex={0}
        aria-expanded={open}
      >
        <div className={`api-endpoint-method ${method}`}>
          {method}
        </div>
        <code>{path}</code>
        <div
          className="api-endpoint-protection"
          title={authTitle}
          aria-label={authTitle}
        >
          {unprotected ? "🔓" : "🔒"}
        </div>
      </div>
      {open && (
        <div className="api-endpoint-content">
          {children}
        </div>
      )}
    </div>
  );
}

ApiEndpoint.propTypes = {
  method: PropTypes.oneOf(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']).isRequired,
  path: PropTypes.string.isRequired,
  unprotected: PropTypes.bool,
  children: PropTypes.node,
};

ApiEndpoint.defaultProps = {
  unprotected: false,
  children: null,
};