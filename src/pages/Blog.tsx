import { Link } from 'react-router-dom';
import { useMetaTags } from '../hooks/useMetaTags';
import { BLOG_POSTS } from '../data/blogPosts';

const Blog = () => {
  useMetaTags({
    title: 'Micah Jones - Full Stack Developer | Blog',
    description: 'Articles and thoughts about the web written by Micah Jones',
    keywords: 'Web Development Blog, React Blog, TypeScript, JavaScript, Tech Blog, Micah Jones Blog, Developer Blog',
    ogTitle: 'Micah Jones - Web Development Blog',
    ogDescription: 'Articles and thoughts about the web written by Micah Jones',
    ogUrl: 'https://micahjones.dev/blog',
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-gray-100">Blog</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">A place to share my thoughts and ideas.</p>
      <div className="space-y-8">
        {BLOG_POSTS.map((post) => (
          <article key={post.id} className="border-b border-gray-200 dark:border-gray-700 pb-8">
            <h2 className="text-2xl font-semibold mb-2 text-gray-900 dark:text-gray-100">{post.title}</h2>
            <p className="text-sm mb-4 text-gray-500 dark:text-gray-400">{new Date(post.date).toLocaleDateString()}</p>
            <p className="text-gray-700 dark:text-gray-300">{post.excerpt}</p>
            {post.slug ? (
              <Link
                to={`/blog/${post.slug}`}
                className="inline-block mt-4 text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-medium"
              >
                Read more →
              </Link>
            ) : post.link ? (
              <a
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-medium"
              >
                Read more →
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
};

export default Blog;
