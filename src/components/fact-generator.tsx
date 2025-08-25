"use client";

import { useState, useEffect, type FC, useRef } from 'react';
import Image from 'next/image';
import { generateFunFact } from '@/ai/flows/generate-fun-fact';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Cpu, FlaskConical, GraduationCap, Loader2, Landmark, Film, Leaf, Shuffle, Volume2, Waves } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const categories = [
  { name: 'Tech', icon: Cpu },
  { name: 'Science', icon: FlaskConical },
  { name: 'History of India', icon: Landmark },
  { name: 'Movies', icon: Film },
  { name: 'Nature', icon: Leaf },
  { name: 'College Fun', icon: GraduationCap },
];

const FactGenerator: FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [funFact, setFunFact] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const [isGeneratingAudio, setIsGeneratingAudio] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: error,
      });
    }
  }, [error, toast]);
  
  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;
  
    const onPlaying = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);
  
    audioElement.addEventListener('playing', onPlaying);
    audioElement.addEventListener('pause', onPause);
    audioElement.addEventListener('ended', onEnded);
  
    return () => {
      audioElement.removeEventListener('playing', onPlaying);
      audioElement.removeEventListener('pause', onPause);
      audioElement.removeEventListener('ended', onEnded);
    };
  }, [audioUrl]);

  const handleGenerateFact = async (category?: string) => {
    const categoryToUse = category || selectedCategory;
    if (!categoryToUse) return;

    setIsLoading(true);
    setError(null);
    setFunFact('');
    setImageUrl('');
    setAudioUrl('');
    setIsPlaying(false);

    try {
      const result = await generateFunFact({ category: categoryToUse });
      setFunFact(result.funFact);
      setImageUrl(result.imageUrl);
    } catch (e) {
      setError('Failed to generate a fun fact. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSurpriseMe = () => {
    const randomCategory = categories[Math.floor(Math.random() * categories.length)].name;
    setSelectedCategory(randomCategory);
    handleGenerateFact(randomCategory);
  };

  const handleTextToSpeech = async () => {
    if (!funFact || isGeneratingAudio) return;

    setIsGeneratingAudio(true);
    setError(null);

    try {
      if (audioUrl) {
        audioRef.current?.play();
      } else {
        const result = await textToSpeech(funFact);
        setAudioUrl(result.audioDataUri);
      }
    } catch (e) {
      setError('Failed to generate audio. Please try again.');
      console.error(e);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  useEffect(() => {
    if (audioUrl && audioRef.current) {
        audioRef.current.play();
    }
  }, [audioUrl]);


  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-3xl text-center">
        <h1 className="font-headline text-5xl font-extrabold tracking-tight text-primary sm:text-6xl md:text-7xl">
          Factify
        </h1>
        <p className="mt-3 max-w-md mx-auto text-lg text-muted-foreground sm:text-xl md:mt-5">
          Select a category, and let AI surprise you with a fun fact!
        </p>

        <div className="mt-8">
          <h2 className="text-xl font-semibold text-primary/80">1. Choose a Category</h2>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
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
            <div className="mt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
              <Button
                size="lg"
                className="w-full sm:w-auto px-12 py-7 text-xl font-bold transition-all duration-300 ease-in-out transform hover:scale-105"
                onClick={() => handleGenerateFact()}
                disabled={!selectedCategory || isLoading}
              >
                {isLoading && !funFact ? (
                  <>
                    <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate Fact'
                )}
              </Button>
               <Button
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto px-12 py-7 text-xl font-bold transition-all duration-300 ease-in-out transform hover:scale-105"
                onClick={handleSurpriseMe}
                disabled={isLoading}
              >
                {isLoading && !funFact ? (
                  <>
                    <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Shuffle className="mr-3 h-6 w-6" />
                    Surprise Me!
                  </>
                )}
              </Button>
            </div>
        </div>

        <div className="mt-8 min-h-[12rem] w-full">
          { (funFact || isLoading) &&
            <Card key={funFact} className="w-full text-left shadow-lg overflow-hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
                <CardContent className="p-0">
                  <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-2xl font-bold text-primary">Your Fun Fact</h3>
                        {funFact && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleTextToSpeech}
                            disabled={isGeneratingAudio}
                            className="text-primary hover:bg-primary/10"
                          >
                            {isGeneratingAudio ? (
                                <Loader2 className="h-6 w-6 animate-spin" />
                            ) : isPlaying ? (
                                <Waves className="h-6 w-6 text-accent" />
                            ) : (
                                <Volume2 className="h-6 w-6" />
                            )}
                          </Button>
                        )}
                      </div>
                      {isLoading && !funFact ? (
                          <div className="space-y-2">
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-[80%]" />
                          <Skeleton className="h-4 w-[90%]" />
                          </div>
                      ) : (
                          <p className="text-lg text-foreground">{funFact}</p>
                      )}
                    </div>
                    <div className="relative min-h-[200px] bg-muted">
                      {isLoading && !imageUrl ? (
                        <div className="w-full h-full flex items-center justify-center">
                           <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      ) : imageUrl && (
                         <Image src={imageUrl} alt="Generated image for fun fact" layout="fill" objectFit="cover" />
                      )}
                    </div>
                  </div>
                </CardContent>
            </Card>
          }
        </div>
      </div>
      {audioUrl && <audio ref={audioRef} src={audioUrl} />}
    </main>
  );
};

export default FactGenerator;
