import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import g from './global.module.css';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to build the
 * whole Mini-shop here — read docs/TASK.md, plan the approach with your assistant, and
 * build it in small, understood steps. Replace this component as you go, and
 * record each decision in CHANGELOG.md.
 */
export function App() {
  return (
    <div className={g.layout}>
      <Header />
      <main className={g.main}>
        <h1>Mini-shop — start here</h1>
        <p>
          Open <code>docs/TASK.md</code> for the requirements, then work through them with your AI
          assistant as a coach (see <code>AGENTS.md</code>). Log every decision in{' '}
          <code>CHANGELOG.md</code>.
        </p>
      </main>
      <Footer />
    </div>
  );
}
