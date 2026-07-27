import React from 'react'

export default function ExternalLink({ href, className, children }) {
  return React.createElement(
    'a',
    {
      href: href,
      target: '_blank',
      rel: 'noreferrer',
      className: className,
    },
    children
  )
}