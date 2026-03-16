import React, { useMemo, useState } from "react";
import { connectWithSso } from "../auth/sso";
import { generateTemplate } from "../excel/tableGenerator";
import { mapWorksheetToPayload } from "../excel/rowMapper";
import { validateWorksheet } from "../excel/validation";
import { getEndpointMetadata } from "../services/metadataService";
import { submitRows, writeSubmissionResults } from "../services/submissionService";
import { EndpointMetadata, ValidationIssue } from "../types/metadata";

const defaultEndpoints = [
  { key: "ap-invoice-upload-v1", label: "AP Invoice Upload" },
  { key: "journal-upload-v1", label: "Journal Upload" }
];

export function App(): JSX.Element {
  const [endpointKey, setEndpointKey] = useState(defaultEndpoints[0].key);
  const [metadata, setMetadata] = useState<EndpointMetadata | null>(null);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Ready");

  const groupedIssues = useMemo(() => {
    return issues.reduce<Record<number, ValidationIssue[]>>((acc, issue) => {
      acc[issue.rowNumber] = acc[issue.rowNumber] || [];
      acc[issue.rowNumber].push(issue);
      return acc;
    }, {});
  }, [issues]);

  async function run(action: () => Promise<void>): Promise<void> {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ padding: 16, fontFamily: "Segoe UI" }}>
      <h2>NeuREO ERP</h2>
      <button disabled={busy} onClick={() => run(async () => {
        await connectWithSso();
        setMessage("Connected through SSO.");
      })}>Connect</button>

      <h3>Template</h3>
      <select value={endpointKey} onChange={(e) => setEndpointKey(e.target.value)}>
        {defaultEndpoints.map((ep) => <option key={ep.key} value={ep.key}>{ep.label}</option>)}
      </select>
      <button disabled={busy} onClick={() => run(async () => {
        const loaded = await getEndpointMetadata(endpointKey);
        setMetadata(loaded);
        await generateTemplate(loaded);
        setMessage(`Template loaded: ${loaded.displayName}`);
      })}>Load Template</button>

      <button disabled={busy || !metadata} onClick={() => run(async () => {
        const validationIssues = await validateWorksheet(metadata!);
        setIssues(validationIssues);
        setMessage(`Validation completed with ${validationIssues.length} issue(s).`);
      })}>Validate</button>

      <button disabled={busy || !metadata} onClick={() => run(async () => {
        if (!window.confirm("Submit rows to ERP?")) return;
        const rows = await mapWorksheetToPayload(metadata!);
        const results = await submitRows(metadata!, rows);
        await writeSubmissionResults(results);
        setMessage(`Submitted ${results.length} row(s).`);
      })}>Submit</button>

      <h3>Validation Summary</h3>
      {Object.entries(groupedIssues).map(([row, rowIssues]) => (
        <div key={row}>
          <strong>Row {row}</strong>
          <ul>
            {rowIssues.map((issue, idx) => (
              <li key={`${row}-${idx}`}>{issue.columnName}: {issue.message}</li>
            ))}
          </ul>
        </div>
      ))}

      <h3>Status</h3>
      <div>{message}</div>
    </div>
  );
}
