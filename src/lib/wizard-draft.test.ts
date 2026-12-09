import { describe, expect, it } from "vitest";
import { decodeDraft, encodeDraft } from "@/lib/wizard-draft";

const values = {
  training_id: "",
  schedule_id: "",
  training_title: "K3 Umum",
  participant_count: 12,
  company_name: "PT Maju",
  full_name: "Budi",
  job_title: "",
  email: "budi@example.com",
  phone: "0812",
  message: "",
  website: "http://spam",
  submission_id: crypto.randomUUID(),
};

describe("wizard draft", () => {
  it("keeps form fields and drops the honeypot and submission id", () => {
    const restored = decodeDraft(encodeDraft(values));
    expect(restored).toMatchObject({ training_title: "K3 Umum", participant_count: 12, email: "budi@example.com" });
    expect(restored).not.toHaveProperty("website");
    expect(restored).not.toHaveProperty("submission_id");
  });

  it("returns null for a missing, broken, or other-version draft", () => {
    expect(decodeDraft(null)).toBeNull();
    expect(decodeDraft("{not json")).toBeNull();
    expect(decodeDraft("null")).toBeNull();
    expect(decodeDraft(JSON.stringify({ v: 0, data: { full_name: "Budi" } }))).toBeNull();
  });
});
