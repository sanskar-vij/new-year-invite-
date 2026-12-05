import ErrorBoundary from './components/ErrorBoundary';
import PageStage from './invitation/PageStage';

export default function App() {
  return (
    <ErrorBoundary>
      <PageStage />
    </ErrorBoundary>
  );
}
