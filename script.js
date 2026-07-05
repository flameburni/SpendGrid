const productNameInput = document.getElementById("productNameInput");
const categorySelect = document.getElementById("categorySelect");
const quantityCount = document.getElementById("quantityCount");
const pricePerUnitCount = document.getElementById("pricePerUnitCount");
const totalCount = document.getElementById("totalCount");
const datePicker = document.getElementById("date");
const submitBtn = document.getElementById("submitBtn");
const clrBtn = document.getElementById("clrBtn");
const errormsg = document.getElementById("errormsg");
const summaryBtn = document.getElementById("summaryBtn");
const summaryWrapper = document.getElementById("summaryWrapper");
const expenseSummary = document.getElementById("categorySummary");
const list = document.getElementById("expenseList");
const expenseForm = document.getElementById("expenseForm");
const adviceBtn = document.getElementById("adviceBtn");
const adviceOutput = document.getElementById("adviceOutput");

let expenseChart = null;
let accordionState = JSON.parse(localStorage.getItem("accordionState")) || {};

function saveAccordionState() {
  localStorage.setItem("accordionState", JSON.stringify(accordionState));
}

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function renderExpenses() {
  list.innerHTML = "";

  if (expenses.length === 0) {
    const msg = document.createElement("p");
    msg.textContent = "No expenses yet. Start by adding one!";
    list.appendChild(msg);
  }

  const groups = {};
  const categoryTotals = {};
  const monthlyTotals = {};
  const yearlyTotals = {};

  expenses.forEach(function(expense) {
    if (yearlyTotals[expense.date.slice(0,4)] === undefined) {
      yearlyTotals[expense.date.slice(0,4)] = 0;
    }
    yearlyTotals[expense.date.slice(0,4)] += expense.total;
  });

  expenses.forEach(function(expense) {
    if (monthlyTotals[expense.date.slice(0,7)] === undefined) {
      monthlyTotals[expense.date.slice(0,7)] = 0;
    }
    monthlyTotals[expense.date.slice(0,7)] += expense.total;
  });

  expenses.forEach(function(expense) {
    if (categoryTotals[expense.category] === undefined) {
      categoryTotals[expense.category] = 0;
    }
    categoryTotals[expense.category] += expense.total;
  });

  expenses.forEach(function(expense) {
    if (groups[expense.date] === undefined) {
      groups[expense.date] = [];
    }
    groups[expense.date].push(expense);
  });

  expenseSummary.innerHTML = "";

  if (expenses.length === 0) {
    const msg2 = document.createElement("p");
    msg2.textContent = "No data to summarize yet!";
    expenseSummary.appendChild(msg2);
  }

  for (let year in yearlyTotals) {
    const yearlyBreakdown = document.createElement("p");
    yearlyBreakdown.textContent = `${year}: ₦${yearlyTotals[year].toLocaleString()}`;
    expenseSummary.appendChild(yearlyBreakdown);
  }

  for (let month in monthlyTotals) {
    const monthlyBreakdown = document.createElement("p");
    const monthDate = new Date(month + "-01T00:00:00");
    const monthLabel = monthDate.toLocaleDateString("en-US", {year: "numeric", month: "long"});
    monthlyBreakdown.textContent = `${monthLabel}: ₦${monthlyTotals[month].toLocaleString()}`;
    expenseSummary.appendChild(monthlyBreakdown);
  }

  for (let category in categoryTotals) {
    const categoryItems = document.createElement("p");
    categoryItems.textContent = `${category}: ₦${categoryTotals[category].toLocaleString()}`;
    expenseSummary.appendChild(categoryItems);
  }

  if (expenseChart) {
    expenseChart.destroy();
  }
  const ctx = document.getElementById("expenseChart").getContext("2d");
  expenseChart = new Chart(ctx, {
    type: "pie",
    data: {
      labels: Object.keys(categoryTotals),
      datasets: [{
        data: Object.values(categoryTotals),
        backgroundColor: [
          "#4f46e5", "#10b981", "#ef4444", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16"
        ]
      }]
    }
  });

  for (let date in groups) {
    const dateHeading = document.createElement("h3");
    dateHeading.textContent = new Date(date + "T00:00:00").toLocaleDateString("en-US", {weekday: "long", year: "numeric", month: "long", day: "numeric"});
    list.appendChild(dateHeading);

    const dateContainer = document.createElement("div");
    if (accordionState[date] === true) {
      dateContainer.style.display = "block";
    } else {
      dateContainer.style.display = "none";
    }

    dateHeading.addEventListener("click", function() {
      if (dateContainer.style.display === "none") {
        dateContainer.style.display = "block";
        accordionState[date] = true;
      } else {
        dateContainer.style.display = "none";
        accordionState[date] = false;
      }
      saveAccordionState();
    });

    groups[date].forEach(function(expense, index) {
      const li = document.createElement("li");
      li.textContent = `${expense.productName} ₦${expense.total.toLocaleString()}`;

      const deleteBtn = document.createElement("button");
      deleteBtn.textContent = "Delete";
      deleteBtn.className = "delete-btn";

      deleteBtn.addEventListener("click", function() {
        expenses = expenses.filter(function(item) {
          return item !== expense;
        });
        saveExpenses();
        renderExpenses();
      });
      li.appendChild(deleteBtn);
      dateContainer.appendChild(li);
    });
    list.appendChild(dateContainer);
  }
}

function calculateTotal() {
  const quantityCountValue = quantityCount.value;
  const pricePerUnitCountValue = pricePerUnitCount.value;
  const result = parseFloat(quantityCountValue) * parseFloat(pricePerUnitCountValue);
  if (isNaN(result)) {
    totalCount.value = "";
  } else {
    totalCount.value = result;
  }
}

quantityCount.addEventListener("input", function() {
  calculateTotal();
});

pricePerUnitCount.addEventListener("input", function() {
  calculateTotal();
});

function addExpense() {
  const productName = productNameInput.value;
  const category = categorySelect.value;
  const quantity = quantityCount.value;
  const pricePerUnit = pricePerUnitCount.value;
  const total = totalCount.value;
  const date = datePicker.value;

  if (productNameInput.value === "" ||
      categorySelect.value === "" ||
      quantityCount.value === "" ||
      pricePerUnitCount.value === "" ||
      totalCount.value === "" ||
      datePicker.value === "") {
    errormsg.style.display = "block";
    return;
  }

  const newExpense = {
    productName: productName,
    category: category,
    quantity: parseFloat(quantity),
    pricePerUnit: parseFloat(pricePerUnit),
    total: parseFloat(total),
    date: date
  };
  expenses.unshift(newExpense);
  productNameInput.value = "";
  categorySelect.value = "food";
  quantityCount.value = "";
  pricePerUnitCount.value = "";
  totalCount.value = "";
  datePicker.value = "";
  saveExpenses();
  productNameInput.focus();
}

expenseForm.addEventListener("input", function() {
  errormsg.style.display = "none";
});

submitBtn.addEventListener("click", function(event) {
  event.preventDefault();
  addExpense();
  renderExpenses();
});

clrBtn.addEventListener("click", function() {
  expenses = [];
  accordionState = {};
  summaryWrapper.style.display = "none";
  summaryBtn.textContent = "Show Summary";
  adviceOutput.style.display = "none";
  saveExpenses();
  saveAccordionState();
  renderExpenses();
});

summaryBtn.addEventListener("click", function() {
  if (summaryWrapper.style.display === "none") {
    summaryBtn.textContent = "Hide Summary";
    summaryWrapper.style.display = "block";
  } else {
    summaryBtn.textContent = "Show Summary";
    summaryWrapper.style.display = "none";
  }
});

adviceBtn.addEventListener("click", async function() {
  if (expenses.length === 0) {
    adviceOutput.style.display = "block";
    adviceOutput.textContent = "Add some expenses first before getting advice!";
    return;
  }

  adviceOutput.style.display = "block";
  adviceOutput.textContent = "Getting advice...";
  adviceBtn.disabled = true;

  await new Promise(resolve => setTimeout(resolve, 50));

  try {
    const response = await fetch("https://expense-tracker-server-production-7d58.up.railway.app/advice", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({expenses: expenses})
    });

    const data = await response.json();
    adviceOutput.style.display = "block";
    adviceOutput.textContent = data.advice;
    adviceOutput.scrollIntoView({ behavior: "smooth" });

  } catch (error) {
    adviceOutput.style.display = "block";
    adviceOutput.textContent = "Could not connect. Please check your internet connection!";
  } finally {
    adviceBtn.textContent = "Get AI Advice";
    adviceBtn.disabled = false;
  }
});

renderExpenses();