import Markdown from 'react-markdown';

export default function MarkdownContent({ content }) {
  return (
    <div className="prose prose-stone min-w-0 max-w-[64ch] text-left wrap-anywhere prose-blockquote:ps-3 prose-ol:ps-5 prose-ul:ps-5 prose-li:ps-0 prose-li:marker:text-stone-600 prose-pre:max-w-full prose-pre:overflow-x-auto">
      <Markdown skipHtml>{content}</Markdown>
    </div>
  );
}
