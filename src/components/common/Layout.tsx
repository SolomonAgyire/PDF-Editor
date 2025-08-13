import React from 'react';
import { clsx } from 'clsx';

interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// Reusable Layout Container
interface ContainerProps extends BaseComponentProps {
  size?: 'full' | 'wide' | 'content';
}

export const Container: React.FC<ContainerProps> = ({ children, className, size = 'wide' }) => {
  const sizeClasses = {
    full: 'max-w-full px-4 sm:px-6',           // Full width with minimal padding
    wide: 'max-w-screen-2xl px-4 sm:px-6 lg:px-8', // Wide but reasonable max-width
    content: 'max-w-4xl px-4 sm:px-6 lg:px-8',     // Content-focused width
  };

  return (
    <div className={clsx('mx-auto', sizeClasses[size], className)}>
      {children}
    </div>
  );
};

// Page Header Component
interface PageHeaderProps extends BaseComponentProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ 
  title, 
  subtitle, 
  actions, 
  className 
}) => (
  <header className={clsx('bg-white border-b border-gray-200', className)}>
    <Container size="wide">
      <div className="flex justify-between items-center h-16">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center space-x-4">{actions}</div>}
      </div>
    </Container>
  </header>
);

// Main Content Wrapper
interface MainContentProps extends BaseComponentProps {
  size?: 'full' | 'wide' | 'content';
}

export const MainContent: React.FC<MainContentProps> = ({ children, className, size = 'wide' }) => (
  <main className={clsx('py-8', className)}>
    <Container size={size}>{children}</Container>
  </main>
);

// Full Page Layout
interface PageLayoutProps extends BaseComponentProps {
  headerTitle: string;
  headerSubtitle?: string;
  headerActions?: React.ReactNode;
  backgroundClass?: string;
  contentSize?: 'full' | 'wide' | 'content';
}

export const PageLayout: React.FC<PageLayoutProps> = ({ 
  children, 
  headerTitle, 
  headerSubtitle, 
  headerActions,
  backgroundClass = 'bg-gray-50',
  contentSize = 'wide',
  className 
}) => (
  <div className={clsx('min-h-screen', backgroundClass, className)}>
    <PageHeader 
      title={headerTitle} 
      subtitle={headerSubtitle} 
      actions={headerActions} 
    />
    <MainContent size={contentSize}>{children}</MainContent>
  </div>
);
