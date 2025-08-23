'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating fun facts based on user-selected categories.
 *
 * It includes:
 * - `generateFunFact`: An asynchronous function that takes a category as input and returns a fun fact.
 * - `GenerateFunFactInput`: The input type for the `generateFunFact` function, which is a category.
 * - `GenerateFunFactOutput`: The output type for the `generateFunFact` function, which is the fun fact.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFunFactInputSchema = z.object({
  category: z
    .string()
    .describe('The category for the fun fact (Tech, Science, College Fun).'),
});

export type GenerateFunFactInput = z.infer<typeof GenerateFunFactInputSchema>;

const GenerateFunFactOutputSchema = z.object({
  funFact: z.string().describe('A fun fact related to the selected category.'),
});

export type GenerateFunFactOutput = z.infer<typeof GenerateFunFactOutputSchema>;

export async function generateFunFact(input: GenerateFunFactInput): Promise<GenerateFunFactOutput> {
  return generateFunFactFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFunFactPrompt',
  input: {schema: GenerateFunFactInputSchema},
  output: {schema: GenerateFunFactOutputSchema},
  prompt: `You are a fun fact generator. Generate a random fun fact about the following category: {{{category}}}.`,
});

const generateFunFactFlow = ai.defineFlow(
  {
    name: 'generateFunFactFlow',
    inputSchema: GenerateFunFactInputSchema,
    outputSchema: GenerateFunFactOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
