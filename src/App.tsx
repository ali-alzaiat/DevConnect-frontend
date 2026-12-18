import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import Layout from './components/layout/Layout';
import { useCheckLoginStatus } from './api/generated/auth/auth';
import { ProtectedRoute } from './components/general/ProtectedRoute';
import SignUp from './components/SignUp/SignUp';
import { CustomSpinner } from './components/general/CustomSpinner';

const Home = lazy(() => import('./components/home/Home'));
const Projects = lazy(() => import('./components/projects/Projects'));
const ProjectDetails = lazy(() => import('./components/projects/ProjectDetails/ProjectDetails'));
const Snippets = lazy(() => import('./components/snippets/Snippets'));
const SnippetDetails = lazy(() => import('./components/snippets/SnippetDetails/SnippetDetails'));
const Articles = lazy(() => import('./components/articles/Articles'));
const ArticleDetails = lazy(() => import('./components/articles/ArticleDetails/ArticleDetails'));
const Preferences = lazy(() => import('./components/Settings/Preferences'));
const Profile = lazy(() => import('./components/profile/Profile'));
const Chats = lazy(() => import('./components/chats/Chats'));
const Explore = lazy(() => import('./components/explore/Explore'));
const UserDetail = lazy(() => import('./components/users/UserDetail/UserDetail'));
const ForgotPassword = lazy(() => import('./components/ForgotPassword/ForgotPassword'));
const ResetPassword = lazy(() => import('./components/ResetPassword/ResetPassword'));
const Login = lazy(() => import('./components/login/Login'));
const NotFound = lazy(() => import('./components/general/NotFound'));

function App() {
  // On a fresh load there is no access token yet: /auth/me answers 401, the
  // API client refreshes with the cookie and retries, so this resolves to the
  // user when the session is still alive. No retry: a 401 here means signed out.
  const { data: user, isLoading } = useCheckLoginStatus({ query: { retry: false } });

  if (isLoading) return <CustomSpinner fullPage />;

  const showProtected = user != null;

  return (
    <Suspense fallback={null}>
      <Routes>
        <Route element={<ProtectedRoute isAllowed={showProtected} />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/chats" element={<Chats />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/articles/:id" element={<ArticleDetails />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/snippets" element={<Snippets />} />
            <Route path="/snippets/:id" element={<SnippetDetails />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/users/:id" element={<UserDetail />} />
            <Route path="/settings" element={<Preferences />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </Suspense>
  );
}

export default App;
