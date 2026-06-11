import { Episode } from '../models';

export function generateRss(episodes: Episode[], siteTitle = 'My Podcast') {
  const items = episodes
    .map((ep) => `
    <item>
      <title><![CDATA[${ep.title}]]></title>
      <description><![CDATA[${ep.description || ''}]]></description>
      <enclosure url="/uploads/${ep.filename}" length="0" type="audio/mpeg" />
      <pubDate>${new Date(ep.publishedAt).toUTCString()}</pubDate>
      <guid>${ep.id}</guid>
    </item>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>${siteTitle}</title>
      <link>/</link>
      <description>Feed gerado pelo Podcast Manager</description>
      ${items}
    </channel>
  </rss>`;
}
