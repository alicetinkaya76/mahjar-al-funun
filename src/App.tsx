import TopBar from '@/components/TopBar';
import SiteFooter from '@/components/SiteFooter';
import AppRoutes from '@/router/AppRoutes';

/**
 * Application root. TopBar fixed at the top of every page; the route-
 * dependent page body sits below (HomePage / ObjectPage / NotFound /
 * later Artist/Section/Venue/Flow pages); SiteFooter at the bottom — a
 * brand mark and edition stamp. Chrome top-bottom symmetry: TopBar is
 * interactive (language, theme), SiteFooter is a passive signature.
 *
 * BrowserRouter sits at the top of main.tsx; useLocation/useNavigate
 * are available throughout the tree.
 */
export default function App() {
  return (
    <>
      <TopBar />
      <AppRoutes />
      <SiteFooter />
    </>
  );
}
