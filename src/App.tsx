import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { HomePage } from './pages/Home/HomePage';
import {
  DiscoveryCollectionPage,
  DiscoverySearchResultsPage,
  GameDetailPage,
  GameDiscoveryPage,
} from './features/discovery';
import { GameHubGuidePage } from './pages/GameHubGuide/GameHubGuidePage';
import { MapsGamesPage } from './pages/GameHubGuide/MapsGamesPage';
import { GameMapGuidesPage } from './pages/GameHubGuide/GameMapGuidesPage';
import { MapGuideDetailPage } from './pages/GameHubGuide/MapGuideDetailPage';
import { LevelsGamesPage } from './pages/GameHubGuide/LevelsGamesPage';
import { GameLevelGuidesPage } from './pages/GameHubGuide/GameLevelGuidesPage';
import { LevelGuideDetailPage } from './pages/GameHubGuide/LevelGuideDetailPage';
import { LevelGuideEditorPage } from './pages/GameHubGuide/LevelGuideEditorPage';
import { OptimizationGamesPage } from './pages/GameHubGuide/OptimizationGamesPage';
import { GameOptimizationGuidesPage } from './pages/GameHubGuide/GameOptimizationGuidesPage';
import { OptimizationGuideDetailPage } from './pages/GameHubGuide/OptimizationGuideDetailPage';
import { OptimizationGuideEditorPage } from './pages/GameHubGuide/OptimizationGuideEditorPage';
import { TipsGamesPage } from './pages/GameHubGuide/TipsGamesPage';
import { GameTipsGuidesPage } from './pages/GameHubGuide/GameTipsGuidesPage';
import { TipGuideDetailPage } from './pages/GameHubGuide/TipGuideDetailPage';
import { TipsGuideEditorPage } from './pages/GameHubGuide/TipsGuideEditorPage';
import {
  MarketCartPage,
  MarketCategoriesPage,
  MarketCheckoutPage,
  MarketHomePage,
  MarketOrdersPage,
  MarketProductDetailPage,
  MarketplaceProvider,
  MarketWishlistPage,
} from './features/marketplace';
import { PluginStorePage } from './pages/PluginStore/PluginStorePage';
import { PluginDetailPage } from './pages/PluginStore/PluginDetailPage';
import { PluginSubmitPage } from './pages/PluginStore/PluginSubmitPage';
import { MyPluginSubmissionsPage } from './pages/PluginStore/MyPluginSubmissionsPage';
import { SignInPage } from './pages/Auth/SignInPage';
import { SignUpPage } from './pages/Auth/SignUpPage';
import { VerifyEmailPage } from './pages/Auth/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/Auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/Auth/ResetPasswordPage';
import { ProfilePage } from './pages/Auth/ProfilePage';
import { AdminDashboardPage } from './pages/Admin/AdminDashboardPage';
import { DownloadPage } from './pages/Download/DownloadPage';
import { NewsHubPage } from './features/news-hub';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MarketplaceProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discovery" element={<GameDiscoveryPage />} />
          <Route
            path="/discovery/search"
            element={<DiscoverySearchResultsPage />}
          />
          <Route
            path="/discovery/collection"
            element={<DiscoveryCollectionPage />}
          />
          <Route path="/discovery/:slug" element={<GameDetailPage />} />
          <Route path="/guides" element={<GameHubGuidePage />} />
          <Route path="/guides/maps" element={<MapsGamesPage />} />
          <Route
            path="/guides/maps/game/:slug"
            element={<GameMapGuidesPage />}
          />
          <Route
            path="/guides/maps/guide/:id"
            element={<MapGuideDetailPage />}
          />
          <Route path="/guides/levels" element={<LevelsGamesPage />} />
          <Route
            path="/guides/levels/new"
            element={
              <ProtectedRoute>
                <LevelGuideEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guides/levels/edit/:id"
            element={
              <ProtectedRoute>
                <LevelGuideEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guides/levels/game/:slug"
            element={<GameLevelGuidesPage />}
          />
          <Route
            path="/guides/levels/guide/:id"
            element={<LevelGuideDetailPage />}
          />
          <Route
            path="/guides/optimization"
            element={<OptimizationGamesPage />}
          />
          <Route
            path="/guides/optimization/new"
            element={
              <ProtectedRoute>
                <OptimizationGuideEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guides/optimization/edit/:id"
            element={
              <ProtectedRoute>
                <OptimizationGuideEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guides/optimization/game/:slug"
            element={<GameOptimizationGuidesPage />}
          />
          <Route
            path="/guides/optimization/guide/:id"
            element={<OptimizationGuideDetailPage />}
          />
          <Route path="/guides/tips" element={<TipsGamesPage />} />
          <Route
            path="/guides/tips/new"
            element={
              <ProtectedRoute>
                <TipsGuideEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guides/tips/edit/:id"
            element={
              <ProtectedRoute>
                <TipsGuideEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guides/tips/game/:slug"
            element={<GameTipsGuidesPage />}
          />
          <Route
            path="/guides/tips/guide/:id"
            element={<TipGuideDetailPage />}
          />
          <Route path="/marketplace" element={<MarketHomePage />} />
          <Route
            path="/marketplace/categories"
            element={<MarketCategoriesPage />}
          />
          <Route
            path="/marketplace/categories/:slug"
            element={<MarketCategoriesPage />}
          />
          <Route
            path="/marketplace/product/:slug"
            element={<MarketProductDetailPage />}
          />
          <Route path="/marketplace/cart" element={<MarketCartPage />} />
          <Route
            path="/marketplace/wishlist"
            element={<MarketWishlistPage />}
          />
          <Route
            path="/marketplace/checkout"
            element={<MarketCheckoutPage />}
          />
          <Route path="/marketplace/orders" element={<MarketOrdersPage />} />
          <Route path="/plugins" element={<PluginStorePage />} />
          <Route
            path="/plugins/submit"
            element={
              <ProtectedRoute>
                <PluginSubmitPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/plugins/my-submissions"
            element={
              <ProtectedRoute>
                <MyPluginSubmissionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/plugins/edit/:id"
            element={
              <ProtectedRoute>
                <PluginSubmitPage />
              </ProtectedRoute>
            }
          />
          <Route path="/plugins/:slug" element={<PluginDetailPage />} />
          <Route path="/download" element={<DownloadPage />} />
          <Route path="/news-hub" element={<NewsHubPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </MarketplaceProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
