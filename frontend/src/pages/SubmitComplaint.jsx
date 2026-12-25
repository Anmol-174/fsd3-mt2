import ComplaintForm from "../components/ComplaintForm";

function SubmitComplaint() {
  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Submit Complaint</h1>
          <p className="muted">
            Report an issue related to campus facilities. New complaints start
            with a status of Pending.
          </p>
        </div>
      </div>

      <ComplaintForm />
    </section>
  );
}

export default SubmitComplaint;
