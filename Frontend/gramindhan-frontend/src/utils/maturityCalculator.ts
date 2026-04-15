export const calculateMaturity = (
  principal: number,
  ratePercent: number,
  tenorMonths: number,
  isSeniorCitizen: boolean
): {
  maturityAmount: number;
  interestEarned: number;
  seniorBonus: number;
  riceBags: number;
} => {
  const effectiveRate = isSeniorCitizen ? ratePercent + 0.5 : ratePercent;
  
  // Simple compound interest logic for hackathon approximation
  // A = P(1 + r/n)^(nt). Assuming quarterly compounding (n=4)
  const rateDecimal = effectiveRate / 100;
  const t = tenorMonths / 12;
  const n = 4;
  
  const A = principal * Math.pow(1 + rateDecimal / n, n * t);
  const maturityAmount = Math.round(A);
  const interestEarned = maturityAmount - principal;

  // Senior bonus calculation
  let seniorBonus = 0;
  if (isSeniorCitizen) {
    const ASenior = principal * Math.pow(1 + ratePercent / 100 / n, n * t);
    seniorBonus = maturityAmount - Math.round(ASenior);
  }

  // Assuming 1 bag of rice (50kg) costs ₹1800
  const riceBags = Math.floor(interestEarned / 1800);

  return {
    maturityAmount,
    interestEarned,
    seniorBonus,
    riceBags
  };
};
