const inputs = [
  'capital',
  'riskPercent',
  'lotSize',
  'entryPrice',
  'stopLoss',
  'targetPrice'
];

function formatINR(num) {
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

function calculate() {
  const capital = parseFloat(document.getElementById('capital').value) || 0;
  const riskPercent = parseFloat(document.getElementById('riskPercent').value) || 0;
  const lotSize = parseInt(document.getElementById('lotSize').value, 10) || 1;
  const entryPrice = parseFloat(document.getElementById('entryPrice').value) || 0;
  const stopLoss = parseFloat(document.getElementById('stopLoss').value) || 0;
  const targetPrice = parseFloat(document.getElementById('targetPrice').value) || 0;

  const warningBox = document.getElementById('warningBox');
  warningBox.classList.add('hidden');
  warningBox.textContent = '';

  const maxRiskAmount = capital * (riskPercent / 100);
  const riskPerUnit = Math.abs(entryPrice - stopLoss);

  document.getElementById('maxRiskAmount').textContent = formatINR(maxRiskAmount);
  document.getElementById('riskPerUnit').textContent = '₹' + riskPerUnit.toFixed(2);

  if (riskPerUnit === 0 || lotSize <= 0 || entryPrice <= 0) {
    warningBox.textContent = 'Enter a valid Entry Price, Stop-Loss (different from Entry), and Lot Size.';
    warningBox.classList.remove('hidden');
    return;
  }

  const riskPerLot = riskPerUnit * lotSize;
  const maxLots = Math.floor(maxRiskAmount / riskPerLot);
  const totalQty = maxLots * lotSize;
  const actualRisk = maxLots * riskPerLot;
  const capitalRequired = totalQty * entryPrice;

  document.getElementById('recommendedLots').textContent = maxLots;
  document.getElementById('totalQty').textContent = `${totalQty.toLocaleString('en-IN')} units total`;
  document.getElementById('actualRisk').textContent = formatINR(actualRisk);
  document.getElementById('capitalRequired').textContent = formatINR(capitalRequired);

  if (maxLots === 0) {
    warningBox.textContent = `1 lot risks ${formatINR(riskPerLot)}, which exceeds your max allowed risk of ${formatINR(maxRiskAmount)}.`;
    warningBox.classList.remove('hidden');
  } else if (capitalRequired > capital) {
    warningBox.textContent = `Note: Option/trade value (${formatINR(capitalRequired)}) exceeds your entered capital.`;
    warningBox.classList.remove('hidden');
  }

  if (targetPrice > 0) {
    const rewardPerUnit = Math.abs(targetPrice - entryPrice);
    const potentialProfit = rewardPerUnit * totalQty;
    const ratio = (rewardPerUnit / riskPerUnit).toFixed(2);
    document.getElementById('potentialProfit').textContent = formatINR(potentialProfit);
    document.getElementById('riskReward').textContent = `1 : ${ratio}`;
  } else {
    document.getElementById('potentialProfit').textContent = '₹0';
    document.getElementById('riskReward').textContent = '-';
  }
}

inputs.forEach((id) => {
  document.getElementById(id).addEventListener('input', calculate);
});

calculate();