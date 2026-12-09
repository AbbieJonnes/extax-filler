const { calculatePAYE } = require('./taxCalculator');

const testCases = [
  { gross: 20000, expectedPaye: 0.00 },
  { gross: 30000, expectedPaye: 731.25 },
  { gross: 85000, expectedPaye: 15503.60 },
  { gross: 1000000, expectedPaye: 293496.35 }
];

console.log("--- Testing Tax Calculator ---");
testCases.forEach((test) => {
  const result = calculatePAYE(test.gross);
  const passed = result.paye === test.expectedPaye;
  
  console.log(`Gross: ${test.gross} | PAYE: ${result.paye} | Expected: ${test.expectedPaye} | ${passed ? '✅ PASS' : '❌ FAIL'}`);
  
  if (test.gross === 85000) {
    // Let's look at the full breakdown for the 85k case
    console.log("Full breakdown for 85,000:");
    console.log(result);
  }
});