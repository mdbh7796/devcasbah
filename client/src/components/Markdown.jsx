import ReactMarkdown from 'react-markdown';

export default function Markdown({ children = '', className = '' }) {
  return (
    <div className={`prose-post break-words ${className}`}>
      <ReactMarkdown
        components={{
          a: ({ node: _node, ...props }) => (
            <a {...props} target="_blank" rel="noopener noreferrer" />
          ),
        }}
      >
        {children || ''}
      </ReactMarkdown>
    </div>
  );
}
