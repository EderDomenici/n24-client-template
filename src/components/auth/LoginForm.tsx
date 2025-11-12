import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Lock, Mail, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';

export const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true); // Marcado por padrão
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await login(email, password, rememberMe);
      toast.success('Login realizado com sucesso!');
      
      // Aguardar um pouco para o estado ser persistido
      setTimeout(() => {
        navigate('/admin');
      }, 100);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Erro ao fazer login';
      
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ECONNABORTED') {
        toast.error('O servidor demorou para responder. Tente novamente mais tarde.');
      } else if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } };
        toast.error(axiosError.response?.data?.message || errorMessage);
      } else {
        toast.error(errorMessage);
      }
    }
  };

  return (
    <Card className="w-full max-w-md bg-card/80 backdrop-blur-xl border shadow-2xl shadow-primary/10">
      <CardHeader className="space-y-3 text-center pb-6">
        <CardTitle className="text-3xl font-bold text-foreground">
          Acessar Painel
        </CardTitle>
        <CardDescription className="text-muted-foreground text-base">
          Entre com suas credenciais para gerenciar sua tabacaria
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="email" className="text-foreground font-medium">
              E-mail
            </Label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-11 h-12 bg-background border-border focus:border-primary focus:ring-primary/20 transition-all"
                required
              />
            </div>
          </div>
          
          <div className="space-y-3">
            <Label htmlFor="password" className="text-foreground font-medium">
              Senha
            </Label>
            <div className="relative group">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-11 pr-12 h-12 bg-background border-border focus:border-primary focus:ring-primary/20 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 text-primary bg-background border-border rounded focus:ring-primary focus:ring-2 cursor-pointer"
            />
            <Label htmlFor="rememberMe" className="text-sm text-muted-foreground cursor-pointer select-none">
              Manter conectado
            </Label>
          </div>
          
          <Button
            type="submit"
            className="w-full h-12 bg-gradient-primary hover:opacity-90 text-white font-semibold text-base shadow-lg shadow-primary/25 transition-all duration-200"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                Entrando...
              </>
            ) : (
              <>
                Entrar no Painel
                <ArrowRight className="h-5 w-5 ml-2" />
              </>
            )}
          </Button>
        </form>
        
        {/* TODO: REMOVER EM PRODUÇÃO - Demo Credentials */}
        {process.env.NODE_ENV === 'development' && (
          <div className="pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground text-center mb-2">
              Credenciais de demonstração:
            </p>
            <div className="bg-muted/50 rounded-lg p-3 text-xs space-y-1">
              <p><span className="font-medium">Email:</span> admin@admin.com</p>
              <p><span className="font-medium">Senha:</span> Admin@1234</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
