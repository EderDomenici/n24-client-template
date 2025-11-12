import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Storefront from "./pages/Storefront";
import Checkout from "./pages/Checkout";
import OrderReview from "./pages/OrderReview";
import OrderConfirmation from "./pages/OrderConfirmation";
import CartPage from "./pages/Cart";
import DeliveryDetails from "./pages/DeliveryDetails";
import ProtectedRoute from "./components/shared/ProtectedRoute";
import NotFound from "./pages/NotFound";
import PWAInstallPrompt from "./components/shared/PWAInstallPrompt";
import OfflineIndicator from "./components/shared/OfflineIndicator";
import ErrorBoundary from "./components/shared/ErrorBoundary";
import RouteErrorBoundary from "./components/shared/RouteErrorBoundary";
import PushNotificationPrompt from "./components/admin/PushNotificationPrompt";

import ThemeTransition from "./components/shared/ThemeTransition";
import { useTheme } from "./hooks/useTheme";
import { logger } from "./lib/logger";
import { useAuthStore } from "./stores/useAuthStore";


const App = () => {
  const { isTransitioning, targetTheme, completeTransition } = useTheme();
  const { isAuthenticated } = useAuthStore();

  // Inicializar tema na primeira carga
  useEffect(() => {
    const root = window.document.documentElement;
    const initialTheme = localStorage.getItem('theme') || 'system';
    
    // Adicionar classe de preload para evitar flash
    root.classList.add('theme-transition');
    
    root.classList.remove('light', 'dark');
    
    if (initialTheme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(initialTheme);
    }

    // Handler global para promises rejeitadas
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      logger.error('🚨 Promise rejeitada não capturada:', event.reason);
      
      // Salvar erro
      const errorData = {
        type: 'unhandledRejection',
        reason: event.reason,
        timestamp: new Date().toISOString(),
        url: window.location.href
      };
      
      try {
        const errorId = `unhandled_${Date.now()}`;
        localStorage.setItem(errorId, JSON.stringify(errorData));
      } catch (e) {
        logger.warn('Não foi possível salvar erro:', e);
      }
      
      // Prevenir que o erro apareça no console (opcional)
      // event.preventDefault();
    };

    // Handler global para erros JavaScript
    const handleError = (event: ErrorEvent) => {
      logger.error('🚨 Erro JavaScript global:', event.error);
      
      const errorData = {
        type: 'javascriptError',
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error,
        timestamp: new Date().toISOString(),
        url: window.location.href
      };
      
      try {
        const errorId = `js_error_${Date.now()}`;
        localStorage.setItem(errorId, JSON.stringify(errorData));
      } catch (e) {
        logger.warn('Não foi possível salvar erro:', e);
      }
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, []);

  return (
    <ErrorBoundary>
      <TooltipProvider>
        <Toaster />
        <Sonner
          toastOptions={{
            classNames: {
              toast: 'border-border bg-background text-foreground',
              success: 'text-secondary border-secondary/50',
              error: 'text-destructive border-destructive/50',
              warning: 'text-tobacco-gold border-tobacco-gold/50',
              info: 'text-primary border-primary/50',
            },
          }}
        />
        
        {/* PWA Components */}
        <OfflineIndicator />
        <PWAInstallPrompt />
        
        {/* Push Notifications - Apenas para admins autenticados */}
        {isAuthenticated && <PushNotificationPrompt />}
        
        {/* Theme Transition */}
        <ThemeTransition 
          isTransitioning={isTransitioning}
          targetTheme={targetTheme}
          onTransitionComplete={completeTransition}
        />
        
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <RouteErrorBoundary>
                <Landing />
              </RouteErrorBoundary>
            } />
            <Route path="/storefront" element={
              <RouteErrorBoundary>
                <Storefront />
              </RouteErrorBoundary>
            } />
            <Route path="/cart" element={
              <RouteErrorBoundary>
                <CartPage />
              </RouteErrorBoundary>
            } />
            <Route path="/delivery-details" element={
              <RouteErrorBoundary>
                <DeliveryDetails />
              </RouteErrorBoundary>
            } />
            <Route path="/checkout" element={
              <RouteErrorBoundary>
                <Checkout />
              </RouteErrorBoundary>
            } />
            <Route path="/order-review" element={
              <RouteErrorBoundary>
                <OrderReview />
              </RouteErrorBoundary>
            } />
            <Route path="/order-confirmation/:orderId" element={
              <RouteErrorBoundary>
                <OrderConfirmation />
              </RouteErrorBoundary>
            } />
            <Route path="/admin/login" element={
              <RouteErrorBoundary>
                <Login />
              </RouteErrorBoundary>
            } />
            
            <Route path="/admin" element={
              <RouteErrorBoundary>
                <ProtectedRoute>
                  <Admin />
                </ProtectedRoute>
              </RouteErrorBoundary>
            } />
            
            <Route path="/admin/products" element={
              <RouteErrorBoundary>
                <ProtectedRoute>
                  <Admin />
                </ProtectedRoute>
              </RouteErrorBoundary>
            } />
            
            <Route path="/admin/orders" element={
              <RouteErrorBoundary>
                <ProtectedRoute>
                  <Admin />
                </ProtectedRoute>
              </RouteErrorBoundary>
            } />
            
            <Route path="/admin/users" element={
              <RouteErrorBoundary>
                <ProtectedRoute>
                  <Admin />
                </ProtectedRoute>
              </RouteErrorBoundary>
            } />
            
            <Route path="/admin/settings" element={
              <RouteErrorBoundary>
                <ProtectedRoute>
                  <Admin />
                </ProtectedRoute>
              </RouteErrorBoundary>
            } />
            
            <Route path="/admin/stock" element={
              <RouteErrorBoundary>
                <ProtectedRoute>
                  <Admin />
                </ProtectedRoute>
              </RouteErrorBoundary>
            } />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </ErrorBoundary>
  );
};

export default App;
