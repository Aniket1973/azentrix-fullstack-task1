import { useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [entries, setEntries] = useState(() => {
    const savedEntries = localStorage.getItem("budgetEntries");
    return savedEntries ? JSON.parse(savedEntries) : [];
  });

  const [formData, setFormData] = useState({
    type: "expense",
    amount: "",
    category: "",
    date: "",
    note: ""
  });

  const [editId, setEditId] = useState(null);

  function saveToLocalStorage(updatedEntries) {
    localStorage.setItem("budgetEntries", JSON.stringify(updatedEntries));
  }

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!formData.amount || !formData.category || !formData.date) {
      alert("Please fill amount, category and date");
      return;
    }

    if (editId) {
      const updatedEntries = entries.map((entry) =>
        entry.id === editId
          ? { ...formData, id: editId, amount: Number(formData.amount) }
          : entry
      );

      setEntries(updatedEntries);
      saveToLocalStorage(updatedEntries);
      setEditId(null);
    } else {
      const newEntry = {
        id: Date.now(),
        ...formData,
        amount: Number(formData.amount)
      };

      const updatedEntries = [newEntry, ...entries];
      setEntries(updatedEntries);
      saveToLocalStorage(updatedEntries);
    }

    setFormData({
      type: "expense",
      amount: "",
      category: "",
      date: "",
      note: ""
    });
  }

  function handleDelete(id) {
    const updatedEntries = entries.filter((entry) => entry.id !== id);
    setEntries(updatedEntries);
    saveToLocalStorage(updatedEntries);
  }

  function handleEdit(entry) {
    setFormData({
      type: entry.type,
      amount: entry.amount,
      category: entry.category,
      date: entry.date,
      note: entry.note
    });

    setEditId(entry.id);
  }

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyEntries = entries.filter((entry) => {
    const entryDate = new Date(entry.date);
    return (
      entryDate.getMonth() === currentMonth &&
      entryDate.getFullYear() === currentYear
    );
  });

  const totalIncome = monthlyEntries
    .filter((entry) => entry.type === "income")
    .reduce((total, entry) => total + entry.amount, 0);

  const totalExpense = monthlyEntries
    .filter((entry) => entry.type === "expense")
    .reduce((total, entry) => total + entry.amount, 0);

  const balance = totalIncome - totalExpense;

  const expenseCategories = {};

  monthlyEntries
    .filter((entry) => entry.type === "expense")
    .forEach((entry) => {
      expenseCategories[entry.category] =
        (expenseCategories[entry.category] || 0) + entry.amount;
    });

  const chartData = {
    labels: Object.keys(expenseCategories),
    datasets: [
      {
        label: "Expenses",
        data: Object.values(expenseCategories),
        backgroundColor: [
          "#dc3545",
          "#ffc107",
          "#0d6efd",
          "#198754",
          "#6f42c1",
          "#fd7e14"
        ]
      }
    ]
  };

  return (
    <div className="bg-light min-vh-100">
      <div className="container py-4">
        <div className="text-center mb-4">
          <h1 className="fw-bold">Personal Budget Tracker</h1>
          <p className="text-muted">
            Track your income and expenses in one simple place
          </p>
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <h6 className="text-muted">Monthly Income</h6>
                <h3 className="text-success">₹{totalIncome}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <h6 className="text-muted">Monthly Expense</h6>
                <h3 className="text-danger">₹{totalExpense}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card shadow-sm border-0">
              <div className="card-body text-center">
                <h6 className="text-muted">Balance</h6>
                <h3 className={balance >= 0 ? "text-primary" : "text-danger"}>
                  ₹{balance}
                </h3>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-5">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h4 className="mb-3">
                  {editId ? "Edit Entry" : "Add New Entry"}
                </h4>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Type</label>
                    <select
                      className="form-select"
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Amount</label>
                    <input
                      type="number"
                      className="form-control"
                      name="amount"
                      value={formData.amount}
                      onChange={handleChange}
                      placeholder="Enter amount"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Category</label>
                    <input
                      type="text"
                      className="form-control"
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      placeholder="Food, Salary, Travel..."
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Note</label>
                    <input
                      type="text"
                      className="form-control"
                      name="note"
                      value={formData.note}
                      onChange={handleChange}
                      placeholder="Optional note"
                    />
                  </div>

                  <button className="btn btn-primary w-100">
                    {editId ? "Update Entry" : "Add Entry"}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-body">
                <h4 className="mb-3">Expense Chart</h4>

                {Object.keys(expenseCategories).length > 0 ? (
                  <div style={{ maxWidth: "360px", margin: "auto" }}>
                    <Pie data={chartData} />
                  </div>
                ) : (
                  <p className="text-muted text-center">
                    Add expense entries to see chart
                  </p>
                )}
              </div>
            </div>

            <div className="card shadow-sm border-0">
              <div className="card-body">
                <h4 className="mb-3">Transaction History</h4>

                {entries.length === 0 ? (
                  <p className="text-muted text-center">
                    No transactions added yet
                  </p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-bordered align-middle">
                      <thead className="table-dark">
                        <tr>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Category</th>
                          <th>Amount</th>
                          <th>Note</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {entries.map((entry) => (
                          <tr key={entry.id}>
                            <td>{entry.date}</td>
                            <td>
                              <span
                                className={
                                  entry.type === "income"
                                    ? "badge bg-success"
                                    : "badge bg-danger"
                                }
                              >
                                {entry.type}
                              </span>
                            </td>
                            <td>{entry.category}</td>
                            <td>₹{entry.amount}</td>
                            <td>{entry.note}</td>
                            <td>
                              <button
                                className="btn btn-sm btn-warning me-2"
                                onClick={() => handleEdit(entry)}
                              >
                                Edit
                              </button>

                              <button
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDelete(entry.id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-muted mt-4">
          Data is saved in your browser using localStorage
        </p>
      </div>
    </div>
  );
}

export default App;