import { Link } from 'react-router-dom';

const features = [
  { title: 'Routing', text: 'Nested routes, URL params and a 404 page, all without full page reloads.' },
  { title: 'Theming', text: 'Light and dark mode driven by design tokens, remembered between visits.' },
  { title: 'Responsive', text: 'Flexbox for the navbar and hero, Grid for the card lists.' },
];

export default function Home() {
  return (
    <div className="flex flex-col gap-12">
      {/* Hero: stacked on mobile, side by side from md (768px) */}
      <section className="flex flex-col gap-6 md:flex-row md:items-center md:gap-12">
        <div className="flex-1">
          <h1 className="text-4xl font-bold tracking-tight">King&apos;s World</h1>
          <p className="mt-4 text-lg text-muted">
            Welcome to the world of Kush where every dream becomes a reality. Explore the wonders of this magical place.
          </p>
          <Link
            to="/users"
            className="mt-6 inline-block rounded-card bg-primary px-4 py-2 font-medium text-primary-contrast hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            See the users
          </Link>
        </div>
        <div className="flex-1 rounded-card border border-line bg-surface p-6 shadow-sm">
          <p className="text-sm font-medium text-muted">At a glance you can see that this project contains:</p>
          <ul className="mt-3 space-y-2">
            
            <li>6 routes, including a protected one</li>
            <li>2 themes from one set of tokens</li>
            <li>3 breakpoints: mobile, tablet, desktop</li>
          </ul>
        </div>
      </section>

      {/* Features: as many columns as fit, each at least 16rem wide */}
      <section>
        <h2 className="text-2xl font-semibold">What&apos;s inside</h2>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-4">
          {features.map((f) => (
            <li key={f.title} className="rounded-card border border-line bg-surface p-4 shadow-sm">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}