import { Link } from 'react-router-dom';

/**
 * Breadcrumbs component — renders visible breadcrumb trail.
 * Structured data (BreadcrumbList schema) is handled by the SEO component.
 *
 * @param {Object} props
 * @param {Array<{label: string, to: string}>} props.items - Breadcrumb items (last item is current page)
 */
const Breadcrumbs = ({ items = [] }) => {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="py-3 px-4 sm:px-6 lg:px-8">
      <ol className="flex flex-wrap items-center gap-1 text-sm font-poppins text-gray-500">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={item.to} className="flex items-center gap-1">
              {index > 0 && (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-gray-400"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              )}

              {isLast ? (
                <span className="text-gray-800 font-medium" aria-current="page">
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to}
                  className="hover:text-black transition-colors duration-200 hover:underline"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
