"""Engine tests. Run with: python manage.py test engine -v 2"""

from __future__ import annotations

import json
import re
from unittest import mock

from django.test import Client, SimpleTestCase

from . import statutes, views


class RegistryTests(SimpleTestCase):
    EXPECTED_KEYS = {
        "cpaComplaint",
        "cpaConsumer",
        "cpaDefect",
        "cpaDeficiency",
        "cpaMisleadingAd",
        "cpaProductLiability",
        "cpaUnfairContract",
        "cpaUtp",
        "cpaDistrictJurisdiction",
        "cpaFiling",
        "cpaProcedure",
        "cpaReliefs",
        "cpaStateJurisdiction",
        "cpaNationalJurisdiction",
        "cpaLimitation",
        "cpaProductLiabilityApplication",
        "cpaProductLiabilityAction",
        "cpaManufacturerLiability",
        "cpaServiceProviderLiability",
        "cpaSellerLiability",
        "cpaProductLiabilityExceptions",
        "cpaMisleadingAdPenalty",
        "cpaEcommerceRules",
        "itIdentityTheft",
        "itCheatingPersonation",
        "bnsCheating",
        "bnsPersonation",
        "dpdpConsent",
        "dpdpErasure",
        "dpdpGrievance",
        "advocatesActPractice",
    }

    def test_registry_keys_are_closed_and_exact(self):
        self.assertEqual(set(statutes.STATUTE_REGISTRY), self.EXPECTED_KEYS)

    def test_every_section_matches_a_known_shape(self):
        # IT Act sections carry a letter suffix (s. 66C, s. 66D).
        pattern = re.compile(r"^(s\. \d+[A-Z]?(\(\d+\))?|Rules \d+[–-]\d+)$")
        for key, statute in statutes.STATUTE_REGISTRY.items():
            with self.subTest(key=key):
                self.assertRegex(statute.section, pattern)

    def test_core_citations_are_exact(self):
        self.assertEqual(statutes.STATUTE_REGISTRY["cpaUtp"].section, "s. 2(47)")
        self.assertEqual(statutes.STATUTE_REGISTRY["cpaReliefs"].section, "s. 39")
        self.assertEqual(statutes.STATUTE_REGISTRY["cpaLimitation"].section, "s. 69")
        self.assertEqual(
            statutes.STATUTE_REGISTRY["itCheatingPersonation"].section, "s. 66D"
        )
        self.assertEqual(statutes.STATUTE_REGISTRY["dpdpConsent"].section, "s. 6")

    def test_every_rule_cites_registered_statutes(self):
        for rule in statutes.RULES:
            with self.subTest(category=rule.category):
                self.assertTrue(rule.statute_keys)
                for key in rule.statute_keys:
                    self.assertIn(key, statutes.STATUTE_REGISTRY)


class ClassificationTests(SimpleTestCase):
    def test_non_delivery_mapping(self):
        result = statutes.classify(
            "I paid Rs 12,499 for a washing machine. It was not delivered and the refund was refused."
        )
        self.assertEqual(result["category"], "ecommerce_non_delivery")
        sections = {s["section"] for s in result["mapping"]["statutes"]}
        self.assertIn("s. 35", sections)
        self.assertIn("s. 2(11)", sections)

    def test_online_fraud_mapping_includes_it_act(self):
        result = statutes.classify(
            "A fake customer care agent took my OTP and cheated me of Rs 40,000 through UPI."
        )
        self.assertEqual(result["category"], "fraud_personation")
        refs = {f"{s['act']} {s['section']}" for s in result["mapping"]["statutes"]}
        self.assertIn("Information Technology Act, 2000 s. 66D", refs)
        self.assertIn("Information Technology Act, 2000 s. 66C", refs)

    def test_product_liability_mapping_uses_chapter_six(self):
        result = statutes.classify(
            "The defective pressure cooker burst and caused a burn injury despite the warranty."
        )
        self.assertEqual(result["category"], "product_liability")
        sections = {s["section"] for s in result["mapping"]["statutes"]}
        for expected in {"s. 82", "s. 83", "s. 84", "s. 87"}:
            self.assertIn(expected, sections)

    def test_explicit_hint_wins(self):
        result = statutes.classify("my order never arrived", hint="misleading_advertisement")
        self.assertEqual(result["category"], "misleading_advertisement")

    def test_empty_text_falls_back_to_general(self):
        result = statutes.classify("something went wrong with what I paid for")
        self.assertEqual(result["category"], "general_deficiency")

    def test_every_mapping_cites_only_registered_sections(self):
        allowed = {s.section for s in statutes.STATUTE_REGISTRY.values()}
        for rule in statutes.RULES:
            mapping = statutes.classify(
                "I paid for a service that was not provided", hint=rule.category
            )["mapping"]
            with self.subTest(category=rule.category):
                self.assertTrue(mapping["statutes"])
                for statute in mapping["statutes"]:
                    self.assertIn(statute["section"], allowed)
                    self.assertTrue(statute["act"])
                    self.assertTrue(statute["title"])


class ForumTests(SimpleTestCase):
    def test_pecuniary_thresholds(self):
        self.assertEqual(statutes.forum_for_amount(4_999_999)["section"], "s. 34")
        self.assertEqual(statutes.forum_for_amount(5_000_001)["section"], "s. 47")
        self.assertEqual(statutes.forum_for_amount(20_000_001)["section"], "s. 58")
        self.assertEqual(statutes.forum_for_amount(None)["commission"], "District Commission")


class ApiTests(SimpleTestCase):
    def setUp(self):
        self.client = Client()
        # Patch the throttle decision, not a cache backend internal, so the tests
        # stay independent of the configured cache implementation.
        throttle_patcher = mock.patch.object(views, "_is_throttled", return_value=False)
        throttle_patcher.start()
        self.addCleanup(throttle_patcher.stop)

    def post_json(self, payload):
        return self.client.post(
            "/api/v1/analyze/",
            data=json.dumps(payload),
            content_type="application/json",
        )

    def test_health_endpoint(self):
        response = self.client.get("/api/v1/health/")
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["engine"], "nyaya-statutes")
        self.assertIn("no retention", body["retention"].lower())

    def test_health_rejects_post(self):
        response = self.client.post("/api/v1/health/")
        self.assertEqual(response.status_code, 405)

    def test_analyze_returns_mapping_and_privacy_headers(self):
        response = self.post_json(
            {
                "text": "The seller never delivered my Rs 8,000 order and refused a refund.",
                "language": "en",
            }
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["mapping"]["category"], "ecommerce_non_delivery")
        self.assertEqual(response["Cache-Control"], "no-store")
        self.assertIn("default-src 'none'", response["Content-Security-Policy"])
        self.assertEqual(response["X-Content-Type-Options"], "nosniff")

    def test_analyze_does_not_echo_the_transcript(self):
        text = "Unique marker zzqqxx. The seller never delivered my order and refused a refund."
        response = self.post_json({"text": text, "language": "en"})
        self.assertNotIn("zzqqxx", response.content.decode("utf-8"))

    def test_analyze_rejects_short_text(self):
        response = self.post_json({"text": "hi", "language": "en"})
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "text_too_short")

    def test_analyze_rejects_bad_language(self):
        response = self.post_json(
            {"text": "A sufficiently long grievance about a refund refusal.", "language": "fr"}
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "unsupported_language")

    def test_analyze_rejects_unknown_category(self):
        response = self.post_json(
            {
                "text": "A sufficiently long grievance about a refund refusal.",
                "language": "en",
                "category": "made_up",
            }
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "unknown_category")

    def test_analyze_rejects_wrong_content_type(self):
        response = self.client.post(
            "/api/v1/analyze/", data="text=abc", content_type="text/plain"
        )
        self.assertEqual(response.status_code, 415)

    def test_analyze_rejects_malformed_json(self):
        response = self.client.post(
            "/api/v1/analyze/", data="{not json", content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "invalid_json")

    def test_analyze_rejects_oversize_body(self):
        payload = {"text": "a" * 40_000, "language": "en"}
        response = self.post_json(payload)
        self.assertEqual(response.status_code, 413)

    def test_rate_limit(self):
        with mock.patch.object(views, "_is_throttled", return_value=True):
            response = self.post_json(
                {
                    "text": "A sufficiently long grievance about a refused refund.",
                    "language": "en",
                }
            )
        self.assertEqual(response.status_code, 429)
        self.assertEqual(response.json()["code"], "rate_limited")

    def test_analyze_rejects_get(self):
        response = self.client.get("/api/v1/analyze/")
        self.assertEqual(response.status_code, 405)
