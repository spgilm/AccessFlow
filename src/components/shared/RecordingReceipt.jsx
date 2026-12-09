// Receipts are rendered only when the caller has found the saved record.
export default function RecordingReceipt({className="",heading,recordedAt,children}){
 return <div className={"af-recording-receipt "+className} role="status"><p><strong>{heading}</strong></p><small>Recorded {Number.isFinite(recordedAt)?new Date(recordedAt).toLocaleString():"time unavailable (legacy)"}.</small>{children}</div>;
}
