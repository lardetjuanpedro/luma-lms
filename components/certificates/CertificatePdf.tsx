// @react-pdf/renderer certificate template. Rendered server-side only
// (renderToBuffer) inside the certificate API route — never in a client bundle.

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: 48,
    backgroundColor: "#ffffff",
    fontFamily: "Helvetica",
  },
  border: {
    flex: 1,
    border: "4pt solid #1f40ab",
    borderRadius: 8,
    padding: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  eyebrow: { fontSize: 12, letterSpacing: 3, color: "#6193f0", marginBottom: 16 },
  title: { fontSize: 32, fontWeight: 700, color: "#1e3370", marginBottom: 8 },
  name: { fontSize: 24, color: "#2651d4", marginTop: 24, marginBottom: 8 },
  body: { fontSize: 12, color: "#475569", textAlign: "center", marginBottom: 24 },
  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 32,
    fontSize: 9,
    color: "#64748b",
  },
});

export interface CertificatePdfProps {
  learnerName: string;
  courseTitle: string;
  issueDate: string;
  certificateId: string;
  issuerName: string;
}

export function CertificatePdf({
  learnerName,
  courseTitle,
  issueDate,
  certificateId,
  issuerName,
}: CertificatePdfProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.border}>
          <Text style={styles.eyebrow}>CERTIFICATE OF PARTICIPATION</Text>
          <Text style={styles.title}>{courseTitle}</Text>
          <Text style={styles.name}>{learnerName}</Text>
          <Text style={styles.body}>
            has successfully completed the course requirements and is hereby
            awarded this certificate.
          </Text>
          <View style={styles.meta}>
            <Text>Issued: {issueDate}</Text>
            <Text>{issuerName}</Text>
            <Text>Verify ID: {certificateId}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
