import { expect, test, type Page } from "@playwright/test";

const SAMPLE_PDF_BUFFER = Buffer.from(
  "%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\nxref\n0 3\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \ntrailer\n<< /Size 3 /Root 1 0 R >>\nstartxref\n109\n%%EOF"
);

async function uploadPdfForCategory(
  page: Page,
  categoryValue: string,
  fileName: string
) {
  await page.locator("#doc-category-select").selectOption(categoryValue);
  await page.getByTestId("document-file-input").setInputFiles({
    name: fileName,
    mimeType: "application/pdf",
    buffer: SAMPLE_PDF_BUFFER
  });
  await expect(page.getByText(fileName)).toBeVisible({ timeout: 10000 });
}

async function completeCommonSteps1To4(page: Page, loanType: "personal" | "home" | "business") {
  // Step 1
  await page.getByTestId(`loan-type-${loanType}`).click();
  await page.getByRole("button", { name: /Save & Continue/i }).click();

  // Step 2
  await expect(page.getByRole("heading", { name: "Personal Details" })).toBeVisible();
  await page.locator("#fullName").fill("Aarav Mehta");
  await page.locator("#dateOfBirth").fill("1992-06-15");
  await page.locator("#gender").selectOption("male");
  await page.locator("#email").fill("aarav.mehta@example.com");
  await page.locator("#mobileNumber").fill("9876543210");
  await page.locator("#maritalStatus").selectOption("single");
  await page.getByRole("button", { name: /Save & Continue/i }).click();

  // Step 3 — Simulated Identity Verification
  await expect(page.getByRole("heading", { name: "Identity Verification" })).toBeVisible();
  await page.locator("#panNumber").fill("ABCDE1234F");
  await page.getByRole("button", { name: /Simulate PAN Verify/i }).click();
  await expect(page.getByText("Simulated Verified").first()).toBeVisible();

  await page.locator("#aadhaarNumber").fill("123456789012");
  await page.getByRole("button", { name: /Simulate Aadhaar Verify/i }).click();
  await expect(page.getByText("Simulated Verified")).toHaveCount(2);

  await page.getByRole("button", { name: /Save & Continue/i }).click();

  // Step 4 — Address Details
  await expect(page.getByRole("heading", { name: "Address Details" })).toBeVisible();
  await page.locator("#current-line1").fill("100 Feet Road, Indiranagar");
  await page.locator("#current-pin").fill("560038");
  await page.locator("#current-city").fill("Bengaluru");
  await page.locator("#current-state").fill("Karnataka");
  await page.getByRole("button", { name: /Save & Continue/i }).click();
}

async function completeSteps6To11(
  page: Page,
  requiredCategories: Array<{ value: string; fileName: string }>
) {
  // Step 6 — Loan Requirements & EMI
  await expect(page.getByRole("heading", { name: "Loan Requirements" })).toBeVisible();
  await expect(page.getByTestId("calculated-emi-value")).toBeVisible();
  await page.getByRole("button", { name: /Save & Continue/i }).click();

  // Step 7 — Financial Details
  await expect(page.getByRole("heading", { name: "Financial Details" })).toBeVisible();
  await page.locator("#s7-monthlyIncome").fill("120000");
  await page.locator("#s7-monthlyExpenses").fill("30000");
  await page.getByRole("button", { name: /Save & Continue/i }).click();

  // Step 8 — Document Upload
  await expect(page.getByRole("heading", { name: "Document Upload" })).toBeVisible();
  for (const item of requiredCategories) {
    await uploadPdfForCategory(page, item.value, item.fileName);
  }
  await page.getByRole("button", { name: /Save & Continue/i }).click();

  // Step 9 — Application Review
  await expect(page.getByRole("heading", { name: "Application Review" })).toBeVisible();
  await expect(page.getByText(/All required sections and cross-step validations passed/i)).toBeVisible();
  await page.getByRole("button", { name: /Proceed to E-Signature/i }).click();

  // Step 10 — E-Signature
  await expect(page.getByRole("heading", { name: "E-Signature" })).toBeVisible();
  const canvas = page.getByTestId("signature-canvas");
  await expect(canvas).toBeVisible();
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  if (!box) throw new Error("Signature canvas bounding box not found");

  await page.mouse.move(box.x + 40, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + 140, box.y + 90, { steps: 5 });
  await page.mouse.move(box.x + 220, box.y + 50, { steps: 5 });
  await page.mouse.up();

  await page.getByRole("button", { name: /Save Signature Preview/i }).click();
  await expect(page.getByAltText(/Captured applicant signature preview/i)).toBeVisible();

  await page.locator("input[type='checkbox']").check();
  await page.getByRole("button", { name: /Confirm & Submit Application/i }).click();

  // Confirm modal
  await page.getByRole("dialog").getByRole("button", { name: "Submit Application" }).click();

  // Step 11 — Pre-Approval Summary
  await expect(page.getByText(/Reference ID: LND-/i)).toBeVisible();
  await expect(page.getByText("Submitted", { exact: true }).first()).toBeVisible();
}

test.describe("LENDORA Loan Application E2E Journeys", () => {
  test("completes Personal Loan 11-step journey end-to-end", async ({ page }) => {
    await page.goto("/application/new?type=personal");
    await completeCommonSteps1To4(page, "personal");

    // Step 5 — Personal fields
    await expect(page.getByText("Personal Loan — Employment Profile")).toBeVisible();
    await page.locator("#p-employerName").fill("Acme Fintech Pvt Ltd");
    await page.locator("#p-jobTitle").fill("Senior Engineer");
    await page.locator("#p-yearsEmployed").fill("4");
    await page.locator("#p-monthlySalary").fill("120000");
    await page.getByRole("button", { name: /Save & Continue/i }).click();

    await completeSteps6To11(page, [
      { value: "identity_proof", fileName: "pan-id.pdf" },
      { value: "address_proof", fileName: "address-bill.pdf" },
      { value: "income_proof", fileName: "salary-slip.pdf" }
    ]);
  });

  test("completes Home Loan 11-step journey with property fields", async ({ page }) => {
    await page.goto("/application/new?type=home");
    await completeCommonSteps1To4(page, "home");

    // Step 5 — Home fields
    await expect(page.getByText(/Home Loan — Employment & Property Valuation/i)).toBeVisible();
    await page.locator("#h-employerOrBusiness").fill("Global Tech Corp");
    await page.locator("#h-propertyLocation").fill("Whitefield, Bengaluru");
    await page.locator("#h-propertyValue").fill("7500000");
    await page.locator("#h-downPayment").fill("1500000");
    await page.getByRole("button", { name: /Save & Continue/i }).click();

    await completeSteps6To11(page, [
      { value: "identity_proof", fileName: "kyc.pdf" },
      { value: "address_proof", fileName: "utility.pdf" },
      { value: "income_proof", fileName: "itr.pdf" },
      { value: "property_document", fileName: "sale-agreement.pdf" }
    ]);
  });

  test("completes Business Loan 11-step journey with enterprise fields", async ({ page }) => {
    await page.goto("/application/new?type=business");
    await completeCommonSteps1To4(page, "business");

    // Step 5 — Business fields
    await expect(page.getByText(/Business Loan — Enterprise Profile/i)).toBeVisible();
    await page.locator("#b-businessName").fill("Horizon Precision Systems");
    await page.locator("#b-registrationDate").fill("2019-04-10");
    await page.locator("#b-annualTurnover").fill("8500000");
    await page.locator("#b-operatingYears").fill("6");
    await page.locator("#b-businessAddress").fill("Plot 14, Peenya Industrial Area, Bengaluru");
    await page.getByRole("button", { name: /Save & Continue/i }).click();

    await completeSteps6To11(page, [
      { value: "identity_proof", fileName: "director-pan.pdf" },
      { value: "address_proof", fileName: "office-lease.pdf" },
      { value: "income_proof", fileName: "audited-pnl.pdf" },
      { value: "business_registration", fileName: "gst-cert.pdf" }
    ]);
  });

  test("auto-saves draft, recovers after refresh, and never stores raw PAN/Aadhaar in localStorage", async ({
    page
  }) => {
    await page.goto("/application/new?type=personal");
    await completeCommonSteps1To4(page, "personal");

    // Wait for debounced auto-save
    await expect(page.getByText(/Draft saved/i)).toBeVisible({ timeout: 5000 });

    const rawLocalStorage = await page.evaluate(() =>
      window.localStorage.getItem("lendora_dev_applications_v1") || ""
    );
    expect(rawLocalStorage).not.toContain("ABCDE1234F");
    expect(rawLocalStorage).not.toContain("123456789012");
    expect(rawLocalStorage).toContain("•••••1234F");
    expect(rawLocalStorage).toContain("XXXX XXXX 9012");

    // Reload browser and confirm step & data recovery
    await page.reload();
    await expect(page.getByText("Personal Loan — Employment Profile")).toBeVisible();
  });

  test("landing page renders cleanly without horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Your financial journey/i })).toBeVisible();
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(hasOverflow).toBe(false);
  });
});
