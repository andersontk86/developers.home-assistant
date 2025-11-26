import React, { useEffect, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';

/**
 * Normalizes a URL by removing protocol and converting to lowercase
 * @param {string} url - The URL to normalize
 * @returns {string} The normalized URL
 */
function normalizeUrl(url) {
  return url.toLowerCase().replace(/^https?(:\/\/)?/, '');
}

/**
 * Calculates the vertical position of an element relative to the document
 * @param {HTMLElement} element - The element to measure
 * @returns {number} The vertical offset in pixels
 */
function findPosY(element) {
  let top = 0;
  let currentElement = element;

  if (currentElement.offsetParent) {
    while (currentElement.offsetParent) {
      top += currentElement.offsetTop;
      currentElement = currentElement.offsetParent;
    }
  } else if (currentElement.y) {
    top += currentElement.y;
  }

  return top;
}

/**
 * Builds a query string from an object of parameters
 * @param {Object} params - Key-value pairs for query parameters
 * @returns {string} The formatted query string (without leading '?')
 */
function buildQueryString(params) {
  const entries = Object.entries(params);
  if (entries.length === 0) return '';

  return entries
    .map(([key, value]) => `${key}=${value}`)
    .join('&');
}

/**
 * DiscussionBox - Embeds a Discourse discussion forum in an iframe
 *
 * This component handles:
 * - Dynamic iframe height adjustment based on content
 * - Automatic scrolling when navigating within the iframe
 * - Secure cross-origin communication with the Discourse forum
 *
 * @component
 * @example
 * <DiscussionBox
 *   discourseUrl="https://community.home-assistant.io/"
 *   discourseEmbedUrl="https://developers.home-assistant.io/docs/asyncio_index"
 *   discourseUserName="example_user"
 * />
 */
export default function DiscussionBox({ discourseUrl, discourseEmbedUrl, discourseUserName }) {
  const iframeRef = useRef(null);

  /**
   * Builds the iframe source URL with appropriate query parameters
   */
  const getIframeSource = useCallback(() => {
    const queryParams = {};

    if (discourseEmbedUrl) {
      // Validate that the URL is not a relative path
      if (discourseEmbedUrl.startsWith('/')) {
        console.error('discourseEmbedUrl must be a full URL, not a relative path');
      }
      queryParams.embed_url = encodeURIComponent(discourseEmbedUrl);
    }

    if (discourseUserName) {
      queryParams.discourse_username = discourseUserName;
    }

    const queryString = buildQueryString(queryParams);
    return `${discourseUrl}embed/comments${queryString ? `?${queryString}` : ''}`;
  }, [discourseUrl, discourseEmbedUrl, discourseUserName]);

  /**
   * Handles post messages from the Discourse iframe
   * Supports:
   * - discourse-resize: Adjusts iframe height
   * - discourse-scroll: Scrolls to specific position within iframe
   */
  const handlePostMessage = useCallback((event) => {
    if (!event || !event.data) return;

    const iframe = iframeRef.current;
    if (!iframe) return;

    // Validate that the message originated from the discourse URL
    const normalizedDiscourseUrl = normalizeUrl(discourseUrl);
    const normalizedOrigin = normalizeUrl(event.origin);

    if (!normalizedDiscourseUrl.includes(normalizedOrigin)) {
      return;
    }

    const { type, height, top } = event.data;

    // Handle iframe height adjustment
    if (type === 'discourse-resize' && height) {
      iframe.height = `${height}px`;
    }

    // Handle scroll positioning
    if (type === 'discourse-scroll' && top !== undefined) {
      const iframeOffsetY = findPosY(iframe);
      const destY = iframeOffsetY + top;
      window.scrollTo(0, destY);
    }
  }, [discourseUrl]);

  // Set up and tear down the message event listener
  useEffect(() => {
    window.addEventListener('message', handlePostMessage, false);

    return () => {
      window.removeEventListener('message', handlePostMessage);
    };
  }, [handlePostMessage]);

  return (
    <div className="discussion-box-container">
      <iframe
        ref={iframeRef}
        title="discussion box"
        src={getIframeSource()}
        id="discourse-embed-frame"
        width="100%"
        frameBorder="0"
        scrolling="no"
      />
    </div>
  );
}

DiscussionBox.propTypes = {
  discourseUrl: PropTypes.string.isRequired,
  discourseEmbedUrl: PropTypes.string.isRequired,
  discourseUserName: PropTypes.string,
};

DiscussionBox.defaultProps = {
  discourseUserName: null,
};
