import { Link } from 'react-router-dom';
import { StatePage } from '@/features/public-website/StatePage';

export function NotFoundPage() {
  return (
    <main>
      <StatePage title="Page not found">
        <p>The page you requested does not exist on this clinic website.</p>
        <Link to="/" className="btn btn-solid">
          Back to home
        </Link>
      </StatePage>
    </main>
  );
}
