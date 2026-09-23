import "./ComplianceSwitch.css";

export default function ComplianceSwitch({ value, onChange }) {
  const isYes = value === "yes";
  const isNo = value === "no";

  function toggle() {
    if (value === "yes") onChange("no");
    else onChange("yes");
  }

  return (
    <div className="compliance">
      <p className="compliance__question">¿Cumplí mi compromiso de hoy?</p>
      <div className="compliance__switch-row">
        <span className={isNo ? "is-active-no" : ""}>NO</span>
        <button
          type="button"
          role="switch"
          aria-checked={isYes}
          aria-label="¿Cumplí mi compromiso de hoy?"
          className={`compliance__switch ${isYes ? "is-on" : ""} ${
            value === null ? "is-neutral" : ""
          }`}
          onClick={toggle}
        >
          <span className="compliance__thumb" />
        </button>
        <span className={isYes ? "is-active-yes" : ""}>SÍ</span>
      </div>
      <p className="compliance__status">
        Estado del día:{" "}
        <strong className={`status-label status-label--${value || "pending"}`}>
          {value === "yes" ? "Cumplido" : value === "no" ? "No cumplido" : "Pendiente"}
        </strong>
      </p>
    </div>
  );
}
