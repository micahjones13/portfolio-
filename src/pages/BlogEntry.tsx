import { Link, useParams } from 'react-router-dom';
import { useMetaTags } from '../hooks/useMetaTags';
import { formatPostDate, getPostBySlug } from '../data/blogPosts';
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
      <div className="shell max-w-4xl py-14 md:py-20">
        <h1 className="display text-4xl md:text-6xl">Post not found</h1>
        <p className="mb-6 mt-5 text-lg text-muted">The article you are looking for does not exist.</p>
        <Link to="/blog" className="text-link">
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="shell max-w-4xl py-10 md:py-16">
      <Link to="/blog" className="text-link">
        Back to Blog
      </Link>
      <h1 className="display mt-6 text-5xl md:text-7xl">{post.title}</h1>
      <p className="mb-10 mt-5 text-muted">{formatPostDate(post.date)}</p>
      <div className="prose-post max-w-[68ch]">
        <Content />
      </div>
    </article>
  );
};

export default BlogEntry;
