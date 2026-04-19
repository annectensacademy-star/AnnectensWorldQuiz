import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Globe, MapPin, Coins, ArrowLeft, Maximize2, X } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader, DialogTrigger } from './ui/dialog';
import { Country } from '../types';

interface LearnViewProps {
  countries: Country[];
  onExit: () => void;
}

export default function LearnView({ countries, onExit }: LearnViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  const filteredCountries = useMemo(() => {
    return countries.filter(c => 
      c.name.common.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.capital?.[0]?.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.name.common.localeCompare(b.name.common));
  }, [countries, searchTerm]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="flex-1 flex flex-col min-h-0"
    >
      <div className="p-6 pb-2 space-y-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onExit} className="text-primary hover:bg-primary/5">
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <h2 className="text-2xl font-serif italic text-primary">Explore</h2>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search countries, capitals..." 
            className="pl-10 h-12 bg-card rounded-xl border-none shadow-sm focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredCountries.map((country) => (
          <div key={country.cca3}>
            <CountryCard 
              country={country} 
              onClick={() => setSelectedCountry(country)}
            />
          </div>
        ))}
        {filteredCountries.length === 0 && (
          <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
            <Globe className="w-12 h-12 mb-4 opacity-20" />
            <p>No countries found matching "{searchTerm}"</p>
          </div>
        )}
      </div>

      <Dialog open={!!selectedCountry} onOpenChange={(open) => !open && setSelectedCountry(null)}>
        <DialogContent className="max-w-md p-0 overflow-hidden rounded-[32px] border-none shadow-2xl">
          {selectedCountry && (
            <div className="flex flex-col">
              <div className="relative aspect-[16/10] p-4 bg-muted">
                <img 
                  src={selectedCountry.flags.png} 
                  alt={selectedCountry.name.common} 
                  className="w-full h-full object-contain rounded-xl shadow-lg border-2 border-white"
                  referrerPolicy="no-referrer"
                />
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-6 right-6 rounded-full bg-black/10 text-white hover:bg-black/30 backdrop-blur-sm"
                  onClick={() => setSelectedCountry(null)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="space-y-1">
                  <DialogTitle className="text-3xl font-serif italic text-primary">{selectedCountry.name.common}</DialogTitle>
                  <DialogDescription className="text-sm font-sans uppercase tracking-widest text-muted-foreground">
                    {selectedCountry.name.official}
                  </DialogDescription>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-background/50 p-4 rounded-2xl flex flex-col gap-1 border border-primary/5">
                    <div className="flex items-center gap-2 text-primary">
                      <MapPin className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Capital</span>
                    </div>
                    <span className="font-semibold text-base">{selectedCountry.capital?.[0] || 'N/A'}</span>
                  </div>

                  <div className="bg-background/50 p-4 rounded-2xl flex flex-col gap-1 border border-primary/5">
                    <div className="flex items-center gap-2 text-secondary">
                      <Coins className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Currency</span>
                    </div>
                    <span className="font-semibold text-base">
                      {(Object.values(selectedCountry.currencies || {})[0] as any)?.name || 'N/A'}
                    </span>
                  </div>
                </div>

                <div className="bg-muted p-5 rounded-[24px]">
                  <div className="flex items-center gap-2 text-primary/60 mb-3">
                    <Globe className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Country Profile</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-muted-foreground">Country Code</span>
                      <span className="font-mono bg-white px-2 py-0.5 rounded border text-xs font-bold text-primary">{selectedCountry.cca3}</span>
                    </div>
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-muted-foreground">Symbol</span>
                      <span className="font-semibold text-secondary">
                         {(Object.values(selectedCountry.currencies || {})[0] as any)?.symbol || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

function CountryCard({ country, onClick }: { country: Country, onClick: () => void }) {
  return (
    <Card 
      className="overflow-hidden p-0 border-0 shadow-sm hover:shadow-md active:scale-[0.98] transition-all cursor-pointer group bg-card rounded-2xl"
      onClick={onClick}
    >
      <div className="flex items-center h-20">
        <div className="h-full aspect-[4/3] bg-muted overflow-hidden flex items-center justify-center p-2">
          <img 
            src={country.flags.png} 
            alt={country.name.common} 
            className="w-full h-full object-cover rounded shadow-sm group-hover:scale-110 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex-1 px-4 min-w-0">
          <h4 className="font-bold truncate text-sm text-foreground">{country.name.common}</h4>
          <div className="flex items-center gap-1 text-muted-foreground text-[10px] h-4 uppercase tracking-wider">
            <span>{country.capital?.[0] || 'N/A'}</span>
            <span>•</span>
            <span>{(Object.values(country.currencies || {})[0] as any)?.name || 'N/A'}</span>
          </div>
        </div>
        <div className="pr-4">
          <Maximize2 className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
    </Card>
  );
}
