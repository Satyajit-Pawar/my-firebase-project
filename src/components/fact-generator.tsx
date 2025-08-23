"use client";

import { useState, useEffect, type FC } from 'react';
import { generateFunFact } from '@/ai/flows/generate-fun-fact';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Cpu, FlaskConical, GraduationCap, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const categories = [
  { name: 'Tech', icon: Cpu },
  { name: 'Science', icon: FlaskConical },
  { name: 'College Fun', icon: GraduationCap },
];

const FactGenerator: FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [funFact, setFunFact] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: error,
      });
    }
  }, [error, toast]);

  const handleGenerateFact = async () => {
    if (!selectedCategory) return;

    setIsLoading(true);
    setError(null);
    setFunFact(''); // Clear previous fact

    try {
      const result = await generateFunFact({ category: selectedCategory });
      setFunFact(result.funFact);
    } catch (e) {
      setError('Failed to generate a fun fact. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-2xl text-center">
        <h1 className="font-headline text-5xl font-extrabold tracking-tight text-primary sm:text-6xl md:text-7xl">
          Factify
        </h1>
        <p className="mt-3 max-w-md mx-auto text-lg text-muted-foreground sm:text-xl md:mt-5">
          Select a category, and let AI surprise you with a fun fact!
        </p>

        <div className="mt-8">
          <h2 className="text-xl font-semibold text-primary/80">1. Choose a Category</h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {categories.map((category) => (
              <Button
                key={category.name}
                variant={selectedCategory === category.name ? 'default' : 'outline'}
                size="lg"
                className="h-16 text-lg transition-all duration-300 ease-in-out transform hover:scale-105"
                onClick={() => setSelectedCategory(category.name)}
              >
                <category.icon className="mr-3 h-6 w-6" />
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-8">
            <h2 className="text-xl font-semibold text-primary/80">2. Generate Fact</h2>
          <Button
            size="lg"
            className="mt-4 w-full sm:w-auto px-12 py-7 text-xl font-bold transition-all duration-300 ease-in-out transform hover:scale-105"
            onClick={handleGenerateFact}
            disabled={!selectedCategory || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Fact'
            )}
          </Button>
        </div>

        <div className="mt-8 min-h-[12rem] w-full">
          { (funFact || isLoading) &&
            <Card key={funFact} className="w-full text-left shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
                <CardHeader>
                <CardTitle className="text-2xl font-bold text-primary">Your Fun Fact</CardTitle>
                </CardHeader>
                <CardContent className="min-h-[6rem]">
                {isLoading ? (
                    <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[80%]" />
                    <Skeleton className="h-4 w-[90%]" />
                    </div>
                ) : (
                    <p className="text-lg text-foreground">{funFact}</p>
                )}
                </CardContent>
            </Card>
          }
        </div>
      </div>
    </main>
  );
};

export default FactGenerator;
