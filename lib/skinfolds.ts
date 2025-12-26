import { SkinfoldMeasurements } from '@/types/index';

/**
 * Calcula a densidade corporal usando o protocolo Jackson & Pollock (1978) - 7 dobras
 * Para HOMENS
 */
export function calculateBodyDensityJP7Men(
  age: number,
  skinfolds: SkinfoldMeasurements
): { bodyDensity: number; sumOf7: number; bodyFat: number } {
  const { triceps = 0, subscapular = 0, midaxillary = 0, suprailiac = 0, abdominal = 0, thigh = 0, chest = 0 } = skinfolds;
  
  const sumOf7 = triceps + subscapular + midaxillary + suprailiac + abdominal + thigh + chest;
  
  // Fórmula Jackson & Pollock (1978) - Homens
  const bodyDensity = 1.112 - (0.00043499 * sumOf7) + (0.00000055 * sumOf7 * sumOf7) - (0.00028826 * age);
  
  // Conversão para % de gordura usando fórmula de Siri (1961)
  const bodyFat = ((4.95 / bodyDensity) - 4.5) * 100;
  
  return { bodyDensity, sumOf7, bodyFat };
}

/**
 * Calcula a densidade corporal usando o protocolo Jackson & Pollock (1978) - 7 dobras
 * Para MULHERES
 */
export function calculateBodyDensityJP7Women(
  age: number,
  skinfolds: SkinfoldMeasurements
): { bodyDensity: number; sumOf7: number; bodyFat: number } {
  const { triceps = 0, subscapular = 0, midaxillary = 0, suprailiac = 0, abdominal = 0, thigh = 0, chest = 0 } = skinfolds;
  
  const sumOf7 = triceps + subscapular + midaxillary + suprailiac + abdominal + thigh + chest;
  
  // Fórmula Jackson & Pollock (1980) - Mulheres
  const bodyDensity = 1.097 - (0.00046971 * sumOf7) + (0.00000056 * sumOf7 * sumOf7) - (0.00012828 * age);
  
  // Conversão para % de gordura usando fórmula de Siri (1961)
  const bodyFat = ((4.95 / bodyDensity) - 4.5) * 100;
  
  return { bodyDensity, sumOf7, bodyFat };
}

/**
 * Calcula a densidade corporal usando o protocolo Jackson & Pollock (1980) - 3 dobras
 * Para HOMENS (Peitoral, Abdominal, Coxa)
 */
export function calculateBodyDensityJP3Men(
  age: number,
  skinfolds: SkinfoldMeasurements
): { bodyDensity: number; sumOf3: number; bodyFat: number } {
  const { chest = 0, abdominal = 0, thigh = 0 } = skinfolds;
  
  const sumOf3 = chest + abdominal + thigh;
  
  // Fórmula Jackson & Pollock (1980) - Homens 3 dobras
  const bodyDensity = 1.10938 - (0.0008267 * sumOf3) + (0.0000016 * sumOf3 * sumOf3) - (0.0002574 * age);
  
  const bodyFat = ((4.95 / bodyDensity) - 4.5) * 100;
  
  return { bodyDensity, sumOf3, bodyFat };
}

/**
 * Calcula a densidade corporal usando o protocolo Jackson & Pollock (1980) - 3 dobras
 * Para MULHERES (Tríceps, Supra-ilíaca, Coxa)
 */
export function calculateBodyDensityJP3Women(
  age: number,
  skinfolds: SkinfoldMeasurements
): { bodyDensity: number; sumOf3: number; bodyFat: number } {
  const { triceps = 0, suprailiac = 0, thigh = 0 } = skinfolds;
  
  const sumOf3 = triceps + suprailiac + thigh;
  
  // Fórmula Jackson & Pollock (1980) - Mulheres 3 dobras
  const bodyDensity = 1.0994921 - (0.0009929 * sumOf3) + (0.0000023 * sumOf3 * sumOf3) - (0.0001392 * age);
  
  const bodyFat = ((4.95 / bodyDensity) - 4.5) * 100;
  
  return { bodyDensity, sumOf3, bodyFat };
}

/**
 * Classificação do percentual de gordura corporal
 */
export function classifyBodyFat(bodyFat: number, gender: 'male' | 'female', age: number): string {
  if (gender === 'male') {
    if (age < 30) {
      if (bodyFat < 8) return 'Essencial';
      if (bodyFat < 14) return 'Atleta';
      if (bodyFat < 18) return 'Fitness';
      if (bodyFat < 25) return 'Aceitável';
      return 'Obesidade';
    } else if (age < 50) {
      if (bodyFat < 11) return 'Essencial';
      if (bodyFat < 17) return 'Atleta';
      if (bodyFat < 21) return 'Fitness';
      if (bodyFat < 28) return 'Aceitável';
      return 'Obesidade';
    } else {
      if (bodyFat < 13) return 'Essencial';
      if (bodyFat < 19) return 'Atleta';
      if (bodyFat < 23) return 'Fitness';
      if (bodyFat < 30) return 'Aceitável';
      return 'Obesidade';
    }
  } else {
    if (age < 30) {
      if (bodyFat < 14) return 'Essencial';
      if (bodyFat < 20) return 'Atleta';
      if (bodyFat < 24) return 'Fitness';
      if (bodyFat < 32) return 'Aceitável';
      return 'Obesidade';
    } else if (age < 50) {
      if (bodyFat < 15) return 'Essencial';
      if (bodyFat < 23) return 'Atleta';
      if (bodyFat < 27) return 'Fitness';
      if (bodyFat < 35) return 'Aceitável';
      return 'Obesidade';
    } else {
      if (bodyFat < 16) return 'Essencial';
      if (bodyFat < 24) return 'Atleta';
      if (bodyFat < 30) return 'Fitness';
      if (bodyFat < 38) return 'Aceitável';
      return 'Obesidade';
    }
  }
}

/**
 * Calcula massa magra e massa gorda em kg
 */
export function calculateBodyComposition(weight: number, bodyFatPercentage: number) {
  const fatMass = (weight * bodyFatPercentage) / 100;
  const leanMass = weight - fatMass;
  
  return {
    fatMass: Math.round(fatMass * 10) / 10,
    leanMass: Math.round(leanMass * 10) / 10,
    muscleMassPercentage: Math.round((leanMass / weight) * 1000) / 10
  };
}
