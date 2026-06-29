const registerForm = document.querySelector("#registerForm");
const loginForm = document.querySelector("#loginForm");

if (registerForm) {
  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.querySelector("#username").value.trim();
    const password = document.querySelector("#password").value.trim();

    if (!username || !password) {
      alert("Please fill all fields.");
      return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const userExists = users.some((user) => user.username === username);

    if (userExists) {
      alert("Username already exists!");
      return;
    }

    users.push({ username, password });

    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration Successful!");
    registerForm.reset();

    window.location.href = "login.html";
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.querySelector("#username").value.trim();
    const password = document.querySelector("#password").value.trim();

    let users = JSON.parse(localStorage.getItem("users")) || [];

    const validUser = users.find(
      (user) => user.username === username && user.password === password,
    );

    if (validUser) {
      localStorage.setItem("currentUser", username);
      alert("Login Successful!");
      window.location.href = "dashboard.html";
    } else {
      alert("Invalid Username or Password!");
    }
  });
}

const open = document.querySelector("#task");

const trans = document.querySelector(".trans-add");

const close = document.querySelector(".ri-close-line");

const save = document.querySelector("#save-trans");

const saveForm = document.querySelector("#save-form");


const transAllDiv = document.querySelector(".transAll");


const currency = localStorage.getItem("currency") || "USD ($)";

let symbol = "$";

if (currency === "INR (₹)") symbol = "₹";
if (currency === "EUR (€)") symbol = "€";
if (currency === "GBP (£)") symbol = "£";

if (open) {
  open.addEventListener("click", () => {
    trans.style.display = "flex";
  });
}

if (close) {
  close.addEventListener("click", () => {
    trans.style.display = "none";
  });
}

const currentUser = localStorage.getItem("currentUser");
const savedName = localStorage.getItem("fullName");

const username = document.querySelector(".username");

if (username) {
  username.innerText = savedName || currentUser;
}

let allTransactions = JSON.parse(localStorage.getItem("allTransactions")) || {};

let transArr = allTransactions[currentUser] || [];



const ui = (transaction = transArr) => {
  const oldSearch = document.querySelector("#searchInput")?.value || "";
  const oldFilter = document.querySelector("#filterType")?.value || "All";

  if (!transAllDiv) return;

  transAllDiv.innerHTML = "";

  if (transaction.length === 0) {
    transAllDiv.innerHTML = "<h2>No transactions available</h2>";
    return;
  }

  transAllDiv.innerHTML = `
    <section class="transactions">

        <h2>All Transactions</h2>

        <div class="table-top">

        <input 
            type="text" 
            placeholder="Search transactions..."
            id="searchInput"
            value="${oldSearch}"
        >


        <select id="filterType">

            <option value="All">All Types</option>
            <option value="Income">Income Only</option>
            <option value="Expense">Expense Only</option>

        </select>

    </div>

        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Type</th>
                    <th>Actions</th>
                </tr>
            </thead>

            <tbody id="tbody"></tbody>

        </table>

    </section>
    `;
  document.querySelector("#filterType").value = oldFilter;

  const tbody = document.querySelector("#tbody");

  const filterType = document.querySelector("#filterType");
  const searchInput = document.querySelector("#searchInput");

  if (filterType) {
    filterType.addEventListener("change", () => {
      let selected = filterType.value;

      let result = transArr.filter((item) => {
        if (selected === "All") {
          return true;
        }

        return item.type === selected;
      });

      renderTable(result);
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      let text = searchInput.value.toLowerCase();

      let result = transArr.filter((item) => {
        return (
          item.description.toLowerCase().includes(text) ||
          item.cat.toLowerCase().includes(text)
        );
      });

      renderTable(result);
    });
  }

  renderTable(transaction);
};
function renderTable(transaction) {
  const tbody = document.querySelector("#tbody");

  tbody.innerHTML = "";

  transaction.forEach((elem, index) => {
    tbody.innerHTML += `
        <tr>

            <td>${elem.date}</td>
            <td>${elem.description}</td>
            <td>${elem.cat}</td>
            <td>${elem.amount}</td>
            <td>${elem.type}</td>

            <td>

                <button class="edit-btn" onclick="editTrans(${elem.id})">
                    <i class="ri-edit-line"></i>
                </button>

                <button class="delete-btn" onclick="deleteTrans(${elem.id})">
                    <i class="ri-delete-bin-line"></i>
                </button>

            </td>

        </tr>
        `;
  });
}

let cashChart = null;
function updateDashboard() {
  if (
    !document.querySelector("#income") ||
    !document.querySelector("#expense") ||
    !document.querySelector("#balance") ||
    !document.querySelector("#transactions")
  ) {
    return; // stop if not dashboard page
  }

  let income = 0;
  let expense = 0;

  transArr.forEach((item) => {
    if (item.type === "Income") {
      income += Number(item.amount);
    } else {
      expense += Number(item.amount);
    }
  });

  const balance = income - expense;

  document.querySelector("#income").innerText = `${symbol}${income.toFixed(2)}`;

  document.querySelector("#expense").innerText =
    `${symbol}${expense.toFixed(2)}`;

  document.querySelector("#balance").innerText =
    `${symbol}${balance.toFixed(2)}`;

  document.querySelector("#transactions").innerText = transArr.length;

  const ctx = document.getElementById("cashChart");

  if (cashChart) {
    cashChart.destroy();
  }

  cashChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Income", "Expense"],
      datasets: [
        {
          data: [income, expense],
          backgroundColor: ["#22c55e", "#ef4444"],
        },
      ],
    },
  });
}

function deleteTrans(id) {
  transArr = transArr.filter((item) => item.id !== id);

  allTransactions[currentUser] = transArr;

  localStorage.setItem("allTransactions", JSON.stringify(allTransactions));

  ui(transArr);
  updateDashboard();
}

function editTrans(id) {
  const item = transArr.find((t) => t.id === id);

  editId = id;

  saveForm[0].value = item.type;
  saveForm[1].value = item.description;
  saveForm[2].value = item.amount;
  saveForm[3].value = item.date;
  saveForm[4].value = item.cat;

  trans.style.display = "flex";
}

let editId = null;
if (saveForm) {
  saveForm.addEventListener("submit", (e) => {
    e.preventDefault();

    let type = e.target[0].value;
    let description = e.target[1].value;
    let amount = e.target[2].value;
    let date = e.target[3].value;
    let cat = e.target[4].value;

    let obj = {
      id: Date.now(),
      type,
      description,
      cat,
      amount,
      date,
    };

    if (editId) {
      transArr = transArr.map((item) => (item.id === editId ? obj : item));

      editId = null;
    } else {
      transArr.push(obj);
    }

    allTransactions[currentUser] = transArr;

    localStorage.setItem("allTransactions", JSON.stringify(allTransactions));

    console.log("before arr", transArr);
    console.log("before all trans", allTransactions);

    ui(transArr);
    updateDashboard();

    saveForm.reset();
    trans.style.display = "none";
  });
}

const resetBtn = document.querySelector(".reset");

if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    const confirmReset = confirm(
      "Are you sure you want to delete all your transactions?",
    );

    if (!confirmReset) return;

    allTransactions[currentUser] = [];
    transArr = [];

    localStorage.setItem("allTransactions", JSON.stringify(allTransactions));

    ui(transArr);
    updateDashboard();
  });
}

const logout = document.querySelector(".logout-btn");

if (logout) {
  logout.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
  });
}
ui(transArr);
updateDashboard();

const darkToggle = document.querySelector("#darkToggle");

// load saved theme
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  if (darkToggle) darkToggle.checked = true;
}

if (darkToggle) {
  darkToggle.addEventListener("change", () => {
    if (darkToggle.checked) {
      document.body.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  });
}

const profileForm = document.querySelector("#profileForm");
const fullNameInput = document.querySelector("#fullName");
const currencySelect = document.querySelector("#currency");

if (profileForm) {

  const savedName = localStorage.getItem("fullName");
  const savedCurrency = localStorage.getItem("currency");

  if (savedName) fullNameInput.value = savedName;
  if (savedCurrency) currencySelect.value = savedCurrency;

  profileForm.addEventListener("submit", (e) => {
    e.preventDefault();

    localStorage.setItem("fullName", fullNameInput.value);
    localStorage.setItem("currency", currencySelect.value);

    alert("Profile Updated!");
  });
}
