'use client';

import { Link } from '@/lib/types';

interface ArticlePageProps {
  link: Link;
}

/**
 * 📘 ArticlePage Component
 * 
 * Renders a simple article page with Open Graph meta tags for Facebook bots.
 * This creates beautiful preview cards when links are shared on Facebook.
 * 
 * Real users never see this - they get the video player instead.
 */
export default function ArticlePage({ link }: ArticlePageProps) {
  // Use link data for meta tags, with fallbacks
  const title = (link as any).title || 'Watch Now';
  const description = (link as any).description || 'Click to watch this amazing video!';
  const thumbnail = (link as any).thumbnail_url || link.video_url;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-8">
      <article className="max-w-2xl w-full bg-white/10 backdrop-blur-lg rounded-2xl overflow-hidden shadow-2xl">
        {/* Thumbnail/Preview Image */}
        <div className="relative aspect-video bg-black">
          {thumbnail && (
            <img 
              src={thumbnail} 
              alt={title}
              className="w-full h-full object-cover"
            />
          )}
          {/* Play button overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
              <svg className="w-10 h-10 text-purple-600 ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="text-gray-300 leading-relaxed">{description}</p>
          
          {/* CTA Button */}
          <button className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-xl hover:from-purple-600 hover:to-pink-700 transition-all transform hover:scale-105 shadow-lg">
            🎬 Watch Now
          </button>
        </div>
      </article>
    </div>
  );
}
