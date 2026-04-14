// Simulated payment — no real provider (Stripe, etc.).
// Always returns a successful result after a small artificial delay.
async function processPayment({ amount }) {
  if (amount <= 0) {
    return { success: false, status: 'failed', reference: null }
  }
  return {
    success: true,
    status: 'paid',
    method: 'simulated',
    reference: `SIM-${Date.now()}`,
    amount,
  }
}

module.exports = { processPayment }
