import { Link } from 'react-router-dom';
import ExternalLink from '../components/ExternalLink';
import { ExternalIcon } from '../components/Icons';
import { useMetaTags } from '../hooks/useMetaTags';
import { BLOG_POSTS, formatPostDate } from '../data/blogPosts';

const Blog = () => {
  useMetaTags({
    title: 'Micah Jones - Full-Stack Developer | Blog',
    description: 'Articles and thoughts about the web written by Micah Jones',
    keywords: 'Web Development Blog, React Blog, TypeScript, JavaScript, Tech Blog, Micah Jones Blog, Developer Blog',
    ogTitle: 'Micah Jones - Web Development Blog',
    ogDescription: 'Articles and thoughts about the web written by Micah Jones',
    ogUrl: 'https://micahjones.dev/blog',
  });

  return (
    <div className="shell py-14 md:py-20">
      <h1 className="display text-6xl md:text-8xl">Blog</h1>
      <p className="mt-5 text-lg text-muted">A place to share my thoughts and ideas.</p>
      <div className="mt-12 border-t-4 border-accent">
        {BLOG_POSTS.map((post) => (
          <article
            key={post.id}
            className="grid gap-x-16 gap-y-3 border-b border-line py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
          >
            <p className="text-muted">{formatPostDate(post.date)}</p>
            <div>
              <h2 className="display max-w-3xl text-2xl !leading-tight md:text-3xl">{post.title}</h2>
              <p className="mt-3 text-lg">{post.excerpt}</p>
              {post.slug ? (
                <Link to={`/blog/${post.slug}`} className="text-link mt-3">
                  Read more
                  <span className="sr-only">: {post.title}</span>
                </Link>
              ) : post.link ? (
                <ExternalLink href={post.link} className="text-link mt-3">
                  Read on Medium
                  <span className="sr-only">: {post.title}</span>
                  <ExternalIcon />
                </ExternalLink>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default Blog;
