import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Store, 
  ShoppingCart, 
  BarChart3, 
  Smartphone, 
  Zap, 
  Shield,
  ArrowRight,
  CheckCircle2,
  Package,
  MessageCircle,
  TrendingUp,
  Github
} from 'lucide-react';

const Landing = () => {
  const features = [
    {
      icon: Store,
      title: 'Catálogo Digital',
      description: 'Mostre seus produtos de forma elegante e profissional'
    },
    {
      icon: MessageCircle,
      title: 'Pedidos via WhatsApp',
      description: 'Cliente finaliza direto no WhatsApp com um clique'
    },
    {
      icon: BarChart3,
      title: 'Dashboard Completo',
      description: 'Gerencie pedidos, estoque e vendas em tempo real'
    },
    {
      icon: Smartphone,
      title: 'PWA Mobile',
      description: 'Funciona como app no celular, mesmo offline'
    },
    {
      icon: Zap,
      title: 'Notificações Push',
      description: 'Receba alertas de novos pedidos instantaneamente'
    },
    {
      icon: Shield,
      title: 'Seguro e Confiável',
      description: 'Seus dados protegidos com autenticação segura'
    }
  ];

  const steps = [
    {
      number: '1',
      title: 'Cadastre seus produtos',
      description: 'Adicione fotos, preços e descrições no painel admin'
    },
    {
      number: '2',
      title: 'Compartilhe o catálogo',
      description: 'Envie o link para seus clientes via WhatsApp ou redes sociais'
    },
    {
      number: '3',
      title: 'Receba pedidos',
      description: 'Clientes escolhem produtos e finalizam direto no WhatsApp'
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Store className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              N24
            </span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Recursos
            </a>
            <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Como Funciona
            </a>
            <Link to="/storefront">
              <Button variant="outline" size="sm">
                Ver Demo
              </Button>
            </Link>
            <Link to="/admin/login">
              <Button size="sm" className="bg-gradient-primary hover:opacity-90">
                Área Admin
              </Button>
            </Link>
          </nav>

          {/* Mobile Menu */}
          <div className="md:hidden flex gap-2">
            <Link to="/storefront">
              <Button variant="outline" size="sm">Demo</Button>
            </Link>
            <Link to="/admin/login">
              <Button size="sm" className="bg-gradient-primary hover:opacity-90">
                Admin
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-6">
              <Store className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Case de Sucesso • N24 Tabacaria</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Sistema completo para
              <span className="block bg-gradient-primary bg-clip-text text-transparent py-3">
                gestão de tabacaria
              </span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Solução desenvolvida para modernizar as vendas da N24 Tabacaria.
              Catálogo digital integrado com WhatsApp e painel administrativo completo.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/storefront">
                <Button size="lg" className="bg-gradient-primary hover:opacity-90 h-12 px-8">
                  Ver Demo do Catálogo
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/admin/login">
                <Button size="lg" variant="outline" className="h-12 px-8">
                  Painel Administrativo
                </Button>
              </Link>
            </div>

            {/* Tech Stack */}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'PWA'].map((tech) => (
                <span key={tech} className="px-3 py-1 bg-muted rounded-full text-xs font-medium">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Screenshot/Preview */}
          <div className="relative mt-12">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-green-500/20 blur-3xl" />
            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Storefront Preview */}
              <Card className="overflow-hidden border-2 hover:border-primary/50 transition-colors group">
                <CardContent className="p-0">
                  <div className="bg-gradient-to-br from-orange-500/10 to-green-500/10 p-6 border-b">
                    <div className="flex items-center gap-2 mb-2">
                      <ShoppingCart className="h-5 w-5 text-primary" />
                      <span className="font-semibold">Catálogo Digital</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Interface para clientes</p>
                  </div>
                  <div className="aspect-video bg-gradient-to-br from-slate-900 to-slate-800 p-6 flex flex-col justify-between relative overflow-hidden">
                    {/* Browser Chrome */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                      </div>
                      <div className="flex-1 bg-slate-700/50 rounded px-3 py-1 text-xs text-slate-400">
                        n24.com/storefront
                      </div>
                    </div>

                    {/* Mock Product Grid */}
                    <div className="flex-1 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        {[1, 2].map((i) => (
                          <div key={i} className="bg-slate-800/80 backdrop-blur-sm rounded-lg p-2 border border-slate-700/50">
                            <div className="aspect-square bg-gradient-to-br from-orange-500/20 to-green-500/20 rounded mb-2 flex items-center justify-center">
                              <Package className="h-6 w-6 text-slate-400" />
                            </div>
                            <div className="h-2 bg-slate-700/50 rounded w-3/4 mb-1" />
                            <div className="h-2 bg-slate-700/30 rounded w-1/2" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mock Cart Button */}
                    <div className="mt-3 bg-gradient-to-r from-orange-500 to-green-500 rounded-lg p-2 flex items-center justify-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-white" />
                      <span className="text-xs font-medium text-white">Carrinho (2)</span>
                    </div>

                    {/* Overlay Link */}
                    <Link to="/storefront" className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/60 transition-colors group">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" className="bg-white text-black hover:bg-white/90">
                          Ver Demo ao Vivo →
                        </Button>
                      </div>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Admin Preview */}
              <Card className="overflow-hidden border-2 hover:border-primary/50 transition-colors group">
                <CardContent className="p-0">
                  <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-6 border-b">
                    <div className="flex items-center gap-2 mb-2">
                      <BarChart3 className="h-5 w-5 text-blue-500" />
                      <span className="font-semibold">Dashboard Admin</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Painel de gestão</p>
                  </div>
                  <div className="aspect-video bg-gradient-to-br from-slate-900 to-slate-800 p-6 flex flex-col justify-between relative overflow-hidden">
                    {/* Browser Chrome */}
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                      </div>
                      <div className="flex-1 bg-slate-700/50 rounded px-3 py-1 text-xs text-slate-400">
                        n24.com/admin
                      </div>
                    </div>

                    {/* Mock Stats Cards */}
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      {[
                        { icon: TrendingUp, color: 'from-green-500/20 to-emerald-500/20', border: 'border-green-500/30' },
                        { icon: Package, color: 'from-blue-500/20 to-cyan-500/20', border: 'border-blue-500/30' },
                        { icon: ShoppingCart, color: 'from-orange-500/20 to-red-500/20', border: 'border-orange-500/30' }
                      ].map((stat, i) => (
                        <div key={i} className={`bg-gradient-to-br ${stat.color} backdrop-blur-sm rounded-lg p-2 border ${stat.border}`}>
                          <stat.icon className="h-4 w-4 text-slate-300 mb-1" />
                          <div className="h-2 bg-slate-700/50 rounded w-2/3 mb-1" />
                          <div className="h-3 bg-slate-600/50 rounded w-full" />
                        </div>
                      ))}
                    </div>

                    {/* Mock Chart */}
                    <div className="flex-1 bg-slate-800/50 backdrop-blur-sm rounded-lg p-3 border border-slate-700/50">
                      <div className="flex items-end justify-between gap-1 h-full">
                        {[40, 65, 45, 80, 55, 90, 70].map((height, i) => (
                          <div 
                            key={i} 
                            className="flex-1 bg-gradient-to-t from-orange-500/50 to-green-500/50 rounded-t transition-all"
                            style={{ height: `${height}%` }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Overlay Link */}
                    <Link to="/admin/login" className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/60 transition-colors group">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" className="bg-white text-black hover:bg-white/90">
                          Ver Painel Admin →
                        </Button>
                      </div>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Funcionalidades Implementadas
            </h2>
            <p className="text-muted-foreground text-lg">
              Recursos desenvolvidos neste projeto
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="border-2 hover:border-primary/50 transition-colors">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Arquitetura do Sistema
            </h2>
            <p className="text-muted-foreground text-lg">
              Fluxo de funcionamento da aplicação
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                number: '1',
                title: 'Frontend (React)',
                description: 'Interface responsiva com TypeScript, Tailwind CSS e componentes reutilizáveis'
              },
              {
                number: '2',
                title: 'Backend (Node.js)',
                description: 'API RESTful com autenticação, validação e controle de estoque'
              },
              {
                number: '3',
                title: 'Banco de Dados',
                description: 'PostgreSQL com Prisma ORM para gerenciamento de dados'
              }
            ].map((step, index) => (
              <div key={index} className="relative">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mb-4 text-white text-2xl font-bold">
                    {step.number}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
                
                {index < 2 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary to-transparent" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Tecnologias Utilizadas
              </h2>
              <div className="space-y-4">
                {[
                  'React 18 + TypeScript',
                  'Tailwind CSS + Shadcn/ui',
                  'React Query + Zustand',
                  'Node.js + Express',
                  'PostgreSQL + Prisma ORM',
                  'PWA + Service Workers'
                ].map((benefit, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-muted-foreground">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>

            <Card className="border-2">
              <CardContent className="p-8">
                <h3 className="font-semibold mb-6">Principais Features</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="h-5 w-5 text-green-500" />
                    </div>
                    <div>
                      <div className="font-medium mb-1">CRUD Completo</div>
                      <div className="text-sm text-muted-foreground">Produtos, pedidos, usuários e categorias</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <ShoppingCart className="h-5 w-5 text-blue-500" />
                    </div>
                    <div>
                      <div className="font-medium mb-1">Gestão de Estoque</div>
                      <div className="text-sm text-muted-foreground">Controle de entrada/saída e alertas</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="h-5 w-5 text-orange-500" />
                    </div>
                    <div>
                      <div className="font-medium mb-1">Dashboard Analytics</div>
                      <div className="text-sm text-muted-foreground">Gráficos e métricas em tempo real</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <Card className="border-2 bg-gradient-to-br from-orange-500/10 to-green-500/10">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Explore o Projeto
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Teste todas as funcionalidades do sistema
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/storefront">
                  <Button size="lg" className="bg-gradient-primary hover:opacity-90 h-12 px-8">
                    Demo do Catálogo
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/admin/login">
                  <Button size="lg" variant="outline" className="h-12 px-8">
                    Painel Admin
                  </Button>
                </Link>
              </div>
              <p className="text-xs text-muted-foreground mt-6">
                Credenciais de teste disponíveis na tela de login
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/30">
        <div className="container mx-auto max-w-6xl px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
            {/* Sobre o Projeto */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <Store className="h-6 w-6 text-white" />
                </div>
                <span className="text-2xl font-bold">N24</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Sistema completo desenvolvido para modernizar as operações da N24 Tabacaria.
                Solução full-stack com catálogo digital, integração WhatsApp e painel administrativo.
              </p>
              <div className="flex flex-wrap gap-2">
                {['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'PWA'].map((tech) => (
                  <span key={tech} className="px-2 py-1 bg-background rounded text-xs font-medium">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="md:col-span-3">
              <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">Navegação</h3>
              <div className="space-y-3">
                <Link to="/storefront" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                  → Catálogo Demo
                </Link>
                <Link to="/admin/login" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                  → Painel Admin
                </Link>
                <a href="#features" className="block text-sm text-muted-foreground hover:text-primary transition-colors">
                  → Funcionalidades
                </a>
              </div>
            </div>

            {/* Desenvolvedor */}
            <div className="md:col-span-4">
              <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider">Desenvolvedor</h3>
              <div className="space-y-3">
                <div>
                  <p className="font-medium mb-1">Eder Domenici</p>
                  <p className="text-xs text-muted-foreground">Full-Stack Developer</p>
                </div>
                <a 
                  href="https://github.com/EderDomenici" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                >
                  <svg className="h-5 w-5 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                  </svg>
                  <span>github.com/EderDomenici</span>
                </a>
              </div>
            </div>
          </div>

          {/* Copyright Bar */}
          <div className="border-t pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
              <p>
                © {new Date().getFullYear()} AurosCode • Todos os direitos reservados
              </p>
              <p className="text-xs">
                Desenvolvido por Eder Domenici para N24 Tabacaria
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
