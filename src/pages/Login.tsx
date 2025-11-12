import { LoginForm } from '@/components/auth/LoginForm';
import { Store, Sparkles } from 'lucide-react';

const Login = () => {
  return (
    <div className="w-full min-h-screen bg-background text-foreground md:grid md:grid-cols-2">
      {/* Coluna da Esquerda (Branding - Desktop Only) */}
      <div className="hidden md:flex flex-col items-center justify-center p-10 bg-gradient-to-br from-orange-500 via-orange-600 to-green-500 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        
        {/* Floating Elements */}
        <div className="absolute top-20 left-10 w-2 h-2 bg-white/30 rounded-full animate-pulse" />
        <div className="absolute top-40 right-20 w-1 h-1 bg-white/40 rounded-full animate-pulse delay-1000" />
        <div className="absolute bottom-32 left-16 w-1.5 h-1.5 bg-white/20 rounded-full animate-pulse delay-500" />
        
        <div className="text-center relative z-10">
          <div className="relative mb-8">
            <div className="w-24 h-24 bg-white/20 rounded-2xl backdrop-blur-sm flex items-center justify-center mx-auto mb-2">
              <Store className="h-12 w-12 text-white" />
            </div>
            <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-yellow-300 animate-pulse" />
          </div>
          
          <h1 className="text-6xl font-extrabold tracking-tighter text-white mb-2">
            N24
          </h1>
          <div className="w-16 h-1 bg-white/60 rounded-full mx-auto mb-6" />
          
          <p className="text-xl text-white/90 max-w-sm text-center leading-relaxed">
            Sistema completo para sua <span className="font-semibold">tabacaria</span>
          </p>
          <p className="text-lg text-white/70 max-w-sm text-center mt-2">
            Catálogo digital + WhatsApp + Gestão
          </p>
          
          {/* Features */}
          <div className="mt-8 space-y-3 text-left max-w-xs">
            <div className="flex items-center gap-3 text-white/80">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-sm">Catálogo digital elegante</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-sm">Pedidos via WhatsApp</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <span className="text-sm">Dashboard administrativo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo Principal (Mobile View + Desktop's Right Column) */}
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gradient-to-br from-background via-background to-muted/20">
        
        {/* Header para Mobile (Mobile Only) */}
        <div className="md:hidden mb-8 text-center">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Store className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold bg-gradient-primary bg-clip-text text-transparent">N24</h1>
          <p className="text-muted-foreground mt-2">Painel Administrativo</p>
        </div>

        <LoginForm />
        
        {/* Footer */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>© 2024 N24 Tabacaria System</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
