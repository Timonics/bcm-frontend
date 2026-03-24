import { Users } from "lucide-react";

export default function DepartmentsPage() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        gap: 16,
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 20,
          background: "#EEF4FF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Users width={32} height={32} color="#009AF4" />
      </div>
      <h2
        style={{ fontSize: 22, fontWeight: 700, color: "#222B45", margin: 0 }}
      >
        Departments
      </h2>
      <p
        style={{
          fontSize: 14,
          color: "#8F9BB3",
          margin: 0,
          maxWidth: 300,
          lineHeight: 1.6,
        }}
      >
        Department management features to be prototyped and integerated by bro
        samuel.
      </p>
      <span
        style={{
          background: "#EEF4FF",
          color: "#009AF4",
          fontSize: 12,
          fontWeight: 600,
          padding: "6px 16px",
          borderRadius: 999,
          border: "1px solid #bfdbfe",
        }}
      >
        Coming Soon
      </span>
    </div>
  );
}
