import { currentUser } from '@/lib/auth/current-user';
import { trainingPromotionFor } from '@/lib/training/promotion';
import TrainingPromotion from '@/components/training/TrainingPromotion';
import DashboardOverview from './DashboardOverview';
import ProfileReminder from '@/components/dashboard/profile-reminder/ProfileReminder';

export default async function Dashboard() {
  const user = await currentUser();
  const training = user
    ? await trainingPromotionFor(user.pidUser, user.userEmail)
    : null;
  return (
    <>
      <DashboardOverview
        trainingPromotion={
          training ? <TrainingPromotion state={training} compact /> : null
        }
      />
      <ProfileReminder />
    </>
  );
}
