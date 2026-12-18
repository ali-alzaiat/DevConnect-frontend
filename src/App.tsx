import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import Layout from './components/layout/Layout';
import { useCheckLoginStatus } from './api/generated/auth/auth';
import { ProtectedRoute } from './components/general/ProtectedRoute';
import SignUp from './components/SignUp/SignUp';
import AuthSkeleton from './components/general/AuthSkeleton';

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
  // Sign-in is a bearer token in localStorage, so whether to show the app is known
  // before /auth/me answers. The shell renders right away; an invalid token is
  // caught by the 401 handler in axios-instance.ts, which sends the user to /login.
  const { data: user } = useCheckLoginStatus();
  const hasToken = !!localStorage.getItem('accessToken');
  const showProtected = user != null || hasToken;

  return (
    // Signed-in pages have their own boundary inside the layout (LayoutContent),
    // so this fallback is only seen on the sign-in pages.
    <Suspense fallback={<AuthSkeleton />}>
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
