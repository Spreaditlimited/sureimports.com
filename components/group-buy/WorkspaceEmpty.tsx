import Link from '@/components/dashboard/navigation/DashboardLink';
import {
  Lightbulb,
  PackageCheck,
  Users,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { SuggestProduct } from './Actions';
import styles from './group-buy.module.css';
export default function WorkspaceEmpty() {
  return (
    <section
      className={styles.workspaceEmpty}
      aria-labelledby="group-buy-empty-title"
    >
      <div className={styles.emptyIntro}>
        <span className={styles.emptySymbol}>
          <Users size={30} strokeWidth={1.6} />
        </span>
        <h2 id="group-buy-empty-title">
          No groups are open yet.
          <br />
          Help shape the first ones.
        </h2>
        <p className={styles.emptyLead}>
          What would you stock in your shop? Suggest a product, and help us find
          the next opportunity to buy in bulk together.
        </p>
        <div className={styles.emptyActions}>
          <SuggestProduct signedIn />
          <Link href="/dashboard/group-buy?tab=board">
            Visit the product board <ArrowRight size={16} />
          </Link>
        </div>
        <p className={styles.emptyReassurance}>
          <ShieldCheck size={15} />
          Suggesting a product does not commit you to paying.
        </p>
      </div>
      <div className={styles.emptySteps}>
        <h3>From a good idea to your stock.</h3>
        {[
          {
            Icon: Lightbulb,
            title: 'Suggest what you would sell',
            text: 'Share a product link and the details that matter to your customers.',
          },
          {
            Icon: PackageCheck,
            title: 'We check it and cost it',
            text: 'Sure Imports verifies the supplier, MOQ and unit landed price, including shipping and clearing to Lagos.',
          },
          {
            Icon: Users,
            title: 'Join when orders open',
            text: 'Choose 50 units or multiples of 50. Paid quantities from resellers combine to meet the supplier’s MOQ.',
          },
        ].map(({ Icon, title, text }, i) => (
          <div key={title} className={styles.emptyStep}>
            <span>
              <Icon size={18} />
            </span>
            <div>
              <small>0{i + 1}</small>
              <h4>{title}</h4>
              <p>{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
