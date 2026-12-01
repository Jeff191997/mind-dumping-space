import Markdown from 'react-markdown';

export default function MarkdownContent({ content }) {
  return (
    <div className="prose prose-stone min-w-0 max-w-[64ch] wrap-anywhere prose-pre:max-w-full prose-pre:overflow-x-auto">
      <Markdown skipHtml>{content}</Markdown>
    </div>
  );
}
