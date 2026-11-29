import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

/**
 * End-to-end checks for the five evaluation criteria:
 *  1. voice-first UX across 375 / 768 / 1440 with AAA body contrast
 *  2. statutory mapping cites the expected Act and sections
 *  3. SHA-256 hashing and integrity re-verification
 *  4. DPDP consent gate and one-click erasure
 *  5. PWA shell served with a manifest and no third-party requests
 */

const GRIEVANCE =
  "On 3 November I paid Rs 12,499 to an online seller for a washing machine. " +
  "It was never delivered and the refund was refused. I have the invoice and chat.";

async function grantConsent(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();

  const mapping = dialog.getByRole("switch", { name: /statutory sections/i });
  const accept = dialog.getByRole("button", { name: /agree and continue/i });
  await expect(accept).toBeDisabled();
  await mapping.click();
  await expect(mapping).toHaveAttribute("aria-checked", "true");
  await expect(accept).toBeEnabled();
  await accept.click();
  await expect(dialog).toBeHidden();
}

async function typeGrievance(page: Page) {
  const transcript = page.getByLabel(/transcript/i);
  await transcript.fill(GRIEVANCE);
  await expect(transcript).toHaveValue(GRIEVANCE);
}

test.describe("NyayaMitra AI", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await grantConsent(page);
  });

  test("renders without horizontal overflow and keeps the orb accessible", async ({
    page,
  }, testInfo) => {
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();

    const scrollWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(scrollWidth).toBeLessThanOrEqual((viewport?.width ?? 0) + 1);

    // The orb carries an explicit aria-label; the CTA beside it does not, so this
    // targets the large circular control unambiguously.
    const orb = page.locator('button[aria-label="Speak your grievance"]');
    await expect(orb).toBeVisible();
    const box = await orb.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(120);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(120);

    // Primary heading + landmarks exist at every width.
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();

    // WCAG AAA for the body copy used across the workspace.
    const ratio = await page.evaluate(() => {
      const element = document.querySelector("main p");
      if (!element) return 0;
      const rgb = (value: string) =>
        (value.match(/\d+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number);
      const luminance = (channels: number[]) => {
        const channel = (raw: number | undefined) => {
          const c = (raw ?? 0) / 255;
          return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        };
        return (
          0.2126 * channel(channels[0]) +
          0.7152 * channel(channels[1]) +
          0.0722 * channel(channels[2])
        );
      };
      const foreground = luminance(rgb(getComputedStyle(element).color));
      const background = luminance([15, 23, 42] as number[]); // #0F172A indigo
      const lighter = Math.max(foreground, background);
      const darker = Math.min(foreground, background);
      return (lighter + 0.05) / (darker + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(7);

    await testInfo.attach(`viewport-${viewport?.width}.json`, {
      contentType: "application/json",
      body: JSON.stringify({ viewport, scrollWidth, ratio }, null, 2),
    });
  });

  test("maps a typed grievance to Consumer Protection Act sections and exports a PDF", async ({
    page,
  }) => {
    await typeGrievance(page);

    const card = page.locator("#notice");
    await expect(card).toContainText("Consumer Protection Act, 2019");
    await expect(card).toContainText("s. 35");
    await expect(card).toContainText("s. 69");
    await expect(card).toContainText("s. 2(11)");
    await expect(card).toContainText("Limitation");

    // NCH draft tab produces the helpline complaint view.
    await page.getByRole("tab", { name: /nch draft/i }).click();
    await expect(page.getByRole("tabpanel", { name: /nch draft/i })).toContainText(
      "National Consumer Helpline",
    );
    await page.getByRole("tab", { name: /legal notice/i }).click();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /download pdf/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^nyayamitra-notice-.*\.pdf$/);

    const path = await download.path();
    expect(path).toBeTruthy();
    const bytes = await readFile(path as string);
    expect(bytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");
    expect(bytes.length).toBeGreaterThan(2_000);
  });

  test("hashes evidence locally, shows a manifest and re-verifies integrity", async ({
    page,
  }) => {
    const input = page.locator("#evidence-input");
    await input.setInputFiles({
      name: "invoice-november.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Invoice 1187 - washing machine - Rs 12,499", "utf8"),
    });

    const digest = page.locator("code").first();
    await expect(digest).toBeVisible();
    await expect(digest).toHaveText(/^[0-9a-f]{64}$/);
    const digestValue = ((await digest.textContent()) ?? "").trim();
    expect(digestValue).toMatch(/^[0-9a-f]{64}$/);

    await expect(
      page.getByText("Evidence manifest", { exact: true }),
    ).toBeVisible();

    // The manifest digest hashes the whole index, so it must differ from the
    // individual file digest while still being a valid SHA-256 value.
    const manifest = page.getByTestId("manifest-digest");
    await expect(manifest).toHaveText(/^[0-9a-f]{64}$/);
    const manifestValue = ((await manifest.textContent()) ?? "").trim();
    expect(manifestValue).not.toBe(digestValue);
    await expect(page.locator("#notice")).toContainText(manifestValue);

    await page.getByRole("button", { name: /verify integrity/i }).click();
    await expect(
      page.getByText(/Verified — matches the recorded digest/i),
    ).toBeVisible();

    // Section VII must show the live manifest digest, not the placeholder.
    const sectionVII = page.getByTestId("notice-section-vii");
    await expect(sectionVII).toContainText(manifestValue);
    await expect(sectionVII).not.toContainText("not computed");
  });

  test("quick chips fill the transcript and map the intended category", async ({
    page,
  }) => {
    await page.getByTestId("quick-chip-upi").click();

    const transcript = page.getByLabel(/transcript/i);
    await expect(transcript).toHaveValue(/unauthorized UPI transaction/i);
    await expect(page.getByLabel(/statutory category/i)).toHaveValue(
      "fraud_personation",
    );
    await expect(page.locator("#notice")).toContainText("s. 66D");

    // A second chip replaces the sample rather than appending to it.
    await page.getByTestId("quick-chip-ecommerce").click();
    await expect(transcript).toHaveValue(/empty box/i);
    await expect(transcript).not.toHaveValue(/UPI transaction/i);
    await expect(page.locator("#notice")).toContainText("Non-delivery");
  });

  test("builds a URI-encoded WhatsApp handoff from the notice", async ({ page }) => {
    await typeGrievance(page);
    await page.getByLabel(/whatsapp number/i).fill("98765 43210");

    const link = page.getByTestId("whatsapp-link");
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute(
      "href",
      /^https:\/\/api\.whatsapp\.com\/send\?phone=919876543210&text=/,
    );

    const href = (await link.getAttribute("href")) ?? "";
    const encoded = href.split("&text=")[1] ?? "";
    expect(encoded).not.toContain(" ");
    const message = decodeURIComponent(encoded);
    expect(message).toContain("NyayaMitra AI - statutory notice");
    expect(message).toContain("Ref: NM/");
    expect(message).toContain("s. 35");
    expect(message).toContain("Self-help notice, not legal advice");
  });

  test("tracks the 15-day window and records dispatch", async ({ page }) => {
    const days = page.getByTestId("countdown-days");
    await expect(days).toBeVisible();
    const initial = Number(((await days.textContent()) ?? "").trim());
    expect(initial).toBeGreaterThanOrEqual(14);
    expect(initial).toBeLessThanOrEqual(15);

    const bar = page.getByRole("progressbar", { name: /response window elapsed/i });
    await expect(bar).toHaveAttribute("aria-valuenow", /^\d+$/);

    await page.getByRole("button", { name: /mark as sent today/i }).click();
    await expect(page.getByTestId("countdown-window")).toContainText(
      /day\(s\) left|closes today|closed/i,
    );
    await expect(page.getByText(/dispatch recorded on this device/i)).toBeVisible();

    const stored = await page.evaluate(() =>
      window.localStorage.getItem("nyayamitra.dispatch.v1"),
    );
    expect(stored).toContain("sentAt");
  });

  test("one-click erasure clears consent and all local keys", async ({ page }) => {
    await page.getByRole("button", { name: /erase my data/i }).first().click();

    await expect(page.getByRole("dialog")).toBeVisible();
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((key) => key.startsWith("nyayamitra."))).toHaveLength(0);

    await expect(
      page.getByText(/All local data erased|local key\(s\)/i).first(),
    ).toBeVisible();
  });

  test("boots keyless and explains the local fallback instead of failing", async ({
    page,
  }) => {
    await page.goto("/");

    const mode = page.getByTestId("runtime-mode");
    await expect(mode).toBeVisible();
    const localMode = ((await mode.textContent()) ?? "").includes("Local mode");
    const notice = page.getByTestId("config-notice");

    if (localMode) {
      await expect(notice).toBeVisible();
      await expect(notice).toContainText(/API key not set/i);
      await expect(notice).toContainText(/SHA-256/);
      await page.getByRole("button", { name: /dismiss/i }).click();
      await expect(notice).toBeHidden();
    } else {
      // A deployment that wired the engine must not show a stale warning.
      await expect(notice).toHaveCount(0);
    }

    // No configuration at all still produces a usable statutory draft.
    await typeGrievance(page);
    await expect(page.locator("#notice")).toContainText("s. 35");
  });

  test("loads the PWA manifest and makes no third-party requests", async ({
    page,
  }) => {
    const foreign: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (url.startsWith("data:") || url.startsWith("blob:")) return;
      try {
        const host = new URL(url).hostname;
        if (!["127.0.0.1", "localhost"].includes(host)) foreign.push(url);
      } catch {
        foreign.push(url);
      }
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(foreign).toEqual([]);

    const manifest = await page.evaluate(async () => {
      const link = document.querySelector('link[rel="manifest"]');
      if (!link) return null;
      const response = await fetch(link.getAttribute("href") as string);
      return { status: response.status, body: await response.json() };
    });
    expect(manifest?.status).toBe(200);
    expect(manifest?.body.short_name).toBe("NyayaMitra");
    expect(
      (manifest?.body.icons ?? []).some(
        (icon: { purpose?: string }) => icon.purpose === "maskable",
      ),
    ).toBe(true);
  });
});
