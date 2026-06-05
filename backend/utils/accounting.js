// Quick structural representation of double entry compliance
exports.createDoubleEntryRecord = async (expense) => {
  const { category, totalAmount, taxAmount, baseAmount, currency, employeeId } = expense;
  
  // Ledger Entry schema representation
  const journalEntry = {
    date: new Date(),
    description: `Reimbursement for Expense Ref: ${expense._id}`,
    currency,
    lines: [
      { account: `Expense_Account_${category}`, debit: baseAmount, credit: 0 },
      { account: `GST_Input_Tax_Credit`, debit: taxAmount, credit: 0 },
      { account: `Employee_Reimbursement_Payable_Acc`, debit: 0, credit: totalAmount }
    ],
    meta: { employeeId, taxCompliant: true }
  };

  // In a real application, you save this ledger record to a Journal collection
  return journalEntry;
};