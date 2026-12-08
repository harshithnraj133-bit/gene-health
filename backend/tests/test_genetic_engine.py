"""Unit tests for the GeneBridge AI Mendelian genetic risk calculation engine."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from genetic_engine.inheritance import calculate_genetic_risk, list_supported_conditions


def test_supported_conditions_distinguish_mvp_and_future():
    conditions = {c["condition_key"]: c for c in list_supported_conditions()}
    assert conditions["beta_thalassemia"]["supported_in_mvp"] is True
    assert conditions["sickle_cell"]["supported_in_mvp"] is True
    assert conditions["cystic_fibrosis"]["supported_in_mvp"] is True
    assert conditions["huntington_disease"]["supported_in_mvp"] is False
    assert conditions["hemophilia_a"]["supported_in_mvp"] is False
    assert conditions["duchenne_md"]["supported_in_mvp"] is False


def test_autosomal_recessive_both_carriers_beta_thalassemia():
    res = calculate_genetic_risk("beta_thalassemia", "carrier", "carrier")
    assert res["calculation_status"] == "completed"
    assert res["mother_genotype"] == "Aa"
    assert res["father_genotype"] == "Aa"
    assert res["affected_probability"] == 25.0
    assert res["carrier_probability"] == 50.0
    assert res["unaffected_non_carrier_probability"] == 25.0
    assert res["genotype_breakdown"] == {"AA": 25.0, "Aa": 50.0, "aa": 25.0}
    assert len(res["punnett_square"]) == 2
    assert len(res["punnett_square"][0]) == 2
    assert "independently to each pregnancy" in res["per_pregnancy_statement"].lower()


def test_autosomal_recessive_affected_and_carrier_sickle_cell():
    res = calculate_genetic_risk("sickle_cell", "affected", "carrier")
    assert res["calculation_status"] == "completed"
    assert res["affected_probability"] == 50.0
    assert res["carrier_probability"] == 50.0
    assert res["unaffected_non_carrier_probability"] == 0.0


def test_autosomal_recessive_non_carrier_and_carrier_cystic_fibrosis():
    res = calculate_genetic_risk("cystic_fibrosis", "non_carrier", "carrier")
    assert res["calculation_status"] == "completed"
    assert res["affected_probability"] == 0.0
    assert res["carrier_probability"] == 50.0
    assert res["unaffected_non_carrier_probability"] == 50.0


def test_unknown_status_produces_insufficient_information():
    res = calculate_genetic_risk("sickle_cell", "carrier", "unknown")
    assert res["calculation_status"] == "insufficient_information"
    assert res["affected_probability"] is None
    assert res["carrier_probability"] is None
    assert res["unaffected_non_carrier_probability"] is None
    assert res["punnett_square"] == []
    assert len(res["missing_information"]) == 1
    assert "paternal" in res["missing_information"][0].lower()


def test_both_unknown_lists_both_missing():
    res = calculate_genetic_risk("beta_thalassemia", "unknown", "unknown")
    assert res["calculation_status"] == "insufficient_information"
    assert len(res["missing_information"]) == 2


def test_future_non_ar_diseases_do_not_use_ar_formula():
    for future_key in ("huntington_disease", "hemophilia_a", "duchenne_md"):
        res = calculate_genetic_risk(future_key, "carrier", "carrier")
        assert res["supported_in_mvp"] is False
        assert res["calculation_status"] == "unsupported_future_model"
        assert res["affected_probability"] is None
        assert res["punnett_square"] == []


def test_invalid_condition_raises_value_error():
    with pytest.raises(ValueError):
        calculate_genetic_risk("nonexistent_disease", "carrier", "carrier")
