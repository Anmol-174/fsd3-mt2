import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ComplaintList from "../components/ComplaintList";
import {
  CATEGORIES,
  STATUSES,
  deleteComplaint,
  getComplaints,
} from "../services/complaint.service";

function Complaints() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    rollNumber: searchParams.get("rollNumber") || "",
    category: searchParams.get("category") || "",
    status: searchParams.get("status") || "",
    sort: searchParams.get("sort") || "desc",
  });
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    setFilters((prev) => {
      const next = {
        rollNumber: searchParams.get("rollNumber") || "",
        category: searchParams.get("category") || "",
        status: searchParams.get("status") || "",
        sort: searchParams.get("sort") || "desc",
      };
      if (
        prev.rollNumber === next.rollNumber &&
        prev.category === next.category &&
        prev.status === next.status &&
        prev.sort === next.sort
      ) {
        return prev;
      }
      return next;
    });
  }, [searchParams]);

  const loadComplaints = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const data = await getComplaints(activeFilters);
      setComplaints(data);
    } catch (err) {
      setError(err.message || "Failed to load complaints");
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadComplaints(filters);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters, loadComplaints]);

  const syncSearchParams = (nextFilters) => {
    const params = new URLSearchParams();
    if (nextFilters.rollNumber.trim()) {
      params.set("rollNumber", nextFilters.rollNumber.trim());
    }
    if (nextFilters.category) {
      params.set("category", nextFilters.category);
    }
    if (nextFilters.status) {
      params.set("status", nextFilters.status);
    }
    if (nextFilters.sort && nextFilters.sort !== "desc") {
      params.set("sort", nextFilters.sort);
    }
    setSearchParams(params, { replace: true });
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    const next = { ...filters, [name]: value };
    setFilters(next);
    syncSearchParams(next);
  };

  const resetFilters = () => {
    const empty = { rollNumber: "", category: "", status: "", sort: "desc" };
    setFilters(empty);
    setSearchParams({}, { replace: true });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this complaint?"
    );
    if (!confirmed) return;

    setDeletingId(id);
    setActionError("");
    setActionMessage("");
    try {
      await deleteComplaint(id);
      setActionMessage("Complaint deleted successfully.");
      setComplaints((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setActionError(err.message || "Failed to delete complaint");
    } finally {
      setDeletingId("");
    }
  };

  const hasFilters =
    filters.rollNumber.trim() !== "" ||
    filters.category !== "" ||
    filters.status !== "" ||
    filters.sort !== "desc";

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>All Complaints</h1>
          <p className="muted">
            Search by roll number and filter complaints by category or status.
          </p>
        </div>
      </div>

      <div className="card filter-card">
        <div className="form-grid filter-grid">
          <div className="form-group">
            <label htmlFor="filter-roll">Search by Roll Number</label>
            <input
              id="filter-roll"
              name="rollNumber"
              type="text"
              value={filters.rollNumber}
              onChange={handleFilterChange}
              placeholder="Enter roll number"
            />
          </div>

          <div className="form-group">
            <label htmlFor="filter-category">Filter by Category</label>
            <select
              id="filter-category"
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filter-status">Filter by Status</label>
            <select
              id="filter-status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="filter-sort">Sort By</label>
            <select
              id="filter-sort"
              name="sort"
              value={filters.sort}
              onChange={handleFilterChange}
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>

          <div className="form-group filter-action">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetFilters}
              disabled={!hasFilters}
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {actionMessage && (
        <div className="alert alert-success" role="status">
          {actionMessage}
        </div>
      )}
      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}

      {!loading && !error && (
        <p className="result-count">
          Showing {complaints.length} complaint
          {complaints.length === 1 ? "" : "s"}
          {hasFilters ? " matching your filters" : ""}.
        </p>
      )}

      <ComplaintList
        complaints={complaints}
        loading={loading}
        error={error}
        onRetry={() => loadComplaints(filters)}
        onDelete={handleDelete}
        deletingId={deletingId}
      />
    </section>
  );
}

export default Complaints;
