import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Palette, Sun, Moon } from 'lucide-react';

export function ThemeShowcase() {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-primary" />
          Sistema de Temas N24
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-primary" />
              <span className="font-medium">Tema Claro</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Elegante e sofisticado com tons creme e dourados
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-primary" />
              <span className="font-medium">Tema Escuro</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Noturno e premium com profundidade visual
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/30">
            Laranja N24
          </Badge>
          <Badge variant="secondary" className="bg-secondary/20 text-secondary border-secondary/30">
            Verde Tabacaria
          </Badge>
          <Badge variant="secondary" className="bg-tobacco-gold/20 text-tobacco-gold border-tobacco-gold/30">
            Dourado Premium
          </Badge>
        </div>

        <div className="flex gap-2">
          <Button size="sm" className="bg-gradient-primary">
            Gradiente Primário
          </Button>
          <Button size="sm" variant="outline" className="border-secondary text-secondary hover:bg-secondary/10">
            Secundário
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}