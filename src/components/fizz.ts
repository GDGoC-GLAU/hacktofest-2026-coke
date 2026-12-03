export interface FizzDetail {
  x: number
  y: number
  power: number
}

/** Fire a fizz burst that the background bubbles pick up. */
export const fizz = (detail: FizzDetail) => window.dispatchEvent(new CustomEvent<FizzDetail>('fizz', { detail }))
