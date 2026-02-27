
import React from 'react';
import { Helmet } from 'react-helmet';
import { Glasses, Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const Catalogo = () => {
  const { toast } = useToast();

  const products = [
    { id: 1, name: 'Armazón Ray-Ban RX5154', category: 'Armazones', price: '$2,400', stock: 12 },
    { id: 2, name: 'Lente Monofocal Antirreflejante', category: 'Micas', price: '$800', stock: 'Ilimitado' },
    { id: 3, name: 'Armazón Vogue VO5206', category: 'Armazones', price: '$1,950', stock: 5 },
    { id: 4, name: 'Lente Progresivo Digital', category: 'Micas', price: '$3,200', stock: 'Ilimitado' },
    { id: 5, name: 'Solución Limpiadora 60ml', category: 'Accesorios', price: '$120', stock: 45 },
    { id: 6, name: 'Estuche Rígido Premium', category: 'Accesorios', price: '$250', stock: 20 },
  ];

  const handleAction = () => {
    toast({
      title: "🚧 Funcionalidad en desarrollo",
      description: "Esta acción estará disponible en la próxima actualización."
    });
  };

  return (
    <>
      <Helmet>
        <title>Catálogo - OPTARIA</title>
      </Helmet>

      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Catálogo de Productos</h1>
            <p className="text-muted-foreground mt-1">Gestione su inventario de armazones, micas y accesorios.</p>
          </div>
          <Button onClick={handleAction} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Producto
          </Button>
        </div>

        <div className="flex gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar en el catálogo..."
              className="pl-10 bg-card border-border/50 h-11 rounded-lg text-foreground shadow-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-card rounded-xl p-6 shadow-sm border border-border/50 hover:shadow-md transition-shadow group flex flex-col h-full">
              <div className="w-12 h-12 rounded-lg bg-muted/30 flex items-center justify-center mb-4 text-secondary group-hover:text-primary transition-colors">
                <Glasses className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">{product.category}</span>
                <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2">{product.name}</h3>
              </div>
              <div className="pt-4 mt-4 border-t border-border/50 flex items-center justify-between">
                <span className="text-xl font-bold text-foreground">{product.price}</span>
                <span className="text-sm text-muted-foreground">Stock: {product.stock}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default Catalogo;
