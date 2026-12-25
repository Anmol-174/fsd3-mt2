import { useState } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES, createComplaint } from "../services/complaint.service";

const initialForm = {
  studentName: "",
  rollNumber: "",
  email: "",
  category: "Classroom",
  location: "",
  description: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLL_PATTERN = /^[A-Za-z0-9/_-]{2,30}$/;

function validateForm(values) {
  const name = values.studentName.trim();
  const roll = values.rollNumber.trim();
  const email = values.email.trim();
  const location = values.location.trim();
  const description = values.description.trim();

  if (name.length < 2) return "Student name must be at least 2 characters long.";
  if (!ROLL_PATTERN.test(roll)) {
    return "Roll number must be 2-30 characters (letters, numbers, '/', '-' or '_').";
  }
  if (!EMAIL_PATTERN.test(email)) return "Please enter a valid email address.";
  if (!CATEGORIES.includes(values.category)) return "Please select a valid category.";
  if (location.length < 2) return "Location must be at least 2 characters long.";
  if (description.length < 10) {
    return "Description must be at least 10 characters long.";
  }
  return "";
}

function ComplaintForm({ onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [createdId, setCreatedId] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setCreatedId("");

    const validationError = validateForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const created = await createComplaint({
        studentName: form.studentName.trim(),
        rollNumber: form.rollNumber.trim(),
        email: form.email.trim(),
        category: form.category,
        location: form.location.trim(),
        description: form.description.trim(),
      });
      setSuccess("Complaint submitted successfully with status Pending.");
      setCreatedId(created?._id || "");
      setForm(initialForm);
      if (onCreated) {
        onCreated(created);
      }
    } catch (err) {
      setError(err.message || "Failed to submit complaint");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          <span>{success}</span>
          {createdId && (
            <Link to={`/complaints/${createdId}`} className="btn btn-small btn-secondary">
              View Complaint
            </Link>
          )}
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="studentName">Student Name</label>
          <input
            id="studentName"
            name="studentName"
            type="text"
            value={form.studentName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
            minLength={2}
            maxLength={100}
          />
        </div>

        <div className="form-group">
          <label htmlFor="rollNumber">Roll Number</label>
          <input
            id="rollNumber"
            name="rollNumber"
            type="text"
            value={form.rollNumber}
            onChange={handleChange}
            placeholder="e.g. 2500320100214"
            required
            maxLength={30}
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="student@example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            name="location"
            type="text"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g. Block A, Room 204"
            required
            minLength={2}
            maxLength={150}
          />
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={5}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the facility issue in detail (minimum 10 characters)"
            required
            minLength={10}
            maxLength={1000}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Complaint"}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setForm(initialForm);
            setError("");
            setSuccess("");
          }}
          disabled={submitting}
        >
          Reset
        </button>
      </div>
    </form>
  );
}

export default ComplaintForm;
