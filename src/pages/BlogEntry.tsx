import { Link, useParams } from 'react-router-dom';
import { useMetaTags } from '../hooks/useMetaTags';
import { getPostBySlug } from '../data/blogPosts';
import { postContent } from '../content/blog';

const BlogEntry = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;
  const Content = slug ? postContent[slug] : undefined;

  useMetaTags({
    title: post && Content
      ? `${post.title} | Micah Jones`
      : 'Post Not Found | Micah Jones',
    description: post && Content
      ? post.excerpt
      : 'The requested blog post could not be found.',
    keywords: 'Web Development Blog, React Blog, TypeScript, JavaScript, Tech Blog, Micah Jones Blog',
    ogTitle: post && Content ? post.title : 'Post Not Found',
    ogDescription: post && Content
      ? post.excerpt
      : 'The requested blog post could not be found.',
    ogUrl: post?.slug && Content
      ? `https://micahjones.dev/blog/${post.slug}`
      : 'https://micahjones.dev/blog',
  });

  if (!post || !Content) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-gray-100">Post not found</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          The article you are looking for does not exist.
        </p>
        <Link
          to="/blog"
          className="text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-medium"
        >
          ← Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="w-full max-w-3xl mx-auto px-4 py-8">
      <Link
        to="/blog"
        className="inline-block mb-6 text-blue-700 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-medium"
      >
        ← Back to Blog
      </Link>
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">{post.title}</h1>
      <p className="text-sm mb-8 text-gray-500 dark:text-gray-400">
        {new Date(post.date).toLocaleDateString()}
      </p>
      <div className="space-y-4 text-gray-700 dark:text-gray-300 leading-relaxed">
        <Content />
      </div>
    </article>
  );
};

export default BlogEntry;
