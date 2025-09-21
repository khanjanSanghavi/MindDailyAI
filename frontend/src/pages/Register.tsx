import React from 'react';
import AuthLayout from '@/components/auth/AuthLayout';
import RegisterForm from '@/components/auth/RegisterForm';

const Register = () => {
  return (
    <AuthLayout
      title="Join MindDaily"
      subtitle="Start your mindful journey towards mental wellness"
      footerText="Already have an account?"
      footerLink="/login"
      footerLinkText="Sign in here"
    >
      <RegisterForm />
    </AuthLayout>
  );
};

export default Register;