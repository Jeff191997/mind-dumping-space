import Markdown from 'react-markdown';

export default function MarkdownContent({ content }) {
  return (
    <div className="prose prose-stone wrap-anywhere">
      <Markdown skipHtml>{content}</Markdown>
    </div>
  );
}
