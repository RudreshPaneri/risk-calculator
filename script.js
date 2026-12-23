const inputs = [
  'capital',
  'riskPercent',
  'lotSize',
  'entryPrice',
  'stopLoss',
  'targetPrice'
];

const lotSizeInput = document.getElementById('lotSize');
const presetButtons = document.querySelectorAll('.preset-btn');

let activeStep = 65; // Defaults to NIFTY (65)

function formatINR(num) {
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

function calculate() {
  const capital = parseFloat(document.getElementById('capital').value) || 0;
  const riskPercent = parseFloat(document.getElementById('riskPercent').value) || 0;
  const lotSize = parseInt(lotSizeInput.value, 10) || 1;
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

function syncPresetHighlight() {
  const current = parseInt(lotSizeInput.value, 10) || 0;
  let matched = false;

  presetButtons.forEach((btn) => {
    const presetVal = parseInt(btn.dataset.lot, 10);
    // Keep the preset highlighted if the value is a valid multiple of its lot size
    if (!Number.isNaN(presetVal) && current > 0 && current % presetVal === 0 && btn.dataset.lot === String(activeStep)) {
      btn.classList.add('active');
      matched = true;
    } else if (!Number.isNaN(presetVal) && current === presetVal && !matched) {
      btn.classList.add('active');
      activeStep = presetVal;
      matched = true;
    } else {
      btn.classList.remove('active');
    }
  });

  if (!matched) {
    activeStep = 1;
    document.querySelector('[data-lot="custom"]').classList.add('active');
  }
}

presetButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    presetButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const val = btn.dataset.lot;
    if (val !== 'custom') {
      activeStep = parseInt(val, 10);
      lotSizeInput.value = activeStep;
      calculate();
    } else {
      activeStep = 1;
      lotSizeInput.focus();
      lotSizeInput.select();
    }
  });
});

document.getElementById('incLot').addEventListener('click', () => {
  const current = parseInt(lotSizeInput.value, 10) || 0;
  lotSizeInput.value = current + activeStep;
  calculate();
});

document.getElementById('decLot').addEventListener('click', () => {
  const current = parseInt(lotSizeInput.value, 10) || activeStep;
  if (current - activeStep >= activeStep) {
    lotSizeInput.value = current - activeStep;
  } else {
    lotSizeInput.value = activeStep;
  }
  calculate();
});

lotSizeInput.addEventListener('input', syncPresetHighlight);

inputs.forEach((id) => {
  document.getElementById(id).addEventListener('input', calculate);
});

calculate();