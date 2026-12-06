import { AuthPage } from '@/components/public/AuthPage';
import { ResetForm } from './ResetForm';

export const metadata = { title: 'Forgot password | Surreil Logistics' };

export default function ForgotPasswordPage() {
  return (
    <AuthPage
      title="Reset your"
      accent="password"
      description="Get help recovering access to your account."
    >
      <ResetForm />
    </AuthPage>
  );
}
